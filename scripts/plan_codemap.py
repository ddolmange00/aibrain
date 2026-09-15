"""코드 파일 ↔ 정답지 노드 연결 — 빠짐없이.

대표님 2026-09-15 지시:
  "완료된거는 정답지랑 연결되어서 정답지에서 이걸 구현위해 어떤 코드 파일을 만들었는지 딱 링크가 되도록.
   그래서 모든 코드 파일들이 저기 정답지랑 연결되게 하는거야 하나도 빠짐없이"

연결되는 파일은 "무엇을 위해 있는가"에 답이 나온다. 그래서 억지로 붙이지 않는다 —
규칙이 확실한 것만 붙이고 나머지는 `unmapped` 로 남긴다.

**안 붙는다고 필요 없는 코드가 아니다**(2026-09-16 crypto 911파일 실측). 남은 30개는
봇과 무관한 작업 도구·시험 받침·패키지 표시가 대부분이었고, 진짜 신호는
"정답지에 아직 없는 기능의 시험"뿐이었다. 그래서 `orphan_kind()` 로 성격을 갈라 낸다 —
가르지 않고 목록만 내면 멀쩡한 부품을 지우게 된다.

    python plan_codemap.py <crypto 루트> <출력.json>
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

# 세는 대상 밖 — 산출물·아카이브·캐시. 코드가 아니다.
EXCLUDE = re.compile(
    r"(__pycache__|[\\/]\.venv|[\\/]data[\\/]|replay_archive|\.claude[\\/]worktrees"
    r"|\.claude[\\/]backups|docs[\\/]research[\\/]\d{4}-\d\d-\d\d-"
    r"|[\\/]\.tmp|[\\/]\.pytest|node_modules|[\\/]dist[\\/]|[\\/]build[\\/])"
)

# 순서대로 처음 맞는 규칙이 이긴다. (경로조각, 노드id, 비고)
RULES: list[tuple[str, str, str]] = [
    # ── 원천·수집 ──────────────────────────────────────────────
    ("src/auto_trade/market_data/sources/", "data_collect.sources", ""),
    ("src/auto_trade/market_data/capture.py", "data_collect.timing", ""),
    ("src/auto_trade/market_data/live_frame.py", "data_collect.timing", ""),
    ("src/auto_trade/market_data/horizons.py", "data_collect.candles", ""),
    ("src/auto_trade/market_data/quality.py", "data_collect.coverage", ""),
    ("src/auto_trade/market_data/health.py", "data_collect.coverage", ""),
    ("src/auto_trade/market_data/source_fields.py", "data_collect.sources", ""),
    ("src/auto_trade/market_data/orderbook", "data_collect.flow", ""),
    ("src/auto_trade/market_data/cascade.py", "data_collect.flow", ""),
    ("src/auto_trade/market_data/liquidation_estimate.py", "data_collect.flow", ""),
    ("src/auto_trade/market_data/macro_", "data_collect.macro", ""),
    ("src/auto_trade/market_data/news_severity.py", "data_collect.macro", ""),
    ("src/auto_trade/market_data/us_session.py", "data_collect.macro", ""),
    ("src/auto_trade/market_data/option_gamma.py", "data_collect.macro", ""),
    ("src/auto_trade/market_data/gamma_fact.py", "data_collect.macro", ""),
    ("src/auto_trade/market_data/event_window.py", "data_collect.macro", ""),
    # ── 국면 ──────────────────────────────────────────────────
    ("src/auto_trade/market_data/market_context.py", "market_regime.primary", ""),
    ("src/auto_trade/market_data/market_view.py", "market_regime.primary", ""),
    ("src/auto_trade/market_data/conditions.py", "market_regime.overlays", ""),
    ("src/auto_trade/market_data/level_regime.py", "market_regime.evidence_state", ""),
    ("src/auto_trade/market_data/risk_score.py", "market_regime.evidence_state", ""),
    ("src/auto_trade/market_data/kinetics.py", "market_regime.evidence_state", ""),
    ("src/auto_trade/market_data/indicators.py", "market_regime.primary", ""),
    ("src/auto_trade/market_data/robust_stats.py", "market_regime.primary", ""),
    ("src/auto_trade/market_data/regression.py", "market_regime.cross_symbol", ""),
    # ── 가치영역·레벨 ──────────────────────────────────────────
    ("src/auto_trade/structure/profile.py", "value_area.vpvr", ""),
    ("src/auto_trade/structure/naked_poc.py", "value_area.aux", ""),
    ("src/auto_trade/structure/round_grid.py", "value_area.aux", ""),
    ("src/auto_trade/structure/swing.py", "value_area.aux", ""),
    ("src/auto_trade/structure/book.py", "value_area.merge_major", ""),
    ("src/auto_trade/structure/query.py", "value_area.relation", ""),
    ("src/auto_trade/structure/", "value_area", ""),
    # ── 전략·셋업·트리거·시나리오·진입 ──────────────────────────
    ("src/auto_trade/strategies/", "setup.catalog", ""),
    ("src/auto_trade/weapons/", "setup.catalog", ""),
    ("src/auto_trade/setup/", "setup.eligibility", ""),
    ("src/auto_trade/scenario/", "scenario", ""),
    ("src/auto_trade/entry/", "entry", ""),
    # ── 리스크·집행·포지션·리서치 ───────────────────────────────
    ("src/auto_trade/risk/", "risk", ""),
    ("src/auto_trade/execution/", "execution", ""),
    ("src/auto_trade/position/", "position", ""),
    ("src/auto_trade/research/", "research", ""),
    # ── 받침 (판단이 아니라 판단을 떠받치는 것) ──────────────────
    ("src/auto_trade/storage/", "infra.ledger", "원장·저장"),
    ("src/auto_trade/app/", "infra.runtime", "런타임·구동"),
    ("src/auto_trade/infra/", "infra.runtime", ""),
    # ── 별칭 shim (R1 이동 후 남은 10줄짜리) ────────────────────
    ("src/auto_trade/manage/", "alias.shim", "position 으로 옮김"),
    ("src/auto_trade/learn/", "alias.shim", "research 로 옮김"),
    ("src/auto_trade/replay/", "alias.shim", "research 로 옮김"),
    ("src/auto_trade/observe/", "alias.shim", "market_data 로 옮김"),
    ("src/auto_trade/levels/", "alias.shim", "structure 로 옮김"),
    ("src/auto_trade/strategy/", "alias.shim", "strategies 로 옮김"),
    ("src/auto_trade/execute/", "alias.shim", "execution 으로 옮김"),
    # ── 화면 ──────────────────────────────────────────────────
    ("dashboard/", "briefing", ""),
    ("desktop/", "briefing", ""),
    ("scripts/ops/desk", "briefing", "데스크 화면 자료"),
    ("scripts/ops/crypto_desk", "briefing", "데스크 화면"),
    ("scripts/viz/", "briefing", "도식 산출"),
    ("scripts/analysis/", "research", "분석 도구"),
    ("scripts/research/", "research", "연구 도구"),
    ("scripts/replay/", "research", "리플레이 도구"),
    ("scripts/macro/", "data_collect.macro", "거시 수집 도구"),
    ("scripts/diagnostics/", "infra.runtime", "진단 도구"),
    ("scripts/ops/", "infra.runtime", "운영 도구"),
    ("scripts/llm/", "tools.llm", "보조 모델 도구"),
    ("scripts/social/", "tools.social", "외부 게시 도구"),
    # 루트 tests/ 에 있는 화면·브리핑 시험 (tests/auto_trade/ 아래가 아니라 규칙이 안 걸린다)
    ("tests/test_crypto_desk", "briefing", ""),
    ("tests/test_crypto_dashboard", "briefing", ""),
    ("tests/test_desk", "briefing", ""),
    ("tests/test_briefing", "briefing", ""),
    ("tests/test_windows_desktop", "briefing", ""),
    ("tests/test_shadow_analytics", "research", ""),
    ("tests/test_daily_self_review", "research", ""),
    ("tests/test_score_calibration", "score", ""),
    ("tests/test_trading_modes", "infra.runtime", ""),
    ("tests/test_settings", "infra.runtime", ""),
    ("tests/test_safety_invariant", "risk", ""),
    ("tests/test_replay", "research", ""),
    ("tests/test_universe_builder", "data_collect.coverage", ""),
    ("tests/test_tradingview_pine", "briefing", ""),
    # 소스 루트에 홀로 있는 파일
    ("src/auto_trade/execution_costs.py", "execution", ""),
    ("config/", "infra.runtime", "설정"),
    ("pinescript/", "briefing", "차트 스크립트"),
]

# 규칙에 안 걸렸을 때 **디렉터리만 보고** 붙이는 마지막 그물.
# 파일명이 아니라 소속으로 판정하므로 개별 파일 규칙보다 뒤에 온다.
DIR_FALLBACK: dict[str, str] = {
    "src/auto_trade/market_data": "data_collect",
    "src/auto_trade/structure": "value_area",
    "src/auto_trade/strategies": "setup.catalog",
    "src/auto_trade/setup": "setup.eligibility",
    "src/auto_trade/entry": "entry",
    "src/auto_trade/scenario": "scenario",
    "src/auto_trade/risk": "risk",
    "src/auto_trade/execution": "execution",
    "src/auto_trade/position": "position",
    "src/auto_trade/research": "research",
    "src/auto_trade/storage": "infra.ledger",
    "src/auto_trade/app": "infra.runtime",
}

# 테스트는 대응하는 소스 노드에 붙이되 테스트로 표시한다.
TEST_PREFIX = "tests/auto_trade/"


def classify(rel: str) -> tuple[str | None, bool, str]:
    """(노드id, 테스트인가, 비고) — 확실하지 않으면 노드id 는 None."""
    p = rel.replace("\\", "/")
    is_test = p.startswith("tests/") or "/tests/" in p
    probe = p
    if p.startswith(TEST_PREFIX):
        # tests/auto_trade/position/... → src/auto_trade/position/... 로 보고 규칙을 태운다.
        # 파일명의 `test_` 를 떼야 소스 파일명 규칙(예: orderbook.py)에 맞는다.
        tail = p[len(TEST_PREFIX):]
        head, _, name = tail.rpartition("/")
        if name.startswith("test_"):
            name = name[5:]
        probe = "src/auto_trade/" + (f"{head}/{name}" if head else name)
    for frag, node, note in RULES:
        if frag in probe:
            return node, is_test, note
    # 파일명으로 못 가리면 소속 디렉터리로 붙인다
    for d, node in DIR_FALLBACK.items():
        if probe.startswith(d + "/") or f"/{d}/" in probe:
            return node, is_test, ""
    return None, is_test, ""


# 정답지에 안 붙는 파일의 성격. "안 붙는다 = 필요 없다" 가 아니라 셋 중 하나이므로 가른다.
def orphan_kind(rel: str) -> str:
    p = rel.replace("\\", "/")
    if ".claude/hooks" in p:
        return "작업 도구 (봇 아님)"
    if re.search(r"notion|ollama|llm|prompt", p, re.I):
        return "외부 도구·보조 모델"
    if "conftest" in p or "fixtures" in p:
        return "시험 받침"
    if p.endswith("__init__.py"):
        return "패키지 표시"
    if "_legacy" in p:
        return "옛 경로 별칭"
    if "docs/" in p:
        return "문서 생성기"
    if p.startswith("tests/"):
        return "정답지에 없는 기능의 시험"
    return "판정 필요"


def git_last_touched(root: Path, rel: str) -> str:
    try:
        out = subprocess.run(["git", "log", "-1", "--format=%ad", "--date=short", "--", rel],
                             cwd=root, capture_output=True, text=True, timeout=20)
        return out.stdout.strip()
    except Exception:
        return ""


def main() -> None:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "C:/Users/ddolm/orca/crypto")
    out = Path(sys.argv[2] if len(sys.argv) > 2 else "codemap.json")

    files: list[str] = []
    for ext in ("*.py", "*.ts", "*.tsx"):
        for f in root.rglob(ext):
            rel = str(f.relative_to(root)).replace("\\", "/")
            if EXCLUDE.search("/" + rel):
                continue
            files.append(rel)
    files.sort()

    by_node: dict[str, dict] = {}
    unmapped: list[dict] = []
    for rel in files:
        node, is_test, note = classify(rel)
        lines = 0
        try:
            lines = len((root / rel).read_text(encoding="utf-8", errors="replace").splitlines())
        except OSError:
            pass
        rec = {"path": rel, "lines": lines, "test": is_test, "note": note}
        if node is None:
            rec["kind"] = orphan_kind(rel)
        if node is None:
            unmapped.append(rec)
        else:
            b = by_node.setdefault(node, {"src": [], "tests": []})
            b["tests" if is_test else "src"].append(rec)

    total_lines = sum(r["lines"] for r in unmapped) + sum(
        x["lines"] for b in by_node.values() for k in ("src", "tests") for x in b[k])
    mapped_n = sum(len(b["src"]) + len(b["tests"]) for b in by_node.values())

    doc = {
        "root": str(root).replace("\\", "/"),
        "totals": {"files": len(files), "mapped": mapped_n, "unmapped": len(unmapped),
                   "lines": total_lines},
        "byNode": by_node,
        "unmapped": unmapped,
    }
    out.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"파일 {len(files)}개 · 연결 {mapped_n} · 미연결 {len(unmapped)} · 총 {total_lines:,}줄")
    print("\n노드별 (소스/테스트):")
    for node in sorted(by_node, key=lambda k: -(len(by_node[k]['src']) + len(by_node[k]['tests']))):
        b = by_node[node]
        ln = sum(x["lines"] for x in b["src"])
        print(f"  {node:<28} 소스 {len(b['src']):>3} ({ln:>6,}줄) · 테스트 {len(b['tests']):>3}")
    if unmapped:
        print(f"\n정답지에 안 붙는 파일 {len(unmapped)}개 — 상위 20:")
        for r in sorted(unmapped, key=lambda x: -x["lines"])[:20]:
            print(f"  {r['lines']:>6,}줄  {r['path']}")
    print(f"\n-> {out}")


if __name__ == "__main__":
    main()
