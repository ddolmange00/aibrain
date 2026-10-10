---
title: Fable/Opus 정밀 운용 — effort·리터럴 지시·reasoning-echo 위험
summary: "최상위 Claude(현행 = Claude 5 세대: Fable 5·Opus 5·Sonnet 5)는 effort·리터럴 지시에 민감하고, 추론 재현을 요구하면 조용히 강등된다."
tags: [ai-coding, fable, opus]
status: active
updated: 2026-09-13
related: [README.md]
---

# Fable/Opus 정밀 운용 — effort·리터럴 지시·reasoning-echo 위험

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 최상위 Claude(현행 = Claude 5 세대: Fable 5·Opus 5·Sonnet 5)는 effort·리터럴 지시에 민감하고, 추론 재현을 요구하면 조용히 강등된다.
- **핵심**: effort는 모델별 — **Fable5=high 기본**(xhigh는 최고난도) · 구세대 측정치(Opus4.7/4.8=코딩 xhigh)는 Opus 5 재측정 전 `미검증` 참고값 · max는 구조화출력서 overthinking · shallow는 effort↑(프롬프트 우회 아님) · 결과+성공기준 명시가 정밀(리터럴 지시이행) · "추론을 텍스트로 재현" 요구 = reasoning_extraction 거부 → **silent fallback**(구 Opus4.8 실측 — 구조화 thinking 읽되 재현 요구 금지).
- **근거**: Anthropic prompting-claude-fable-5 · effort docs (1차출처 verbatim 검증 2026-07-03) · 커뮤니티 교차합의(2026-07-07 좋아요 수집 6건 — @EXM7777·@VaibhavSisinty·@0x_kaize·@masaki_aihack·@aniketapanjwani·@kemu_aii): "상위모델 판단을 파일·스킬·지침으로 추출해 하위모델에 탑재"가 Fable 종료 대응의 지배적 전략 — 본 aibrain 모델중립화(§7-0-b)와 동일 방향
- **적용**: 지식 참고 — 모델 정책은 서브에이전트 Opus 5.5 고정.
