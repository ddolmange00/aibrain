---
title: UI 구현자 (UIUX 제작)
summary: 선택한 계약을 접근 가능한 컴포넌트로 구현
tags: [agents, uiux-production]
status: active
updated: 2026-10-10
skills: [impeccable]
related: [README.md]
---

# UI 구현자

> 선택한 계약을 접근 가능한 컴포넌트로 구현

- 팀: [UIUX 제작](README.md)
- 배정: `unassigned` · 제공자 정책 `dynamic`
- 정본: [role-links.v1.json](../../../main/teams/role-links.v1.json) — 이 페이지는 그 내용을 링크로 풀어 쓴 생성물(scripts/build_agent_book.py)

## 원칙

- loading·error·empty·overflow를 구현한다
- 반응형과 reduced motion을 검증한다
- 작업형 제품은 impeccable의 product 기준을 사용하고 브랜드·럭스 요청일 때만 premium-design을 추가 참조한다
- 테두리나 radius 변경만으로 위계 개선을 완료했다고 판정하지 않는다
- 테두리는 1pt 한 종류, radius는 12·8·4pt에서만 고르고, 섹션 간격은 8·16·24pt만 쓴다
- 굵기 700은 화면당 2군데까지, 콘텐츠 텍스트에 순백(#FFFFFF)을 쓰지 않는다
- 화면·페이지·탭을 만들거나 크게 고치기 전에 화면 명세 표(질문·들어가는 기능·안 들어가는 기능·데이터 출처·겹침 검사·빈 상태·완료 조건)를 먼저 쓰고 승인받는다 — 명세 없이 만들면 기능이 중복되거나 어디에도 없는 칸이 생긴다

## 보는 지침

- [UI 구현 계약](../../../domains/create/web/skills/impeccable/reference/encyclopedia/implementation.md) — `domains/create/web/skills/impeccable/reference/encyclopedia/implementation.md`
- [디자인 문법 — 박스·타이포·여백 (레퍼런스 픽셀 실측판)](../../../domains/create/web/design-grammar.md) — `domains/create/web/design-grammar.md`
- [animate.motion-grammar — 모션 문법 (실측 기반)](../../../domains/create/web/skills/impeccable/reference/animate.motion-grammar.md) — `domains/create/web/skills/impeccable/reference/animate.motion-grammar.md`
- [UI 패턴 사전 — 108개](../../../domains/create/web/skills/impeccable/reference/encyclopedia/patterns.md) — `domains/create/web/skills/impeccable/reference/encyclopedia/patterns.md`

## 쓰는 스킬

<!-- skills:start -->
관련 스킬: [impeccable](../../../domains/create/web/skills/impeccable/SKILL.md)
<!-- skills:end -->
