# stocks — 스킬 라우팅

> 투자 의사결정 = 확률·기대값·안전마진. PIPELINE 점수화→등급화→등급별 접근에 직접 사용.

## 공통 백본 (cross-cutting, 모든 도메인 적용)
- [`superpowers`](../../../../shared/skills/_vendor/superpowers/): writing-plans, executing-plans, systematic-debugging, verification-before-completion, subagent-driven-development, dispatching-parallel-agents, requesting-code-review, test-driven-development, using-git-worktrees, brainstorming
- [`agent-skills`](../../../../shared/skills/_vendor/agent-skills/): planning-and-task-breakdown, debugging-and-error-recovery, code-review-and-quality, context-engineering, spec-driven-development, security-and-hardening, code-simplification
- [`sovereign-skills`](../../../../shared/skills/_vendor/sovereign-skills/): goal-lock, scope, project-init, session-start, session-checkpoint, pre-push, stepback
- [`mattpocock-skills`](../../../../shared/skills/_vendor/mattpocock-skills/): implement, tdd, review, triage, decision-mapping, diagnosing-bugs, handoff
- [`cc-thinking-skills`](../../../../shared/skills/_vendor/cc-thinking-skills/): thinking-ooda, thinking-first-principles, thinking-inversion, thinking-pre-mortem, thinking-red-team, thinking-second-order, thinking-systems

## stocks 특화 공통스킬
- [`cc-thinking-skills`](../../../../shared/skills/_vendor/cc-thinking-skills/): thinking-bayesian, thinking-probabilistic, thinking-margin-of-safety, thinking-opportunity-cost, thinking-regret-minimization, thinking-circle-of-competence, thinking-fermi-estimation, thinking-via-negativa, thinking-reversibility, thinking-debiasing, thinking-theory-of-constraints

## 도메인 로컬 자산/도구
- UZI-Skill (domains/invest/stocks/skills)
- daily_stock_analysis (domains/invest/stocks/skills)
- 5min-btc-polymarket (검증만·실행금지)

---
_출처: _registry/skill_routing.json · 공통스킬 원본: shared/skills/_