---
title: DeepSeek Harness (dsh) — "Everything is a Plugin" (도구, 미설치 · 공식 확인됨)
summary: DeepSeek 공식 오픈소스 에이전트 하니스 — deepseek-ai/deepseek-harness(MIT·TypeScript·2026-08-13 공개, gh api로 공식 조직 확인). 로컬 웹UI + Cord…
tags: [ai-coding, deepseek, harness]
status: active
updated: 2026-09-13
related: [README.md]
---

# DeepSeek Harness (dsh) — "Everything is a Plugin" (도구, 미설치 · 공식 확인됨)

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: DeepSeek 공식 오픈소스 에이전트 하니스 — `deepseek-ai/deepseek-harness`(MIT·TypeScript·2026-08-13 공개, gh api로 공식 조직 확인). 로컬 웹UI + **Cordis** 플러그인 아키텍처.
- **핵심**:
  - 설치 = `npx @deepseek-ai/dsh web` → http://127.0.0.1:3080 · file read·code edit·command run·task delegation · OpenAI 호환 엔드포인트로 커스텀 프로바이더.
  - 설계 논문 = cordiverse/paper "A Programming Paradigm for Spatiotemporal Composability"(1저자 Yifan Shi, 북경대+DeepSeek) — 플러그인 합성을 **temporal composability**(제거 시 부작용 완전 복원 = revertible effects)와 **spatial composability**(선언적·반응적 의존성 = reactive coeffects) 2축으로 형식화, Cordis가 effect tracking·hot module replacement 제공. 플러그인 발견 규약 = GitHub 토픽 `dsh-plugin`.
  - 미검증 잔여: "133 플러그인"(실측 packages/ 54개)·"88페이지 문서"·"Claude Code hooks 무수정 인식"(`.claude`·CLAUDE.md 존재까지만 확인).
- **근거**: @Alan_Earn·@phosphenq (2026-08-16 X likes) → gh api 1차 검증(2차 패스)
- **적용**: `미적용` — Claude Code 하네스가 SSOT. 플러그인 가역성(temporal composability) 개념은 하네스 설계 참고 가치.
