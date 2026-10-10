---
title: CLAUDE.md 4-rule baseline (컨텍스트가 실수의 90%)
summary: Karpathy — "Claude 실수의 90%는 약한 모델이 아니라 빠진 컨텍스트에서 온다."
tags: [ai-coding, claude.md, rule]
status: active
updated: 2026-09-13
related: [README.md]
---

# CLAUDE.md 4-rule baseline (컨텍스트가 실수의 90%)

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: Karpathy — "Claude 실수의 90%는 약한 모델이 아니라 빠진 컨텍스트에서 온다."
- **핵심**:
  - CLAUDE.md 없으면 실수율 ~41% · 4-rule baseline ~11% · 잘 짜면 ~3%(커뮤니티 인용 — 1차 측정치 재현은 미확인, 방향은 확정).
  - **2026-07-26 업그레이드**: "65줄 behavioral rules" 재유행(@dunik_7·@Av1dlive·@KyleKim84) — 요지 = 가정 명시·최소 코드·인접 리팩터 금지·성공 정의 후 루프. aibrain PRINCIPLES/CLAUDE 상속이 이미 커버.
  - **rules 분할**: `.claude/rules/*.md`로 CLAUDE.md를 상황별 자동 로드(@LearnerBR) — 전역 skill 잔뜩보다 프로젝트 rules가 컨텍스트 효율.
  - 세팅이 결과의 8할. star 수 마케팅은 무시.
  - **2026-09-13 업그레이드 — 지침은 "더 쓰기"가 아니라 "덜어내기"로 좋아진다**: ①@Raytar — CLAUDE.md 400줄→60줄로 줄이자 결과가 나아짐(Anthropic 엔지니어 2인 강연 인용 — 강연 제목·"시스템 프롬프트 80% 삭제" 수치는 `미확인`) ②**OpenAI 1차 문서**(developers.openai.com "Rethinking skills and prompts for GPT-6 Astra", 2026-09-13 fetch 대조): 지시마다 *"아직 필요한가"* 재검토 · 모델이 **자율 수행하는 행동(테스트 실행 등)에 대한 지시는 삭제**(컨텍스트 낭비) · "매 편집 전 문서 전부 읽어라" 같은 **일괄 요구 → 상황별 포인터**("서비스 경계는 X.md, 스키마 변경은 database.md") · 하위 모델용 과잉 제약어를 상위 모델에 그대로 두면 **과제약**(탐색 조기 중단) · "완료가 무엇인지·1차 구현 후 계속할지"를 앞에 정의. 위 "컨텍스트 rot" 항목과 같은 축 — **aibrain 자기적용 대상**: 전역 주입 PRINCIPLES.md(실측 52KB ≈ 세션마다 고정 소비)는 이 규칙에 정면으로 걸린다 → 실행 계획 = [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §A.
- **근거**: @sairahul1 · @mikenevermiss · @dunik_7 · @Av1dlive · @LearnerBR · @Krongggggg(Claude Code 공식 37분 운용 영상 추천, 2026-07-26) · @Raytar · @OpenAIDevs(2026-09-13 배치, 1차 문서 fetch)
- **적용**: 전 프로젝트 CLAUDE.md 상속 구조(PRINCIPLES @import) · 대형 프로젝트는 `.claude/rules/` 분할 검토
