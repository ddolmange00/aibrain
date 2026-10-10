---
title: Loop / Graph Engineering — 프롬프트가 아니라 루프·그래프를 짜라
summary: agentic 시스템을 단일 프롬프트가 아니라 상태 있는 루프/그래프(스케줄·발견·빌드·검증·분기·병렬)로 설계하는 사고방식.
tags: [ai-agents]
status: active
updated: 2026-09-15
related: [README.md]
---

# Loop / Graph Engineering — 프롬프트가 아니라 루프·그래프를 짜라

> 장: [ai/agents — AI 에이전트·루프·오케스트레이션](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: agentic 시스템을 단일 프롬프트가 아니라 **상태 있는 루프/그래프**(스케줄·발견·빌드·검증·분기·병렬)로 설계하는 사고방식.
- **핵심**:
  - 루프 요소: 자동 스케줄 · discover → build → verify · 정지조건 · 독립 검증 — aibrain PRINCIPLES §2 작업 흐름과 정합.
  - **2026-07-26 "Graph Engineering" 재유행**(@0xCodila·@cnemalek·@steipete): 에이전트를 그래프에 넣고 오류 자가발견·병렬 실행. 요지 = LangGraph식 상태머신과 동일 계열.
  - ⚠️ **브랜드 PDF/star 수사**는 [../coding](../coding/10-에이전트-루프-운용-실질-vs-loop-engineering-브랜드.md) "Loop Engineering 브랜드 기각"과 동일 게이트 — 1차출처 불명이면 이름 말고 패턴만.
- **근거**: @oragnes·@mikenevermiss·@AYi_AInotes·@svpino·@sairahul1·@AnatoliKopadze·@0xMovez · @0xCodila·@cnemalek·@steipete(2026-07-26)
- **적용**: PRINCIPLES §5 · LangGraph 항목(아래 프레임워크 로스터) · 신규 브랜드 재조사 금지
