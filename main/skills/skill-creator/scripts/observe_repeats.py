#!/usr/bin/env python3
"""skill-factory 관측판 — 반복 수동 절차를 탐지해 스킬 제안 후보를 남긴다.

PRINCIPLES §5(자가발전)의 "반복 워크플로 → 전용 스킬" 판정을 감이 아니라 관측으로 바꾼다.
main/skills/README.md "무브 신설 게이트" 1번(반복 임계)의 **입력 데이터**만 생산한다 —
스킬을 만들지 않고, 게이트 2·3(중복 아님·부채 감내) 판정은 lead 몫이다.

무엇을 세나
  - Claude Code 트랜스크립트(`~/.claude/projects/*/*.jsonl`)의 assistant 레코드에서
    Bash/PowerShell tool_use 의 **명령 프리픽스(첫 2토큰)** 와 Skill tool_use 의 skill 이름.
  - 프리픽스 정규화: 선행 `cd <경로> &&` 체인을 벗겨낸 뒤 첫 2토큰(실측상 대부분의
    Bash 호출이 `cd ~/proj && <실제명령>` 형태라 안 벗기면 전부 `cd ~/proj` 로 뭉친다).
  - 후보 조건: **서로 다른 세션 N개 이상**(기본 3)에서 같은 프리픽스가 관측됨.
    같은 세션 내 반복은 한 작업의 반복일 뿐이라 세션 수로만 센다.

산출(멱등)
  sources/inbox/skill-proposals.md 의 관리 블록(마커 사이)만 재작성한다.
  이미 있는 후보는 건수·최근일만 갱신하고, `최초관측`과 사람이 적은 `판정` 열은 보존한다.

실행(수동/월간 — 새 훅을 붙이지 않는다. Stop 훅은 이미 orca claude-hook.cmd 가 점유):
  python main/skills/skill-creator/scripts/observe_repeats.py --days 30
"""

from __future__ import annotations

import argparse
import json
import re
import shlex
import sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

START_MARK = "<!-- observe-repeats:start -->"
END_MARK = "<!-- observe-repeats:end -->"
SHELL_TOOLS = ("Bash", "PowerShell")

# 범용 셸 원시동작 = 스킬 후보가 아니다(README "무브 신설 게이트" 2번 중복 아님에서 이미 탈락 —
# 파일 열람·검색·이동·git 워크플로는 내장 도구/기존 무브가 덮는다). 첫 토큰으로 거른다.
# 제외 건수는 산출 블록에 그대로 남긴다(숨김 금지 — PRINCIPLES §3-O⑤). --no-filter 로 해제.
GENERIC_FIRST_TOKENS = {
    # 열람·검색
    "cat", "head", "tail", "less", "more", "sed", "awk", "cut", "sort", "uniq", "tr",
    "grep", "rg", "egrep", "fgrep", "find", "ls", "wc", "od", "xxd", "file", "stat", "diff",
    "Get-Content", "Get-ChildItem", "Select-String", "Get-Item",
    # 파일·디렉터리 조작
    "cd", "mkdir", "rm", "cp", "mv", "touch", "chmod", "ln", "tar", "zip", "unzip", "du", "df",
    "Copy-Item", "Move-Item", "Remove-Item", "New-Item",
    # 셸 제어·잡동사니
    "for", "while", "if", "echo", "printf", "sleep", "export", "set", "source", "true", "test",
    "$p", "$env:TEMP", "&",
    # 버전관리(별도 워크플로 소관)
    "git",
}
# 인터프리터는 첫 2토큰이 전부 `python -`(인라인 스크립트)로 뭉치므로 3토큰으로 본다.
INTERPRETERS = {"python", "python3", "node", "npx", "pwsh", "powershell", "cmd", "uv", "deno", "ruby"}
# 인라인 스크립트 = 내용이 매번 달라 프리픽스로 묶어도 같은 절차가 아니다.
INLINE_FLAGS = {"-", "-c", "-e", "-p", "-Command", "-NoProfile", "-EncodedCommand", "<<"}


def parse_ts(raw: str | None) -> datetime | None:
    if not raw:
        return None
    try:
        return datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except ValueError:
        return None


def strip_cd_chain(command: str) -> str:
    """선행 `cd <경로> &&`(또는 `;`) 체인을 제거. 나머지는 건드리지 않는다."""
    text = command.strip()
    while True:
        m = re.match(r"^cd\s+[^&;|]+?\s*(?:&&|;)\s*", text)
        if not m:
            return text
        text = text[m.end():]


def base_name(token: str) -> str:
    """`.venv/Scripts/python.exe` → `python`. 경로·확장자를 벗겨 원시동작 판정에 쓴다."""
    name = re.split(r"[\\/]", token)[-1]
    return re.sub(r"\.(exe|cmd|bat|sh|ps1)$", "", name, flags=re.IGNORECASE)


def command_prefix(command: str, apply_filter: bool = True) -> tuple[str | None, str | None]:
    """(프리픽스, 제외사유). 제외사유가 있으면 후보에서 빠지되 건수는 집계한다."""
    text = strip_cd_chain(command)
    if not text:
        return None, None
    try:
        tokens = shlex.split(text, posix=True)
    except ValueError:
        tokens = text.split()
    tokens = [t for t in tokens if t]
    if not tokens:
        return None, None

    head = base_name(tokens[0])
    width = 3 if head in INTERPRETERS else 2
    prefix = " ".join(tokens[:width])
    if not apply_filter:
        return prefix, None
    if head in GENERIC_FIRST_TOKENS or tokens[0] in GENERIC_FIRST_TOKENS:
        return prefix, "generic-shell"
    if head in INTERPRETERS and len(tokens) > 1 and tokens[1] in INLINE_FLAGS:
        return prefix, "inline-script"
    # PowerShell 변수 대입(`$x = ...`)·try 블록 = 매번 다른 일회성 스크립트
    if tokens[0].startswith("$") or tokens[0] in {"try", "try{"}:
        return prefix, "inline-script"
    return prefix, None


def iter_tool_uses(path: Path):
    """(timestamp, sessionId, tool_name, tool_input) 를 흘린다."""
    try:
        handle = path.open(encoding="utf-8", errors="replace")
    except OSError:
        return
    with handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            try:
                rec = json.loads(line)
            except json.JSONDecodeError:
                continue
            if rec.get("type") != "assistant":
                continue
            content = rec.get("message", {}).get("content")
            if not isinstance(content, list):
                continue
            ts = parse_ts(rec.get("timestamp"))
            session = rec.get("sessionId") or path.stem
            for block in content:
                if isinstance(block, dict) and block.get("type") == "tool_use":
                    yield ts, session, block.get("name", ""), block.get("input", {})


def collect(projects_dir: Path, days: int, apply_filter: bool = True) -> tuple[dict, dict, dict]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    cmd_stats: dict[str, dict] = defaultdict(
        lambda: {"sessions": set(), "calls": 0, "last": None, "example": ""}
    )
    skill_stats: dict[str, dict] = defaultdict(lambda: {"sessions": set(), "calls": 0, "last": None})
    scan = {"files": 0, "files_scanned": 0, "records": 0, "excluded_calls": 0, "excluded_prefixes": set()}

    for path in sorted(projects_dir.glob("*/*.jsonl")):
        scan["files"] += 1
        try:
            mtime = datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc)
        except OSError:
            continue
        if mtime < cutoff:
            continue  # 파일 전체가 창 밖 — 레코드 단위 재확인도 불필요
        scan["files_scanned"] += 1
        for ts, session, name, tool_input in iter_tool_uses(path):
            if ts is not None and ts < cutoff:
                continue
            scan["records"] += 1
            if name in SHELL_TOOLS:
                command = tool_input.get("command") if isinstance(tool_input, dict) else None
                if not isinstance(command, str):
                    continue
                prefix, excluded = command_prefix(command, apply_filter)
                if not prefix:
                    continue
                if excluded:
                    scan["excluded_calls"] += 1
                    scan["excluded_prefixes"].add(prefix)
                    continue
                entry = cmd_stats[prefix]
                entry["sessions"].add(session)
                entry["calls"] += 1
                if ts and (entry["last"] is None or ts > entry["last"]):
                    entry["last"] = ts
                if not entry["example"]:
                    entry["example"] = strip_cd_chain(command)[:80].replace("|", "/").replace("\n", " ")
            elif name == "Skill":
                skill = tool_input.get("skill") if isinstance(tool_input, dict) else None
                if not isinstance(skill, str) or not skill:
                    continue
                entry = skill_stats[skill]
                entry["sessions"].add(session)
                entry["calls"] += 1
                if ts and (entry["last"] is None or ts > entry["last"]):
                    entry["last"] = ts
    return cmd_stats, skill_stats, scan


ROW_RE = re.compile(r"^\|\s*`(?P<prefix>[^`]+)`\s*\|(?P<rest>.*)\|\s*$")


def read_existing(out_path: Path) -> tuple[str, str, dict]:
    """(블록 앞, 블록 뒤, {prefix: {'first': str, 'verdict': str}})"""
    if not out_path.exists():
        return "", "", {}
    text = out_path.read_text(encoding="utf-8")
    if START_MARK not in text or END_MARK not in text:
        return text.rstrip("\n") + "\n\n", "", {}
    head, _, tail = text.partition(START_MARK)
    block, _, foot = tail.partition(END_MARK)
    known: dict[str, dict] = {}
    for line in block.splitlines():
        m = ROW_RE.match(line.strip())
        if not m:
            continue
        cells = [c.strip() for c in m.group("rest").split("|")]
        # 열 순서: 세션수 | 호출수 | 최근 | 최초관측 | 예시 | 판정
        if len(cells) >= 6:
            known[m.group("prefix")] = {"first": cells[3], "verdict": cells[5]}
    return head, foot, known


def fmt_day(dt: datetime | None) -> str:
    return dt.astimezone().strftime("%Y-%m-%d") if dt else "-"


def render(cmd_stats, skill_stats, scan, args, known) -> str:
    today = datetime.now().strftime("%Y-%m-%d")
    candidates = [
        (p, s) for p, s in cmd_stats.items() if len(s["sessions"]) >= args.min_sessions
    ]
    candidates.sort(key=lambda kv: (-len(kv[1]["sessions"]), -kv[1]["calls"], kv[0]))

    lines = [
        START_MARK,
        "",
        f"_갱신 {today} · 창 {args.days}일 · 임계 서로 다른 세션 ≥{args.min_sessions}_",
        f"_스캔: 트랜스크립트 {scan['files_scanned']}/{scan['files']}개(창 안/전체) · tool_use {scan['records']}건_",
        f"_범용 셸 원시동작·인라인 스크립트로 제외: 호출 {scan['excluded_calls']}건 / 프리픽스 "
        f"{len(scan['excluded_prefixes'])}종(`--no-filter` 로 포함)_",
        "",
        "## 반복 명령 프리픽스 (스킬 제안 후보)",
        "",
        "| 프리픽스 | 세션 | 호출 | 최근 | 최초관측 | 예시 | 판정 |",
        "|---|---:|---:|---|---|---|---|",
    ]
    if not candidates:
        lines.append("| _(임계 통과 후보 없음)_ | - | - | - | - | - | - |")
    for prefix, stat in candidates:
        prev = known.get(prefix, {})
        first = prev.get("first") or today
        verdict = prev.get("verdict") or "미판정"
        lines.append(
            f"| `{prefix}` | {len(stat['sessions'])} | {stat['calls']} | "
            f"{fmt_day(stat['last'])} | {first} | `{stat['example']}` | {verdict} |"
        )

    skills = sorted(skill_stats.items(), key=lambda kv: (-len(kv[1]["sessions"]), -kv[1]["calls"]))
    lines += [
        "",
        "## Skill 호출 분포 (참고 — 이미 스킬이 덮고 있는 영역)",
        "",
        "| 스킬 | 세션 | 호출 | 최근 |",
        "|---|---:|---:|---|",
    ]
    if not skills:
        lines.append("| _(창 안 Skill 호출 없음)_ | - | - | - |")
    for name, stat in skills:
        lines.append(f"| {name} | {len(stat['sessions'])} | {stat['calls']} | {fmt_day(stat['last'])} |")
    lines += ["", END_MARK, ""]
    return "\n".join(lines)


HEADER = """---
type: source
status: active
tags: [aibrain, skills, self-improve, observation]
origin: main/skills/skill-creator/scripts/observe_repeats.py
---

# 스킬 제안 후보 (관측 산출 — 자동 갱신 블록)

> 생성기 = `main/skills/skill-creator/scripts/observe_repeats.py`(수동/월간). 이 파일은 **관측**이지 판정이 아니다.
> 후보 → 스킬 신설은 [main/skills/README.md](../../main/skills/README.md) "무브 신설 게이트" 3관문을 전부 통과할 때만.
> `판정` 열은 사람이 적는다(미판정 / 게이트2 중복 / 게이트3 부채 / 채택). 재실행해도 보존된다.

"""


def main() -> int:
    ap = argparse.ArgumentParser(description="반복 절차 관측 → 스킬 제안 후보")
    default_projects = Path.home() / ".claude" / "projects"
    repo_root = Path(__file__).resolve().parents[4]
    ap.add_argument("--projects-dir", default=str(default_projects))
    ap.add_argument("--days", type=int, default=30)
    ap.add_argument("--min-sessions", type=int, default=3)
    ap.add_argument("--out", default=str(repo_root / "sources" / "inbox" / "skill-proposals.md"))
    ap.add_argument("--dry-run", action="store_true", help="파일을 쓰지 않고 블록만 출력")
    ap.add_argument("--no-filter", action="store_true", help="범용 셸 원시동작도 후보에 포함")
    args = ap.parse_args()

    projects_dir = Path(args.projects_dir)
    if not projects_dir.is_dir():
        print(f"ERROR: 트랜스크립트 디렉터리 없음: {projects_dir}", file=sys.stderr)
        return 1

    cmd_stats, skill_stats, scan = collect(projects_dir, args.days, apply_filter=not args.no_filter)
    out_path = Path(args.out)
    head, foot, known = read_existing(out_path)
    block = render(cmd_stats, skill_stats, scan, args, known)

    if args.dry_run:
        print(block)
        return 0

    if not head:
        head = HEADER
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(head + block + foot.lstrip("\n"), encoding="utf-8")

    n_cand = sum(1 for s in cmd_stats.values() if len(s["sessions"]) >= args.min_sessions)
    print(f"스캔 {scan['files_scanned']}/{scan['files']} 트랜스크립트 · tool_use {scan['records']}건")
    print(f"프리픽스 {len(cmd_stats)}종 · 임계 통과 후보 {n_cand}종 · Skill {len(skill_stats)}종")
    print(f"→ {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
