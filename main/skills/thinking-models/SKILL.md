---
name: thinking-models
description: "Mental-model router for design review, risk analysis, hard decisions, and outcome/probability judgments. Use when a problem calls for a deliberate thinking framework (pre-mortem, red-team, inversion, first-principles, second-order, systems, Bayesian base-rate, margin-of-safety, theory-of-constraints, etc.) rather than ad-hoc reasoning — reviewing a design, stress-testing a plan, choosing between options, and especially '이거 하면 얼마나 벌릴까/승률·성공률 어느 정도일까/될까 안 될까' 같은 성과·확률·수익 예측 질문(감이 아니라 base-rate부터 — PRINCIPLES §7-3 자동 라우팅). Entry point to 38 frameworks held in references/. (aibrain SSOT 편입 2026-07-12 — 전역은 symlink 배포 사본)"
---

# Thinking Models — Router

Single entry point for 38 mental models. Don't memorize them — identify your **domain + problem type**, look it up below, then **read the full framework** from `references/thinking-<name>.md` and apply it.

**Short-circuit:** if the right model is obvious ("how would an attacker break this?" → red-team; "where's the bottleneck?" → theory-of-constraints), skip the router and read that reference directly. If no model fits, just reason directly — don't force one.

## How to use a framework
1. Route below to a model name.
2. `Read` the file `references/thinking-<kebab-name>.md` (full method + template).
3. Apply it; for high-stakes calls combine 2–3 (see "When to Combine").

## STOCKBOT V3 fit (why this is here)
This project's culture is **adversarial design review** — "박사토론 5렌즈", `deep-review` harness, Codex cross-checks, order-path safety audits. Those were ad-hoc; these frameworks make them repeatable. Strongest fits:
- **Order-path / risk changes** (`engine/risk`, `runtime`, `execution`, kill_switch): `thinking-pre-mortem` (assume the bot lost money — why?), `thinking-red-team` (attack your own stop/naked-order logic), `thinking-inversion` (enumerate paths to failure, avoid them), `thinking-margin-of-safety`, `thinking-via-negativa`.
- **Scanner / quant signal design** (원칙 G measure-then-weight): `thinking-bayesian` (update on forward IC, not priors), `thinking-first-principles` (strip a factor to its edge), `thinking-second-order` (what does adding this weight do downstream), `thinking-steel-manning` (argue the strongest case the signal is noise).
- **Root-cause debugging** (원칙 I 4요소): `thinking-five-whys-plus`, `thinking-scientific-method`, `thinking-systems`.
- **Architecture / migration decisions**: `thinking-reversibility` (Type-1 vs Type-2), `thinking-theory-of-constraints`, `thinking-opportunity-cost`.
- **Design-review panels**: run `thinking-red-team` + `thinking-steel-manning` + `thinking-second-order` in parallel (mirrors the deep-review lens diversity rule).

Guardrail: a framework is a lens, not authority. Findings still pass 맹신 금지 — verify against real code (원칙 A/E).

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

> Source: tjboudreaux/cc-thinking-skills (curated in ~/aibrain library). Router trimmed + V3 design-review/order-path mapping added.
