---
title: MVP 정의·범위 절단 — 검증 국면(RAT)과 출시 국면(cupcake)의 분리
summary: MVP(Ries 원문) = "최소 노력으로 검증된 학습을 최대화하는 버전" — 제품이 아니라 학습 장치. 범위 절단의 정석 = 스토리맵 가로 슬라이스.
tags: [create, product, spec, prd, mvp, growth, metrics, pricing]
status: active
updated: 2026-09-15
related: [README.md]
---

# MVP 정의·범위 절단 — 검증 국면(RAT)과 출시 국면(cupcake)의 분리

> 장: [create/product — 제품 기획·기능명세·MVP](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: MVP(Ries 원문) = "최소 노력으로 **검증된 학습을 최대화**하는 버전" — 제품이 아니라 학습 장치. 범위 절단의 정석 = 스토리맵 가로 슬라이스.
- **핵심**:
  - **국면 분리로 통념 충돌 봉합**(조사 판정): ①**가정 검증 국면 = RAT**(Riskiest Assumption Test — 제품 아님, 가장 위험한 가정 하나만 최소 실험. Higham: "MVP라는 말의 결함은 그게 product가 아니라는 것") ②**실제 출시 국면 = cupcake**(Schauer — 층 없는 맨케이크가 아니라 작아도 완결적인 컵케이크. 효용의 본질 = "맨케이크 내놓고 '수요 없네' 하는 **거짓 실패 판정 방지**", Spotify 채택 근거). Higham의 "Minimum Lovable 반대"는 검증 국면 발언, Schauer의 delight는 출시 국면 — 같은 축의 두 국면(Patton의 release vs development 전략 구분과 동형).
  - **스토리맵 절단**(Patton 원문): Frame→Backbone(좌→우 시간순, **mile wide inch deep — backbone엔 우선순위 안 매김**: "엔진과 변속기 중 뭐가 중요하냐고 묻는 건 멍청한 짓")→Body(blue sky)→가로 슬라이스=릴리즈. 빼기 판정 질문: "이 기능 없이 이 사용자가 일을 끝낼 수 있나? **수동이라도 워크어라운드가 있나?** 조잡한 최소버전으로 쪼갤 수 있나?"
  - **⭐ 스코프가 안 줄 때의 진짜 레버**(Patton 본인): 기능을 빼는 게 아니라 "**지원할 사람 수를 줄이고, 그들에게 풀어줄 문제 수를 줄인다**" — 프로 뮤지션 전체→한 사람의 한 문제.
  - Walking skeleton(Cockburn 용어) = **출시물이 아니라 개발 전략**(Opening game: end-to-end 최소 관통 → Mid: 풍부화 → End: 정제). "출시하면 사람들이 '이게 뭐야' 할 물건."
  - MVP 실험 유형: **Concierge**(사람이 수동 수행, 고객이 앎 — 솔루션 미정일 때 generative, 단 false-positive 편향) vs **Wizard of Oz**(고객은 자동이라 믿음 — 솔루션 명확할 때 evaluative) vs 랜딩 smoke test. Ries 경고: "MVP는 minimal product 만들기가 아니다" · "공식적이지 않다"(IMVU MVP는 6개월).
- **근거**: startuplessonslearned.com 2009(Ries 원문) · jpattonassociates.com 공식 PDF 2종+본인 인터뷰 · medium @Rik Higham 원문 · maeda.pm Schauer 본인 설명 · kromatic.com — 전부 1차. ⚠️ "RAT→MVP→PMF 시퀀스" 류 비교표는 콘텐츠팜 창작(원문 부재) — 사용 금지.
- **적용**: [specify 스킬] §4 MVP 컷 절차.
