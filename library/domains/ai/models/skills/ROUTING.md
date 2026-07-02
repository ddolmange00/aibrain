# ai-models — 스킬 라우팅

> 모델 서빙·추론·GPU. 대부분 NVIDIA 하드웨어 전제 → 참고용. 로컬 운영은 Ollama.

## 공통 백본 (cross-cutting, 모든 도메인 적용)
- [`superpowers`](../../../../shared/skills/_vendor/superpowers/): writing-plans, executing-plans, systematic-debugging, verification-before-completion, subagent-driven-development, dispatching-parallel-agents, requesting-code-review, test-driven-development, using-git-worktrees, brainstorming
- [`agent-skills`](../../../../shared/skills/_vendor/agent-skills/): planning-and-task-breakdown, debugging-and-error-recovery, code-review-and-quality, context-engineering, spec-driven-development, security-and-hardening, code-simplification
- [`sovereign-skills`](../../../../shared/skills/_vendor/sovereign-skills/): goal-lock, scope, project-init, session-start, session-checkpoint, pre-push, stepback
- [`mattpocock-skills`](../../../../shared/skills/_vendor/mattpocock-skills/): implement, tdd, review, triage, decision-mapping, diagnosing-bugs, handoff
- [`cc-thinking-skills`](../../../../shared/skills/_vendor/cc-thinking-skills/): thinking-ooda, thinking-first-principles, thinking-inversion, thinking-pre-mortem, thinking-red-team, thinking-second-order, thinking-systems

## ai-models 특화 공통스킬
- [`nvidia-skills`](../../../../shared/skills/_vendor/nvidia-skills/): dynamo-router-starter, dynamo-recipe-runner, dynamo-troubleshoot, accelerated-computing-cudf, cudaq-guide, holoscan-setup, jetson-build-source
- [`agent-skills`](../../../../shared/skills/_vendor/agent-skills/): performance-optimization, observability-and-instrumentation

## 도메인 로컬 자산/도구
- Ollama 로컬 운영(qwen2.5-coder:7b 등, 이번 세팅)
- awesome-freellm-apis (resources)

---
_출처: _registry/skill_routing.json · 공통스킬 원본: shared/skills/_