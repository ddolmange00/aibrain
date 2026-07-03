# 2-selected · 지식형 — Fable/Opus 정밀 운용 (A/B 선별)

> [1-raw](../../1-raw/2026-07-03_fable-precision-upgrades.md)에서 **꺼내 쓰는 지식**(최상위모델 동작·정밀 원리). 지식형=종합(3-final → domains 졸업). 출처=Anthropic 1차문서 위주.

## A급 (측정된 동작·즉시 적용 원리)
- **fresh-context 검증 > 자기비판** — 리뷰어가 diff+기준만 보면(추론과정 배제) 자기 기준으로 채점 → 자기비판보다 우수(Anthropic 측정). 서브에이전트-refute를 기본으로.
- **reviewer-bias** — "gap 찾으라"는 리뷰어는 건전해도 findings 만든다 → 모두 쫓으면 over-engineering. correctness/명시요구만 flag.
- **effort는 정밀 레버** — 코딩/agentic=xhigh 기본. max=구조화출력서 overthinking(이득<비용). shallow reasoning은 프롬프트 우회 아닌 effort↑로.
- **리터럴 지시이행** — 최상위모델은 12 acceptance criteria면 12개 체크, 모호 의도면 모호 구현. 정밀=criteria 수에 비례(prose 상세 아님).
- **reasoning-echo → silent 강등(Fable)** — "추론을 응답텍스트로 재현" 요구가 reasoning_extraction 거부→Opus4.8 fallback. 구조화 thinking 읽기.
- **semantic identifier > UUID** — tool 응답에 의미있는 필드가 검색 환각 유의미 감소(Anthropic 측정).
- **진척은 tool-result 대조** — 증거 없는 상태보고는 조작됨. 보고 전 각 주장을 세션 tool 결과에 대조.

## B급 (방법론·임계)
- **context rot = 길이 자체가 실패축** — 완벽 검색·유리 배치에도 토큰 증가만으로 추론 0.92→0.68(Chroma 18모델). lost-in-middle U자는 <50% 찰 때만. → 정밀단계 전 총길이 최소화·compact.
- **De-Hallucinator** — 없는/변형 API 환각은 유사이름 실심볼 검색→반복 재프롬프트로 방지. read-before-edit의 기계화.
- **verbatim 채널** — tool 입력은 요약 안 됨 → 정밀 산출물(명령·file:line·수치)은 prose 아닌 tool-input으로 무손실 전달.
- **context 4원시**(Anthropic) — compaction·structured notes·JIT retrieval(경로/쿼리 전달)·subagent isolation.

## 정직 캐비엇
superpowers ★ ~245k(201k 오류) · aggregator ★·"1000+ skills"는 자기보고 · Claude Code 기능 매트릭스 버전주장 미검증(재확인 필요) · "aibrain 미보유" 주장은 §7·AGENTS 범위 한정.
