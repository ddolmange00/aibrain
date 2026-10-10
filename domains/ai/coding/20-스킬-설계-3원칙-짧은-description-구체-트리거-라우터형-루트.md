---
title: 스킬 설계 3원칙 — 짧은 description · 구체 트리거 · 라우터형 루트 (OpenAI 1차 문서, 2026-09-13)
summary: 스킬이 "안 걸리거나·엉뚱하게 걸리거나·읽고도 못 쓰는" 세 실패를 막는 설계 규칙(OpenAI "Rethinking skills and prompts for GPT-6 Astra" 원문 대조 — 모델 무관하게 성…
tags: [ai-coding]
status: active
updated: 2026-09-13
related: [README.md]
---

# 스킬 설계 3원칙 — 짧은 description · 구체 트리거 · 라우터형 루트 (OpenAI 1차 문서, 2026-09-13)

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 스킬이 "안 걸리거나·엉뚱하게 걸리거나·읽고도 못 쓰는" 세 실패를 막는 설계 규칙(OpenAI "Rethinking skills and prompts for GPT-6 Astra" 원문 대조 — 모델 무관하게 성립).
- **핵심**:
  - **description은 최단**: "언제 쓰는지가 분명해지는 선에서 가능한 한 짧게". 길게 나열하면 글자 예산에서 잘려 매칭이 떨어진다([main/skills README](../../../main/skills/README.md) 신설 게이트 3과 동일 근거).
  - **트리거는 워크플로 단위로 구체화**: "데이터베이스 작업 시" ✗ → "마이그레이션을 추가·변경할 때" ○. 넓은 범주는 오발동과 미발동을 동시에 만든다.
  - **루트 문서 = 라우터(progressive disclosure)**: SKILL.md 본문은 최소로, 상세는 하위 리소스 파일로 두고 필요한 것만 읽게 한다 — 관련 없는 지침을 강제로 읽히지 않는다.
  - **완료 정의를 앞에**: "1차 구현 후 계속 갈지·어디서 멈출지"를 명시(§4 목표계약 ⑥과 동일).
  - **성능 저하의 전형 원인 = 누적**: 스킬 파일에 팁을 계속 "절로 머지"하면 루트가 비대해져 라우터 기능을 잃는다 — aibrain 데크(`write`·`present`가 "누적 앵커")가 정확히 이 위험군. 측정은 [trigger-evals.json](../../../main/skills/trigger-evals.json) + `main/tools/skill-eval/`.
- **근거**: developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra (2026-09-13 fetch, 요지 verbatim 대조) · @OpenAIDevs
- **적용**: 실행 계획 [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §B (데크 전 스킬 description 재측정·루트 라우터화)
