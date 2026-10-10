---
title: 검증·사고 장
summary: 검수 finding 판정, 동류 버그 사냥, 사고 프레임워크.
tags: [skills, verification]
status: active
updated: 2026-10-10
---

# 검증·사고

[fp-check](../../../main/skills/fp-check/SKILL.md)는 지목된 취약점이 진짜인지 판정하고, [variant-analysis](../../../main/skills/variant-analysis/SKILL.md)는 같은 패턴을 코드베이스 전수로 찾으며, [thinking-models](../../../main/skills/thinking-models/SKILL.md)는 성과·확률 질문과 설계 리뷰에 사고 프레임워크를 고른다. 앞의 둘은 trailofbits 스킬 본체만 승격한 것이다([vendor 팩 현황](../deck/vendor-packs.md)).

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [fp-check](../../../main/skills/fp-check/SKILL.md) — 검수·스캐너가 지목한 특정 취약점·버그가 진짜인지 판정할 때('이거 진짜 취약점이야?/오탐 아니야?/이 finding 검증해줘') — 증거 붙은 TRUE/FALSE POSITIVE verdict.…
- [variant-analysis](../../../main/skills/variant-analysis/SKILL.md) — 방금 찾은/고친 버그·취약점과 같은 패턴이 코드베이스 다른 곳에도 있는지 전수로 사냥할 때('비슷한 패턴 더 있는지 다 찾아줘/같은 유형 싹 다 잡아줘'). CodeQL/Semgrep 쿼리 포함.…
- [thinking-models](../../../main/skills/thinking-models/SKILL.md) — '이 전략/사업/아이템으로 얼마나 벌릴까·승률 얼마·될까 안 될까' 같은 성과·확률·수익 질문(base-rate 먼저), 그리고 설계 리뷰·리스크·어려운 결정·계획 스트레스테스트에 사고 프레임워크…
<!-- toc:end -->
