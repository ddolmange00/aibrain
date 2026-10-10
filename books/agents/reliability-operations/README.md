---
title: 신뢰성 운영
summary: 신뢰성 운영 팀의 역할 슬롯 3개 — 역할마다 보는 지침과 쓰는 스킬.
tags: [agents, reliability-operations]
status: active
updated: 2026-10-10
---

# 신뢰성 운영

> 팀 원칙은 정본(role-links.v1.json)에서 가져온 것이다. 역할 페이지에서 보는 지침과 스킬을 따라간다.

## 팀 원칙

- 가동 중이라는 주장은 런타임 증거로만 한다
- 장애는 숨기지 않고 사유와 함께 표면화한다
- 복구는 재현 훈련으로 검증하기 전 완료라 부르지 않는다

## 역할과 스킬

| 역할 | 책임 | 쓰는 스킬 |
|---|---|---|
| [신뢰성 리드](reliability-lead.md) | 24시간 잡·서비스 건강과 incident 대응 게이트 관리 | [safe-probe](../../../main/skills/safe-probe/SKILL.md), [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md) |
| [장애 대응자](incident-responder.md) | 장애 탐지·격리·근본원인 추적과 재발 방지 | [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md), [variant-analysis](../../../main/skills/variant-analysis/SKILL.md) |
| [복구 훈련 운영자](recovery-drill-operator.md) | 백업·재기동·복구 경로의 주기적 실증 | [safe-probe](../../../main/skills/safe-probe/SKILL.md) |

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [장애 대응자 (신뢰성 운영)](incident-responder.md) — 장애 탐지·격리·근본원인 추적과 재발 방지
- [복구 훈련 운영자 (신뢰성 운영)](recovery-drill-operator.md) — 백업·재기동·복구 경로의 주기적 실증
- [신뢰성 리드 (신뢰성 운영)](reliability-lead.md) — 24시간 잡·서비스 건강과 incident 대응 게이트 관리
<!-- toc:end -->
