---
title: test-auditor 에이전트
summary: 기존 테스트가 실제 동작 계약을 검증하는지 확인하는 읽기 전용 역할.
tags: [agents, definition]
status: active
updated: 2026-10-10
skills: [fp-check, investigate]
---

# test-auditor

> 기존 테스트가 실제 동작 계약을 검증하는지 확인하는 읽기 전용 역할.

- 정의 파일(하네스가 로드, 이동·수정 금지): [main/agents/test-auditor.md](../../../main/agents/test-auditor.md)
- 도구 `Read, Grep, Glob` · 모델 `inherit`

## 보는 지침

- [PRINCIPLES — 전 프로젝트 공통 작업원칙](../../../main/instructions/PRINCIPLES.md) — `main/instructions/PRINCIPLES.md`
- [에이전트 연결 안내](../../../main/agents/AGENTS.md) — `main/agents/AGENTS.md`

## 쓰는 스킬

<!-- skills:start -->
관련 스킬: [fp-check](../../../main/skills/fp-check/SKILL.md), [investigate](../../../main/skills/investigate/SKILL.md)
<!-- skills:end -->

쓰는 스킬은 이 에이전트를 지침으로 참조하는 역할 슬롯(role-links 기준)의 스킬 합집합이다. 정의 파일 자체의 frontmatter `skills` 는 쓰지 않는다.

## 이 에이전트를 참조하는 역할

- [근거 감사자](../research/research-auditor.md) (research)
- [테스트 엔지니어](../coding/test-engineer.md) (coding)
- [검증 감사자](../independent-review/verification-auditor.md) (independent-review)
