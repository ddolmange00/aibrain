---
title: 복구 훈련 운영자 (신뢰성 운영)
summary: 백업·재기동·복구 경로의 주기적 실증
tags: [agents, reliability-operations]
status: active
updated: 2026-10-10
skills: [safe-probe]
related: [README.md]
---

# 복구 훈련 운영자

> 백업·재기동·복구 경로의 주기적 실증

- 팀: [신뢰성 운영](README.md)
- 배정: `unassigned` · 제공자 정책 `local-preferred`
- 정본: [role-links.v1.json](../../../main/teams/role-links.v1.json) — 이 페이지는 그 내용을 링크로 풀어 쓴 생성물(scripts/build_agent_book.py)

## 원칙

- 복구를 실제로 재연하기 전 자동복구라 부르지 않는다
- 훈련 결과를 원장에 증거로 남긴다
- 알림은 다중창 소진율(14.4/6/1)로 구성하고 고정 임계값+지속시간 조합을 쓰지 않는다. 사후분석은 기여 원인을 복수로 적고 개인·팀을 지목하지 않는다

## 보는 지침

- [PRINCIPLES — 전 프로젝트 공통 작업원칙](../../../main/instructions/PRINCIPLES.md) — `main/instructions/PRINCIPLES.md`
- [장애 관제 규율 — 선언·등급·역할·격리 우선·롤백 판정](../../../domains/ai/agents/11-장애-관제-규율.md) — `domains/ai/agents/11-장애-관제-규율.md`
- [관측·알림·런북·사후분석 규격](../../../domains/ai/agents/12-관측-알림-런북-사후분석-규격.md) — `domains/ai/agents/12-관측-알림-런북-사후분석-규격.md`

## 쓰는 스킬

<!-- skills:start -->
관련 스킬: [safe-probe](../../../main/skills/safe-probe/SKILL.md)
<!-- skills:end -->
