---
title: 환각 방지 grounding — 측정된 기법 3종
summary: 환각은 "주의"가 아니라 grounding 절차로 막는다(Anthropic·연구 측정 기법).
tags: [ai-coding, grounding]
status: active
updated: 2026-09-13
related: [README.md]
---

# 환각 방지 grounding — 측정된 기법 3종

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 환각은 "주의"가 아니라 grounding 절차로 막는다(Anthropic·연구 측정 기법).
- **핵심**: ①**진척 주장 = tool-result 대조** — 보고 전 각 주장을 세션 tool 결과에 대조, 증거 없으면 "미검증" 표기(조작 상태보고 거의 제거) ②**semantic identifier > UUID** — tool 응답에 의미 있는 필드(name·file_type)가 검색 환각 유의미 감소 ③**De-Hallucinator** — 없는/변형 API는 유사이름 실심볼 검색→재프롬프트(read-before-edit의 기계화, arXiv 2401.01701).
- **근거**: Anthropic writing-tools-for-agents · code.claude.com/best-practices · De-Hallucinator(arXiv)
- **적용**: PRINCIPLES §1-1·§1-6과 정합. 자작 tool/MCP 만들 때 ② 적용
