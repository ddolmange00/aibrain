---
title: 독립 검수
summary: 독립 검수 팀의 역할 슬롯 3개 — 역할마다 보는 지침과 쓰는 스킬.
tags: [agents, independent-review]
status: active
updated: 2026-10-10
---

# 독립 검수

> 팀 원칙은 정본(role-links.v1.json)에서 가져온 것이다. 역할 페이지에서 보는 지침과 스킬을 따라간다.

## 팀 원칙

- 제작자와 다른 세션·주체로 검수한다
- 기억보다 현재 코드·문서·런타임 증거를 우선한다
- 불필요한 복잡성과 누락된 실패 경로를 함께 찾는다

## 역할과 스킬

| 역할 | 책임 | 쓰는 스킬 |
|---|---|---|
| [아키텍처 검수자](architecture-reviewer.md) | 경계·권위·의존성·확장 위험 검수 | - |
| [코드 품질 검수자](code-quality-reviewer.md) | 죽은 코드·과잉 추상화·오류 은폐·더 단순한 대안 검수 | [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md) |
| [검증 감사자](verification-auditor.md) | 테스트가 실제 요구와 운영 경계를 증명하는지 확인 | [fp-check](../../../main/skills/fp-check/SKILL.md) |

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [아키텍처 검수자 (독립 검수)](architecture-reviewer.md) — 경계·권위·의존성·확장 위험 검수
- [코드 품질 검수자 (독립 검수)](code-quality-reviewer.md) — 죽은 코드·과잉 추상화·오류 은폐·더 단순한 대안 검수
- [검증 감사자 (독립 검수)](verification-auditor.md) — 테스트가 실제 요구와 운영 경계를 증명하는지 확인
<!-- toc:end -->
