---
title: Anthropic 리터럴 운용 블록 (원문 — 패러프레이즈 금지)
summary: Anthropic이 측정해 verbatim 효과를 확인한 프롬프트 블록.
tags: [ai-coding, anthropic]
status: active
updated: 2026-09-13
related: [README.md]
---

# Anthropic 리터럴 운용 블록 (원문 — 패러프레이즈 금지)

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: Anthropic이 측정해 verbatim 효과를 확인한 프롬프트 블록.
- **원문**:
  - **anti-overengineering**: task 넘는 기능/리팩터/추상 금지, 불가능 시나리오 에러핸들링 금지, 경계에서만 검증.
  - **assessment-not-action**: 문제 서술/생각 중이면 산출물=평가(요청 전 수정 금지). state-변경 전 증거가 그 행동을 지지하는지 확인 — **패턴매치 신호 ≠ 근본원인**.
  - **memory 위생**: 파일당 교훈1+1줄요약, 정정·확정 둘 다 이유와 함께, repo/history가 기록한 건 저장금지, 중복말고 갱신, 틀리면 삭제.
- **근거**: Anthropic prompting-claude-fable-5 · effective-context-engineering (1차출처 verbatim 검증 2026-07-03)
- **적용**: 지식 참고.
