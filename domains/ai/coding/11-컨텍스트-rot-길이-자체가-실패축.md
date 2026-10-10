---
title: 컨텍스트 rot — 길이 자체가 실패축
summary: 완벽 검색·유리한 배치에도 토큰 증가만으로 추론 정확도가 하락(Chroma, 18모델·Claude4 포함).
tags: [ai-coding, rot]
status: active
updated: 2026-09-13
related: [README.md]
---

# 컨텍스트 rot — 길이 자체가 실패축

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 완벽 검색·유리한 배치에도 **토큰 증가만으로** 추론 정확도가 하락(Chroma, 18모델·Claude4 포함).
- **핵심**: 0.92→0.68(수백→3k토큰) · lost-in-middle U자는 context <50% 찰 때만 · "무관한 것 제거"보다 강한 규칙 = **정밀단계 전 총길이 최소화**(compact·subagent offload). 위 "CLAUDE.md 90%-context" 항목을 날카롭게 하는 상위 규칙.
- **근거**: research.trychroma.com · arXiv "Context Length Alone Hurts"(2025-10)
- **적용**: PRINCIPLES §7 context 길이 임계 후보
