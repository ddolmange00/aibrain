---
title: 검증은 fresh-context 서브에이전트 (reviewer-bias 주의)
summary: diff+기준만 보는 별 컨텍스트 리뷰어가 자기비판보다 우수(Anthropic 측정).
tags: [ai-coding, fresh-context]
status: active
updated: 2026-09-13
related: [README.md]
---

# 검증은 fresh-context 서브에이전트 (reviewer-bias 주의)

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: diff+기준만 보는 별 컨텍스트 리뷰어가 자기비판보다 우수(Anthropic 측정).
- **핵심**: 서브에이전트-refute 기본 + 중간 검증 체크포인트 · 단 "gap 찾으라"는 리뷰어는 건전해도 findings를 만든다 → **correctness·명시요구만 flag**(over-engineering 방지).
- **근거**: Anthropic best-practices · prompting-claude-fable-5
- **적용**: PRINCIPLES §2 ③ 독립 검수
