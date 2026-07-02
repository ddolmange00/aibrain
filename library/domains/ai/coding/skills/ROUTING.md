# ai-coding — 스킬 라우팅

> 공통 엔지니어링/에이전트 스킬의 본진. 거의 전 팩이 1차 적용.

## 공통 백본 (cross-cutting, 모든 도메인 적용)
- [`superpowers`](../../../../shared/skills/_vendor/superpowers/): writing-plans, executing-plans, systematic-debugging, verification-before-completion, subagent-driven-development, dispatching-parallel-agents, requesting-code-review, test-driven-development, using-git-worktrees, brainstorming
- [`agent-skills`](../../../../shared/skills/_vendor/agent-skills/): planning-and-task-breakdown, debugging-and-error-recovery, code-review-and-quality, context-engineering, spec-driven-development, security-and-hardening, code-simplification
- [`sovereign-skills`](../../../../shared/skills/_vendor/sovereign-skills/): goal-lock, scope, project-init, session-start, session-checkpoint, pre-push, stepback
- [`mattpocock-skills`](../../../../shared/skills/_vendor/mattpocock-skills/): implement, tdd, review, triage, decision-mapping, diagnosing-bugs, handoff
- [`cc-thinking-skills`](../../../../shared/skills/_vendor/cc-thinking-skills/): thinking-ooda, thinking-first-principles, thinking-inversion, thinking-pre-mortem, thinking-red-team, thinking-second-order, thinking-systems

## ai-coding 특화 공통스킬
- [`superpowers`](../../../../shared/skills/_vendor/superpowers/): * 전체 팩
- [`agent-skills`](../../../../shared/skills/_vendor/agent-skills/): frontend-ui-engineering, api-and-interface-design, performance-optimization, observability-and-instrumentation, ci-cd-and-automation, browser-testing-with-devtools, incremental-implementation, source-driven-development, documentation-and-adrs
- [`mattpocock-skills`](../../../../shared/skills/_vendor/mattpocock-skills/): codebase-design, domain-modeling, improve-codebase-architecture, request-refactor-plan, resolving-merge-conflicts, prototype, scaffold-exercises
- [`yao-meta-skill`](../../../../shared/skills/_vendor/yao-meta-skill/): writing-great-skills (메타 스킬 작성)
- [`most-capable-agent-system-prompt`](../../../../shared/skills/_vendor/most-capable-agent-system-prompt/): 에이전트 시스템 프롬프트

## 도메인 로컬 자산/도구
- (없음)

---
_출처: _registry/skill_routing.json · 공통스킬 원본: shared/skills/_