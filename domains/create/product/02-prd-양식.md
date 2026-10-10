---
title: PRD 양식 — Lenny 6문·Amazon PR/FAQ·수렴 코어
summary: 현대 PRD의 3대 계보 — ①Lenny 1-pager(질문형 6문) ②Amazon Working Backwards PR/FAQ(보도자료 역산) ③실무형 7~12섹션.
tags: [create, product, spec, prd, mvp, growth, metrics, pricing]
status: active
updated: 2026-09-15
related: [README.md]
---

# PRD 양식 — Lenny 6문·Amazon PR/FAQ·수렴 코어

> 장: [create/product — 제품 기획·기능명세·MVP](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 현대 PRD의 3대 계보 — ①Lenny 1-pager(질문형 6문) ②Amazon Working Backwards PR/FAQ(보도자료 역산) ③실무형 7~12섹션.
- **핵심**:
  - **Lenny 6문**(공식 템플릿 verbatim): `Description(무엇) / Problem(무슨 문제) / Why(진짜 문제라는 근거) / Success(해결 판정 기준) / Audience(누구를 위해) / What(제품에서 어떤 모습)`. 품질 5요소 = Problem-oriented(문제를 문서 상단에 강한 몇 문장으로) · 명확한 성공기준 · 방향만 제시(구현 창의 여지) · 긴급성(타임라인) · 짧게(부록으로 분리). 자문: "내 돈 $5,000을 이 베팅에 걸겠나?"
  - **Amazon PR/FAQ**: PR 1페이지 미만 + FAQ 5페이지 이하. PR 구성 = Heading→Subheading→Summary→**Problem(고객 관점)**→Solution(반드시 기존 대안 명시: "오늘 고객은 x·y·z를 쓰는데 이런 점이 부족하다")→Quotes·시작법. Internal FAQ 표준 질문 18개(TAM·단위경제·손익분기·"성공하려면 참이어야 하는 가정"·**"실패할 3대 이유"** 포함) — [specify 스킬] 템플릿에 전량 수록.
  - **실무 수렴 코어**(6출처 교집합): 헤더(오너·상태 draft/approved)·TL;DR·문제+근거·대상 세그먼트·목표+성공지표(**baseline→target→측정법→시점**)·**Non-goals**·기능 요구(번호·MUST/SHOULD)·비기능·의존성·오픈퀘스천(담당+마감)·롤아웃. 길이 1~2p, 4p 상한.
  - 근거 규칙: 티켓 수가 아니라 **계정 수**를 센다 · 고객 발언은 의역 금지 **verbatim**.
  - Cagan(SVPG) 반론: "엔지니어링에 넘길 스펙은 문서가 아니라 **고충실도 프로토타입**"(usability+desirability 테스트 통과 전엔 스펙 아님). 단 본인도 조건로직·예외는 문서 보완 필요 인정 — 그 보완 영역이 정확히 한국 기능명세서 커버리지.
- **근거**: atlassian.com/software/confluence/templates/lennys-product-requirements · workingbackwards.com/resources/working-backwards-pr-faq(저자 공식) · svpg.com/revisiting-the-product-spec — 전부 1차. Google/Meta 공식 PRD는 **미확인**(서드파티 재구성만 존재).
- **적용**: [specify 스킬] §2 PRD 템플릿.
