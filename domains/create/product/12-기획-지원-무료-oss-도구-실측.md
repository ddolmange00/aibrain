---
title: 기획 지원 무료·OSS 도구 실측 — "우선순위 도구는 스프레드시트가 정답"
summary: 캔버스·스토리맵·우선순위 계산을 돕는 도구의 생존 실측(2026-08).
tags: [create, product, spec, prd, mvp, growth, metrics, pricing]
status: active
updated: 2026-09-15
related: [README.md]
---

# 기획 지원 무료·OSS 도구 실측 — "우선순위 도구는 스프레드시트가 정답"

> 장: [create/product — 제품 기획·기능명세·MVP](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 캔버스·스토리맵·우선순위 계산을 돕는 도구의 생존 실측(2026-08).
- **핵심**:
  - 스토리맵 OSS = 사실상 **featmap**(MIT, ★533, Docker self-host) 하나 — 단 버스팩터 1(5년 공백 후 2026-05 릴리즈 재개). 차선 storymaps.io(AGPL 주의).
  - Lean Canvas = 도구보다 **마크다운 템플릿 직접 사용**이 실용적(CC BY-SA라 리메이크 합법). Obsidian용 YJPL/lean-canvas-for-obsidian(MIT).
  - RICE/ICE/MoSCoW/WSJF 전용 OSS = **유지되는 것 부재**(3각도 검색 0건 — 그 각도 한정) → 스프레드시트/마크다운 표 한 장이 정답, 도구를 찾지 말 것. Kano evaluation table만 스크립트 가치 있으나 25칸 lookup은 직접 작성이 빠름.
  - 템플릿 큐레이션 = dend/awesome-product-management(**CC0**, ★2.3k, 현행).
- **근거**: gh api 직접 조회(커밋·릴리즈 이력) — CONFIRMED.
- **적용**: 미설치(필요 시 프로젝트에서 pull).
