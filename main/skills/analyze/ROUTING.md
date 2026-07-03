# analyze — 작업형 스킬 라우팅 (분석·의사결정)

> 분석/의사결정 = 확률·기대값·안전마진. 작업형 스킬의 **단일 집**(도메인 ROUTING은 여기 참조).
> 벤더 원본: `../_vendor/` (인덱스 제외 격리 — 탐색은 이 파일).

## 코어 (전 분석 공통)
- [`superpowers`](../_vendor/superpowers/): writing-plans, systematic-debugging, verification-before-completion
- [`agent-skills`](../_vendor/agent-skills/): planning-and-task-breakdown

## 사고 스킬 (의사결정)
- [`cc-thinking-skills`](../_vendor/cc-thinking-skills/): thinking-bayesian, thinking-probabilistic, thinking-margin-of-safety, thinking-opportunity-cost, thinking-regret-minimization, thinking-circle-of-competence, thinking-fermi-estimation, thinking-second-order, thinking-inversion, thinking-pre-mortem, thinking-red-team, thinking-theory-of-constraints

## 도메인 배선
- invest(주식·코인): `../../domains/invest/` 재료 + 위 사고 스킬 → 점수화→등급화(`../PIPELINE.md`)

## material 합성 (자료 파이프 5단계 — raw → 백과사전 완성)
> 같은 A/B/C 등급 모델([PIPELINE.md](PIPELINE.md) §2·§4)을 **지식 재료**에 적용: `domains/<d>/material/from-likes.md` raw → 도메인 README `⭐핵심`.
- **입력**: staging raw 원문(`- @핸들: …`). **채점**: 직접 산출물(도구·레포·데이터)=A · 가이드·방법론=B · 인용·티저·미검증 수익주장=C(생략).
- **핵심 규칙(중복제거)**: README 기존 `⭐핵심`과 대조 → **중복 주제면 새 항목 만들지 말고 기존 항목 `근거`에 @핸들만 접붙임**. 새 주제만 [ITEM 양식](../../../domains/_TEMPLATE/ITEM.md)으로 신규.
- **완료**: 합성한 raw 배치 삭제 → `> 합성완료 <date>: N건 → ⭐핵심(M개)` 로그 1줄로 대체. 절차 = [guide/GUIDE.md](../../../guide/GUIDE.md) §4 4단계(합성). 미합성 잔량(부채) 스캐너는 재구축 시 재도입.
