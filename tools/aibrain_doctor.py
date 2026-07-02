#!/usr/bin/env python3
"""aibrain_doctor.py — aibrain 정합성 자동 점검기 (기존 aibrain_validate_state.py/aibrain_manifest.py와
같은 계열 — engine/state는 그쪽이, guide/main/domains 표면 위생은 이쪽이 담당. 중복 없음).

기본은 report-only. --strict 는 하드 위반 시 exit 1 (pre-commit 훅·CI용).

무엇을 점검하나:
  1. 빈 폴더        — _TEMPLATE 제외, 내용 없는 guide/main/domains/sources 폴더
                       (GUIDE.md §1 "빈 폴더 금지" 위반)
  2. frontmatter 누락 — guide/·main/instructions/·main/agents/·domains/*/README.md 필수키
                       (type·status·updated·tags — PRINCIPLES.md/GUIDE.md §1 규약)
  3. _vendor 고아 팩  — main/skills/_vendor/<pack> 이 guide/LEDGER.md·main/skills/README.md
                       어디서도 언급 안 됨 → 아무도 추적 안 하는 삭제 후보
  4. 레지스트리 갭   — main/installed.yaml 의 자산명이 guide/LEDGER.md 에 대응 행이 있는지
                       (설치는 됐는데 원장엔 없는 자산 = 3중 레지스트리 드리프트 조기경보)
  5. LEDGER 정체 자산 — maturity=C 또는 adopted_by에 "(대기)" 포함 행(재검토 리마인더)

사용:
  python3 tools/aibrain_doctor.py             # 사람이 읽는 리포트
  python3 tools/aibrain_doctor.py --strict     # ①②만 하드 위반으로 간주, 있으면 exit 1
  python3 tools/aibrain_doctor.py --json       # 기계판독 출력(다른 스크립트/훅에서 파싱용)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXCLUDE_PARTS = {".git", ".obsidian", "_vendor", "__pycache__", "node_modules", "archive"}
# 설계상 의도적으로 비어있는 영역(GUIDE.md §1 "빈 폴더 금지"의 명시적 예외):
#  - domains/_TEMPLATE, guide/templates/*  — 새 프로젝트/도메인 복사용 골격(README.md §설치 참조)
#  - sources/*/raw — INTAKE_STANDARD 수집→분류→아카이브 워크플로 산출 대기 디렉터리(수시로 빔=정상)
EXEMPT_EMPTY_MARKERS = ("_TEMPLATE", "templates")
EXEMPT_EMPTY_SUFFIXES = (("sources", "twitter", "raw"),)
FRONTMATTER_SCOPES = [ROOT / "guide", ROOT / "main/instructions", ROOT / "main/agents"]
REQUIRED_FM_KEYS = ["type", "status", "updated", "tags"]
SCAN_ROOTS = [ROOT / "guide", ROOT / "main", ROOT / "domains", ROOT / "sources"]


def _is_exempt_empty(rel_parts: tuple) -> bool:
    if any(marker in rel_parts for marker in EXEMPT_EMPTY_MARKERS):
        return True
    for suffix in EXEMPT_EMPTY_SUFFIXES:
        if rel_parts[-len(suffix):] == suffix:
            return True
    return False


def find_empty_dirs() -> list[Path]:
    empties: list[Path] = []
    for base in SCAN_ROOTS:
        if not base.exists():
            continue
        for p in sorted(base.rglob("*")):
            if not p.is_dir():
                continue
            if any(part in EXCLUDE_PARTS for part in p.parts):
                continue
            rel = p.relative_to(ROOT).parts
            if _is_exempt_empty(rel):
                continue
            entries = list(p.iterdir())
            has_real_file = any(f.is_file() and f.name != ".gitkeep" for f in entries)
            has_subdir = any(f.is_dir() for f in entries)
            if not has_real_file and not has_subdir:
                empties.append(p.relative_to(ROOT))
    return empties


def parse_frontmatter(text: str) -> dict:
    m = re.match(r"^---\n(.*?)\n---", text, re.S)
    if not m:
        return {}
    fm: dict = {}
    for line in m.group(1).splitlines():
        if ":" in line:
            k, _, v = line.partition(":")
            fm[k.strip()] = v.strip()
    return fm


def _is_soft_doc(rel: Path) -> bool:
    """README.md/*.template.md/*.example.md/state 스캐폴딩 — frontmatter 없어도 하드 위반으로 안 셈(참고만)."""
    name = rel.name
    if name == "README.md" or ".template." in name or ".example." in name:
        return True
    if "state" in rel.parts:
        return True
    return False


def check_frontmatter() -> tuple[list[tuple[Path, list[str]]], list[tuple[Path, list[str]]]]:
    """(하드: 핵심 문서, 소프트: README/템플릿/예시) 2튜플로 분리."""
    hard: list[tuple[Path, list[str]]] = []
    soft: list[tuple[Path, list[str]]] = []
    for scope in FRONTMATTER_SCOPES:
        if not scope.exists():
            continue
        for f in scope.rglob("*.md"):
            if "_vendor" in f.parts:
                continue
            fm = parse_frontmatter(f.read_text(encoding="utf-8", errors="ignore"))
            miss = [k for k in REQUIRED_FM_KEYS if k not in fm]
            if not miss:
                continue
            rel = f.relative_to(ROOT)
            (soft if _is_soft_doc(rel) else hard).append((rel, miss))
    dom = ROOT / "domains"
    if dom.exists():
        for f in dom.glob("*/README.md"):
            fm = parse_frontmatter(f.read_text(encoding="utf-8", errors="ignore"))
            miss = [k for k in REQUIRED_FM_KEYS if k not in fm]
            if miss:
                soft.append((f.relative_to(ROOT), miss))
    return hard, soft


def check_vendor_orphans() -> list[tuple[str, int, int]]:
    vendor = ROOT / "main/skills/_vendor"
    if not vendor.exists():
        return []
    ledger = (ROOT / "guide/LEDGER.md")
    skills_index = (ROOT / "main/skills/README.md")  # 단일 스킬 카탈로그(구 INDEX.md 통합, 2026-07-03)
    haystack = ""
    if ledger.exists():
        haystack += ledger.read_text(encoding="utf-8", errors="ignore")
    if skills_index.exists():
        haystack += skills_index.read_text(encoding="utf-8", errors="ignore")
    haystack = haystack.lower()

    orphans: list[tuple[str, int, int]] = []
    for pack in sorted(vendor.iterdir()):
        if not pack.is_dir():
            continue
        if pack.name.lower() not in haystack:
            files = [f for f in pack.rglob("*") if f.is_file()]
            n = len(files)
            size = sum(f.stat().st_size for f in files)
            orphans.append((pack.name, n, size))
    return orphans


def check_registry_gap() -> list[str]:
    installed = ROOT / "main/installed.yaml"
    ledger = ROOT / "guide/LEDGER.md"
    if not installed.exists() or not ledger.exists():
        return []
    names = re.findall(r"^\s*-\s*name:\s*(.+)$", installed.read_text(encoding="utf-8", errors="ignore"), re.M)
    ledger_txt = ledger.read_text(encoding="utf-8", errors="ignore").lower()
    return [n.strip() for n in names if n.strip().lower() not in ledger_txt]


def check_stale_ledger() -> list[str]:
    ledger = ROOT / "guide/LEDGER.md"
    if not ledger.exists():
        return []
    rows = []
    for line in ledger.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.startswith("|") and ("| C |" in line or "(대기)" in line):
            rows.append(line.strip())
    return rows


def human_size(n: float) -> str:
    for unit in ("B", "KB", "MB", "GB"):
        if n < 1024:
            return f"{n:.0f}{unit}"
        n /= 1024
    return f"{n:.1f}TB"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--strict", action="store_true", help="①②(빈폴더/frontmatter) 하드 위반 시 exit 1 — pre-commit/CI용")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    empties = find_empty_dirs()
    missing_fm_hard, missing_fm_soft = check_frontmatter()
    orphans = check_vendor_orphans()
    reg_gaps = check_registry_gap()
    stale = check_stale_ledger()
    hard_violations = len(empties) + len(missing_fm_hard)

    if args.json:
        print(json.dumps({
            "empty_dirs": [str(p) for p in empties],
            "missing_frontmatter_hard": [{"file": str(f), "missing": k} for f, k in missing_fm_hard],
            "missing_frontmatter_soft": [{"file": str(f), "missing": k} for f, k in missing_fm_soft],
            "vendor_orphans": [{"pack": n, "files": c, "size_bytes": s} for n, c, s in orphans],
            "registry_gaps": reg_gaps,
            "ledger_pending": stale,
            "hard_violations": hard_violations,
        }, ensure_ascii=False, indent=2))
    else:
        print("🩺 aibrain doctor 점검 결과\n")
        print(f"① 빈 폴더 ({len(empties)}건) — GUIDE.md §1 위반 (하드)")
        for p in empties:
            print(f"   - {p}")
        print(f"\n② frontmatter 누락 — 핵심 문서 ({len(missing_fm_hard)}건, 하드)")
        for f, k in missing_fm_hard:
            print(f"   - {f} : {', '.join(k)} 없음")
        print(f"   frontmatter 누락 — README/템플릿/예시 ({len(missing_fm_soft)}건, 참고만·비강제)")
        for f, k in missing_fm_soft:
            print(f"   - {f} : {', '.join(k)} 없음")
        print(f"\n③ _vendor 고아 팩 ({len(orphans)}건) — LEDGER·skills/README 어디서도 미언급, 삭제/추출 후보 (참고)")
        for n, c, s in sorted(orphans, key=lambda x: -x[2]):
            print(f"   - {n}  ({c} files, {human_size(s)})")
        print(f"\n④ installed.yaml ↔ LEDGER 정합 갭 ({len(reg_gaps)}건) — 3중 레지스트리 드리프트 조기경보 (참고)")
        for n in reg_gaps:
            print(f"   - {n} (installed.yaml엔 있으나 LEDGER 미등재)")
        print(f"\n⑤ LEDGER 정체 자산 ({len(stale)}건) — maturity C 또는 '(대기)', 재검토 권장 (참고)")
        for r in stale[:20]:
            print(f"   - {r[:120]}")
        if len(stale) > 20:
            print(f"   ... 외 {len(stale) - 20}건")
        print(f"\n{'✅' if hard_violations == 0 else '❌'} 하드 위반 합계: {hard_violations}건 (빈폴더 {len(empties)} + frontmatter {len(missing_fm_hard)})")

    if args.strict and hard_violations:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
