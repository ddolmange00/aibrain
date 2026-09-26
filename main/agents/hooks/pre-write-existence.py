#!/usr/bin/env python3
"""PreToolUse(Write) 훅 — 새 파일을 쓰기 전에 같은 이름의 기존 파일을 들이민다.

PRINCIPLES 원칙 3(코드 중복 생성 금지)·원칙 12(파일 생성 최소화)는 지금까지 문서에만
있고 강제 지점이 없었다(PRINCIPLES §1-1 환각 금지 자문뿐). 이 훅이 **쓰기 직전**에 그 확인을 기계화한다.
**차단하지 않는다** — 경고만 내고 권한 흐름은 그대로 진행시킨다.

동작
  1. stdin JSON 의 hook_event_name == "PreToolUse" 이고 tool_name == "Write" 일 때만 동작.
  2. tool_input.file_path 가 **이미 존재하면** 아무것도 하지 않는다(수정은 원칙 3이 권장하는 쪽).
  3. 존재하지 않는 새 파일이면 파일명 stem 을 cwd 에서 `rg --files -g` 로 검색해
     유사 이름 파일이 있으면 "기존 파일 N건: … 원칙3(중복 생성 금지) 확인" 을 낸다.

출력 스키마 (1차 출처 = https://code.claude.com/docs/en/hooks · /agent-sdk/hooks, 2026-09-13 확인)
  - `systemMessage`(top-level) = 사용자에게 메시지를 표시하는 **문서상 확정 경로**. 기본 출력.
  - PreToolUse 의 `hookSpecificOutput` 에 문서화된 필드는 `permissionDecision`·
    `permissionDecisionReason`·`updatedInput` 뿐이고 **`additionalContext` 는 PostToolUse·
    UserPromptSubmit 쪽 필드로 명시**돼 있다. PreToolUse 에서의 지원 여부는 `미확인`이라
    (hooks reference 의 Decision control 표 원문은 문서 fetch 잘림으로 직접 확인 못 함)
    기본값에서 빼고 `--with-additional-context` 플래그로만 붙인다. 실측 확정 방법 =
    `claude --debug` 실행 후 `Hook JSON output had unrecognized keys` 로그 유무 확인.
  - `permissionDecision` 은 내지 않는다(차단·다이얼로그 없음 = 일반 권한 흐름 진행).
  - exit 0 고정. 훅 실패가 쓰기를 막으면 안 되므로 모든 예외는 `{}` 로 삼킨다(fail-open).

수동 테스트:
  echo '{"hook_event_name":"PreToolUse","tool_name":"Write","cwd":"C:/repo",
         "tool_input":{"file_path":"C:/repo/new_utils.py","content":"x"}}' \
    | python main/agents/hooks/pre-write-existence.py
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

MAX_LISTED = 5
SEARCH_TIMEOUT_SEC = 5
# 검색해도 의미 없는 범용 이름 — 후보로 올리면 매 파일마다 경고가 떠 신호가 죽는다.
GENERIC_STEMS = {
    "index", "main", "init", "__init__", "setup", "config", "utils", "test", "types",
    "readme", "README", "app", "api", "types.d",
}


def emit(payload: dict) -> None:
    sys.stdout.write(json.dumps(payload, ensure_ascii=False))
    sys.stdout.flush()


# `calculate_v2`·`scanner-new`·`report2` 류 = 원칙 3이 직격하는 이름. 접미사를 벗겨 원본을 찾는다.
VARIANT_SUFFIX_RE = re.compile(r"(?:[-_.]?v\d+|[-_.](?:new|old|copy|fixed|final|tmp|bak)|\d+)$", re.IGNORECASE)


def stem_candidates(stem: str) -> list[str]:
    """검색할 stem 들 — 원본 + 변종 접미사를 벗긴 형태."""
    out = [stem]
    cur = stem
    for _ in range(3):
        trimmed = VARIANT_SUFFIX_RE.sub("", cur).rstrip("-_.")
        if trimmed == cur or len(trimmed) < 3:
            break
        out.append(trimmed)
        cur = trimmed
    return out


def find_similar(stem: str, cwd: Path, target: Path) -> list[str]:
    """cwd 에서 stem 을 포함하는 파일 경로 목록(대상 파일 자신 제외)."""
    cmd = ["rg", "--files", "--hidden", "--glob", "!.git", "--glob", f"*{stem}*"]
    try:
        proc = subprocess.run(
            cmd, cwd=str(cwd), capture_output=True, text=True,
            timeout=SEARCH_TIMEOUT_SEC, encoding="utf-8", errors="replace",
        )
    except (OSError, subprocess.SubprocessError):
        return []  # rg 미설치·실행 실패 = 조용히 통과(fail-open)
    hits = []
    for line in proc.stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            same = (cwd / line).resolve() == target
        except OSError:
            same = False
        if not same:
            hits.append(line.replace("\\", "/"))
    return hits


def main() -> int:
    try:
        raw = sys.stdin.read()
        data = json.loads(raw) if raw.strip() else {}
    except (json.JSONDecodeError, OSError):
        emit({})
        return 0

    try:
        if data.get("hook_event_name") != "PreToolUse" or data.get("tool_name") != "Write":
            emit({})
            return 0

        tool_input = data.get("tool_input") or {}
        file_path = tool_input.get("file_path")
        if not isinstance(file_path, str) or not file_path:
            emit({})
            return 0

        target = Path(file_path)
        if target.exists():
            emit({})  # 기존 파일 수정 = 원칙 3이 권장하는 경로
            return 0

        cwd = Path(data.get("cwd") or os.getcwd())
        if not cwd.is_dir():
            emit({})
            return 0

        stem = target.stem
        if len(stem) < 3 or stem.lower() in GENERIC_STEMS:
            emit({})
            return 0

        try:
            resolved_target = target.resolve()
        except OSError:
            resolved_target = target
        hits: list[str] = []
        for candidate in stem_candidates(stem):
            if candidate.lower() in GENERIC_STEMS:
                continue
            for hit in find_similar(candidate, cwd, resolved_target):
                if hit not in hits:
                    hits.append(hit)
            if hits:
                break  # 가장 구체적인 stem 에서 걸리면 거기서 멈춘다
        if not hits:
            emit({})
            return 0

        listed = ", ".join(hits[:MAX_LISTED])
        more = f" 외 {len(hits) - MAX_LISTED}건" if len(hits) > MAX_LISTED else ""
        message = (
            f"[pre-write] 새 파일 {target.name} — 이름이 겹치는 기존 파일 {len(hits)}건: "
            f"{listed}{more}. 원칙3(중복 생성 금지) 확인: 기존 파일 수정으로 끝나지 않는지 먼저 보십시오."
        )

        payload: dict = {"systemMessage": message}
        if "--with-additional-context" in sys.argv:
            # 미확인 경로(위 docstring) — 실측 확정 후에만 상시 사용.
            payload["hookSpecificOutput"] = {
                "hookEventName": "PreToolUse",
                "additionalContext": message,
            }
        emit(payload)
        return 0
    except Exception:  # noqa: BLE001 — 훅은 절대 쓰기를 막지 않는다
        emit({})
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
