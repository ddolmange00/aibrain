# crypto — 스킬 라우팅

> 트레이딩 의사결정 계열은 stocks와 동일. 도메인 스킬은 아직 없음(수집 대기).

## 공통 백본 (cross-cutting, 모든 도메인 적용)
- [`superpowers`](../../../../shared/skills/_vendor/superpowers/): writing-plans, executing-plans, systematic-debugging, verification-before-completion, subagent-driven-development, dispatching-parallel-agents, requesting-code-review, test-driven-development, using-git-worktrees, brainstorming
- [`agent-skills`](../../../../shared/skills/_vendor/agent-skills/): planning-and-task-breakdown, debugging-and-error-recovery, code-review-and-quality, context-engineering, spec-driven-development, security-and-hardening, code-simplification
- [`sovereign-skills`](../../../../shared/skills/_vendor/sovereign-skills/): goal-lock, scope, project-init, session-start, session-checkpoint, pre-push, stepback
- [`mattpocock-skills`](../../../../shared/skills/_vendor/mattpocock-skills/): implement, tdd, review, triage, decision-mapping, diagnosing-bugs, handoff
- [`cc-thinking-skills`](../../../../shared/skills/_vendor/cc-thinking-skills/): thinking-ooda, thinking-first-principles, thinking-inversion, thinking-pre-mortem, thinking-red-team, thinking-second-order, thinking-systems

## crypto 특화 공통스킬
- [`cc-thinking-skills`](../../../../shared/skills/_vendor/cc-thinking-skills/): thinking-margin-of-safety, thinking-probabilistic, thinking-regret-minimization, thinking-pre-mortem, thinking-red-team, thinking-reversibility, thinking-via-negativa

## 도메인 로컬 자산/도구
- (없음)

---
_출처: _registry/skill_routing.json · 공통스킬 원본: shared/skills/_