---
title: code-reviewer 에이전트
summary: 코드 정확성·계약·연결 누락을 확인하는 읽기 전용 검수 역할.
tags: [agents, definition]
status: active
updated: 2026-10-10
skills: [root-cause-trace]
---

# code-reviewer

> 코드 정확성·계약·연결 누락을 확인하는 읽기 전용 검수 역할. 필요한 작업에 선택적으로 사용한다.

- 정의 파일(하네스가 로드, 이동·수정 금지): [main/agents/code-reviewer.md](../../../main/agents/code-reviewer.md)
- 도구 `Read, Grep, Glob` · 모델 `inherit`

## 보는 지침

- [PRINCIPLES — 전 프로젝트 공통 작업원칙](../../../main/instructions/PRINCIPLES.md) — `main/instructions/PRINCIPLES.md`
- [에이전트 연결 안내](../../../main/agents/AGENTS.md) — `main/agents/AGENTS.md`

## 쓰는 스킬

<!-- skills:start -->
관련 스킬: [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md)
<!-- skills:end -->

쓰는 스킬은 이 에이전트를 지침으로 참조하는 역할 슬롯(role-links 기준)의 스킬 합집합이다. 정의 파일 자체의 frontmatter `skills` 는 쓰지 않는다.

## 이 에이전트를 참조하는 역할

- [아키텍처 검수자](../independent-review/architecture-reviewer.md) (independent-review)
- [코드 품질 검수자](../independent-review/code-quality-reviewer.md) (independent-review)
