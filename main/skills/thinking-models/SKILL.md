---
name: thinking-models
description: "'이 전략/사업/아이템으로 얼마나 벌릴까·승률 얼마·될까 안 될까' 같은 성과·확률·수익 질문(base-rate 먼저), 그리고 설계 리뷰·리스크·어려운 결정·계획 스트레스테스트에 사고 프레임워크(pre-mortem·red-team·inversion·second-order 등 38종 라우터)가 필요할 때."
---

# Thinking Models — Router

> **완료 정의**: 라우팅한 프레임워크 이름과 그 references 파일을 실제로 적용한 결과를 냈을 때. 성과·확률 질문은 base-rate 수치·출처를 먼저 제시해야 완료.

Single entry point for 38 mental models. Don't memorize them — identify your **domain + problem type**, look it up below, then **read the full framework** from `references/thinking-<name>.md` and apply it.

**Short-circuit:** if the right model is obvious ("how would an attacker break this?" → red-team; "where's the bottleneck?" → theory-of-constraints), skip the router and read that reference directly. If no model fits, just reason directly — don't force one.

## How to use a framework
1. Route below to a model name.
2. `Read` the file `references/thinking-<kebab-name>.md` (full method + template).
3. Apply it; for high-stakes calls combine 2–3 (see "When to Combine").

## Domain fit — 예시
- **위험한 실행 경로 변경**(주문·결제·삭제): pre-mortem("이미 사고가 났다면 왜?") + red-team + margin-of-safety.
- **신호·지표 설계**: bayesian(prior보다 전방 실측으로 갱신) + steel-manning("이 신호가 노이즈라는 가장 강한 논거").

Guardrail: a framework is a lens, not authority. Findings still get verified against real code and data.

## Quick router

| "Question you're facing" | Model(s) |
|---|---|
| Why is this broken? | five-whys-plus, scientific-method |
| How does this system behave? | systems, feedback-loops |
| What could go wrong? | pre-mortem, red-team, inversion |
| Is this safe enough? | margin-of-safety, via-negativa |
| Should I do this / which option? | reversibility, regret-minimization, opportunity-cost |
| What's the probability? update on evidence? | bayesian, probabilistic |
| Where's the bottleneck? | theory-of-constraints |
| What am I giving up? | opportunity-cost |
| Is this argument/signal valid? | steel-manning, socratic |
| How complex is this problem? | cynefin |
| Strip to fundamentals / innovate | first-principles, triz |
| What to remove / simplify? | via-negativa, occams-razor |
| Size an unknown | fermi-estimation |
| Am I inside my expertise? | circle-of-competence |
| Fast act/observe loop | ooda |

## Domain defaults
- **Debugging** → start five-whys-plus, escalate to systems if multi-component.
- **Architecture** → reversibility first, then systems / theory-of-constraints.
- **Risk/Safety** → pre-mortem first, then red-team + margin-of-safety.
- **Quant/Analytical** → steel-manning first, then bayesian.
- **Innovation** → first-principles first, then triz / effectuation.

## When to combine
| Situation | Pattern |
|---|---|
| High-stakes decision | Sequential: reversibility → pre-mortem → opportunity-cost |
| Validate a strategy/signal | Parallel: red-team + steel-manning + second-order |
| System diagnosis | Nested: cynefin → theory-of-constraints → ooda |
| Innovation under constraints | Sequential: first-principles → triz → effectuation |

## Full inventory (read references/thinking-<name>.md)
archetypes · bayesian · bounded-rationality · circle-of-competence · cynefin · debiasing · dual-process · effectuation · feedback-loops · fermi-estimation · first-principles · five-whys-plus · inversion · jobs-to-be-done · kepner-tregoe · leverage-points · lindy-effect · map-territory · margin-of-safety · model-combination · model-selection · occams-razor · ooda · opportunity-cost · pre-mortem · probabilistic · red-team · regret-minimization · reversibility · scientific-method · second-order · socratic · steel-manning · systems · theory-of-constraints · thought-experiment · triz · via-negativa

> Source: tjboudreaux/cc-thinking-skills (curated in ~/database library). Router trimmed.
