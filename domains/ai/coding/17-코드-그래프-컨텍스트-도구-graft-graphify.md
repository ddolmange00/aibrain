---
title: 코드 그래프 컨텍스트 도구 — Graft · graphify (도구, 미설치)
summary: 에이전트가 매 태스크마다 리포를 재탐독하는 "매번 첫 출근" 문제를 코드 그래프 사전 구축으로 줄이는 도구 2종.
tags: [ai-coding]
status: active
updated: 2026-09-13
related: [README.md]
---

# 코드 그래프 컨텍스트 도구 — Graft · graphify (도구, 미설치)

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 에이전트가 매 태스크마다 리포를 재탐독하는 "매번 첫 출근" 문제를 코드 그래프 사전 구축으로 줄이는 도구 2종.
- **핵심**:
  - **Graft**(`NanoNets/Graft` — MIT·npm `@nanonets/graft`·Node≥20·텔레메트리 없음): 리포 분석 → 구성요소별 요약·의존성·관계 Markdown 카드 생성. `npx @nanonets/graft init`로 Claude Code에 skill+MCP+hooks+상태바 연결(Cursor·Codex·Gemini 지원). 자체 벤치(툴 호출 −46%·토큰 −42% 등)는 독립검증 없음.
  - **graphify**(`Graphify-Labs/graphify` — Apache-2.0·Python): 코드+문서+SQL 스키마+PDF를 질의 가능한 지식 그래프로(`/graphify` 스킬). **로컬 결정적 AST 파싱·벡터스토어 없음·전 엣지 설명** — 코드유출 금지 지침 부합 방향.
  - 병용 발상(@NicoGarcia_IA): 아키텍처를 **사람용 인터랙티브 HTML + 에이전트용 JSON({nodes,edges,flows})** 로 이원 산출하는 프롬프트 — 문서화 산출물 설계 참고.
  - **"코드 지도 먼저 그리고 고치게 하기" 레시피**(@so_ainsight, 2026-08-05 — Codex 사례): 수정 전에 프로젝트 견취도 HTML 1장을 만들게 한다 — 부품 클릭 시 호출원·관련 테스트·근거 코드 표시 · **주역 부품 20개·추적 흐름 3~5본 상한**(첫 화면에 경계와 주 흐름) · 지도 생성 후 바뀐 부품엔 **stale 표시**. 요지 = "어디를 건드리면 뭐가 깨지나"를 먼저 말하게 하는 장치 — PRINCIPLES 원칙 4(수정 전 구조 분석)의 산출물 형식. 다이어그램 산출 스킬 실물 = `tt-a1i/archify`(MIT, 59k★ — 아키텍처·플로우·시퀀스 검증가능 다이어그램)·`cathrynlavery/diagram-design`(MIT, 38k★ — 에디토리얼 38종). 전역 `artifact-diagramming`이 이미 같은 역할 → 설치 대신 20/3~5/stale 규칙만 차용.
- **핵심 판정**: 도입은 내장 검색(Grep/Glob/Explore) 부족 확인 후 1개만 vetting(기존 "코드 의미 그래프 로스터" 항목 게이트 동일).
- **근거**: @_guillecasaus(Graft)·@NicoGarcia_IA (2026-08-16 X likes) → gh api 검증(2차 패스) · @so_ainsight·@yozm_it·@charliejhills(2026-09-13 배치, archify·diagram-design gh api 확인)
- **적용**: `미적용` — 갭 확인 시 후보.
