---
title: 시각 검증
summary: 시각 검증 팀의 역할 슬롯 3개 — 역할마다 보는 지침과 쓰는 스킬.
tags: [agents, visual-validation]
status: active
updated: 2026-10-10
---

# 시각 검증

> 팀 원칙은 정본(role-links.v1.json)에서 가져온 것이다. 역할 페이지에서 보는 지침과 스킬을 따라간다.

## 팀 원칙

- 코드가 아니라 실제 렌더 결과를 검수한다
- 선택한 레퍼런스와 구현 결과의 차이를 기록한다
- 접근성·반응형·오류 상태를 포함한다

## 역할과 스킬

| 역할 | 책임 | 쓰는 스킬 |
|---|---|---|
| [시각 QA 리드](visual-qa-lead.md) | 검증 viewport·비교 기준·승인 결과 관리 | [impeccable](../../../domains/create/web/skills/impeccable/SKILL.md) |
| [렌더 비교자](render-comparator.md) | 스크린샷·viewport·상태별 차이 수집 | [impeccable](../../../domains/create/web/skills/impeccable/SKILL.md) |
| [접근성 검수자](accessibility-reviewer.md) | 키보드·대비·포커스·동작 대체 검수 | [impeccable](../../../domains/create/web/skills/impeccable/SKILL.md) |

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [접근성 검수자 (시각 검증)](accessibility-reviewer.md) — 키보드·대비·포커스·동작 대체 검수
- [렌더 비교자 (시각 검증)](render-comparator.md) — 스크린샷·viewport·상태별 차이 수집
- [시각 QA 리드 (시각 검증)](visual-qa-lead.md) — 검증 viewport·비교 기준·승인 결과 관리
<!-- toc:end -->
