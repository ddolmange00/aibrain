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

## 지식형 졸업 (sources → domains 백과사전)
> 같은 A/B 등급 모델([PIPELINE.md](PIPELINE.md) §2·§4)을 지식 재료에 적용: `sources/3-final/지식형/<주제>` 종합본 → 도메인 README `⭐핵심`([guide/GUIDE.md](../../../guide/GUIDE.md) §4).
- **채점**: 직접 산출물(도구·레포·데이터)=A · 가이드·방법론=B · 인용·티저·미검증 수익주장=C(버림).
- **중복제거**: README 기존 `⭐핵심`과 대조 → **중복 주제면 새 항목 만들지 말고 기존 항목 `근거`에 @핸들만 접붙임**. 새 주제만 [ITEM 양식](../../../domains/_TEMPLATE/ITEM.md)으로 신규.
- **완료**: `domains/<주제>/README ⭐핵심`에 병합. 실행형(구현 계획)은 sources에서 종결(도메인 지식 아님).
