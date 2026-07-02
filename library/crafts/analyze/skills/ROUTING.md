# analyze — 작업형 스킬 라우팅 (분석·의사결정)

> 분석/의사결정 = 확률·기대값·안전마진. 작업형 스킬의 **단일 집**(도메인 ROUTING은 여기 참조).
> 벤더 원본: `../../../shared/skills/_vendor/` (인덱스 제외 격리 — 탐색은 `_registry/skill_routing.json`).

## 코어 (전 분석 공통)
- [`superpowers`](../../../shared/skills/_vendor/superpowers/): writing-plans, systematic-debugging, verification-before-completion
- [`agent-skills`](../../../shared/skills/_vendor/agent-skills/): planning-and-task-breakdown

## 사고 스킬 (의사결정)
- [`cc-thinking-skills`](../../../shared/skills/_vendor/cc-thinking-skills/): thinking-bayesian, thinking-probabilistic, thinking-margin-of-safety, thinking-opportunity-cost, thinking-regret-minimization, thinking-circle-of-competence, thinking-fermi-estimation, thinking-second-order, thinking-inversion, thinking-pre-mortem, thinking-red-team, thinking-theory-of-constraints

## 도메인 배선
- invest(주식·코인): `../../domains/invest/` 재료 + 위 사고 스킬 → 점수화→등급화(`../PIPELINE.md`)
