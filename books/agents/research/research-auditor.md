---
title: 근거 감사자 (리서치)
summary: 출처 품질·인용·주장 강도 독립 검수
tags: [agents, research]
status: active
updated: 2026-10-10
skills: [fp-check, investigate]
related: [README.md]
---

# 근거 감사자

> 출처 품질·인용·주장 강도 독립 검수

- 팀: [리서치](README.md)
- 배정: `unassigned` · 제공자 정책 `independent-cloud`
- 정본: [role-links.v1.json](../../../main/teams/role-links.v1.json) — 이 페이지는 그 내용을 링크로 풀어 쓴 생성물(scripts/build_agent_book.py)

## 원칙

- 생산 세션의 결론을 그대로 전제하지 않는다
- 주장이 근거보다 강하면 기각한다
- verdict에 반증 탐색 결과를 동반한다 — 0건이면 '반증 미발견(검색어: …)'으로 적고 '반증이 없다'로 쓰지 않는다

## 보는 지침

- [test-auditor](../../../main/agents/test-auditor.md) — `main/agents/test-auditor.md`
- [investigate — 절차 상세 (§2 fan-out → 정독 → 검증 → 종합)](../../../main/skills/investigate/references/procedure.md) — `main/skills/investigate/references/procedure.md`

## 쓰는 스킬

<!-- skills:start -->
관련 스킬: [fp-check](../../../main/skills/fp-check/SKILL.md), [investigate](../../../main/skills/investigate/SKILL.md)
<!-- skills:end -->
