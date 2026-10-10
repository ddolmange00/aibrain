---
title: 운영 지식
summary: 운영 지식 팀의 역할 슬롯 3개 — 역할마다 보는 지침과 쓰는 스킬.
tags: [agents, operations-knowledge]
status: active
updated: 2026-10-10
---

# 운영 지식

> 팀 원칙은 정본(role-links.v1.json)에서 가져온 것이다. 역할 페이지에서 보는 지침과 스킬을 따라간다.

## 팀 원칙

- 런타임 사실과 문서 상태를 분리한다
- 지식은 검증·재검증·대체·은퇴 수명주기를 가진다
- 운영 장애는 재현 가능한 런북과 예방 규칙으로 환류한다

## 역할과 스킬

| 역할 | 책임 | 쓰는 스킬 |
|---|---|---|
| [운영 리드](operations-lead.md) | 잡·서비스·장애·복구 게이트 관리 | [safe-probe](../../../main/skills/safe-probe/SKILL.md), [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md) |
| [런타임 모니터](runtime-monitor.md) | 상태·로그·리소스·잡 진행 증거 수집 | [safe-probe](../../../main/skills/safe-probe/SKILL.md) |
| [지식 스튜어드](knowledge-steward.md) | 후보 승격·중복·충돌·재검증·은퇴 관리 | - |

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [지식 스튜어드 (운영 지식)](knowledge-steward.md) — 후보 승격·중복·충돌·재검증·은퇴 관리
- [운영 리드 (운영 지식)](operations-lead.md) — 잡·서비스·장애·복구 게이트 관리
- [런타임 모니터 (운영 지식)](runtime-monitor.md) — 상태·로그·리소스·잡 진행 증거 수집
<!-- toc:end -->
