# webtools — 스킬 라우팅

> 웹 수집·자동화 중심. 스킬 매칭은 적고 CLI 도구가 핵심.

## 공통 백본 (cross-cutting, 모든 도메인 적용)
- [`superpowers`](../../../shared/skills/_vendor/superpowers/): writing-plans, executing-plans, systematic-debugging, verification-before-completion, subagent-driven-development, dispatching-parallel-agents, requesting-code-review, test-driven-development, using-git-worktrees, brainstorming
- [`agent-skills`](../../../shared/skills/_vendor/agent-skills/): planning-and-task-breakdown, debugging-and-error-recovery, code-review-and-quality, context-engineering, spec-driven-development, security-and-hardening, code-simplification
- [`sovereign-skills`](../../../shared/skills/_vendor/sovereign-skills/): goal-lock, scope, project-init, session-start, session-checkpoint, pre-push, stepback
- [`mattpocock-skills`](../../../shared/skills/_vendor/mattpocock-skills/): implement, tdd, review, triage, decision-mapping, diagnosing-bugs, handoff
- [`cc-thinking-skills`](../../../shared/skills/_vendor/cc-thinking-skills/): thinking-ooda, thinking-first-principles, thinking-inversion, thinking-pre-mortem, thinking-red-team, thinking-second-order, thinking-systems

## webtools 특화 공통스킬
- [`agent-skills`](../../../shared/skills/_vendor/agent-skills/): browser-testing-with-devtools, ci-cd-and-automation

## 도메인 로컬 자산/도구
- firecrawl (등록)
- yt-dlp (설치됨)
- agent-reach (기존)

---
_출처: _registry/skill_routing.json · 공통스킬 원본: shared/skills/_