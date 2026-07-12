---
name: write
description: "블로그 글/보고서/기획서/회고 등 산문 산출물 작성의 정석 — 구조(아웃라인) 먼저, 근거는 1차 출처 실물, 후킹, 포맷별 분기. '글 써줘/보고서로 정리해줘/기획서 만들어줘/회고 작성해줘' 류 요청이면 이 스킬(도메인이 내용 재료를 공급). 커밋 메시지·주석 같은 한 줄 마이크로카피엔 불필요. (aibrain — 글 완성도 팁의 누적 앵커: 새 팁은 이 파일에 절로 머지)"
---

# 글쓰기의 정석 (write) — 이 한 파일이 전부 (누적 앵커)

> 주제 무관 기계 — 도메인이 내용을 공급한다. 예: `stocks × analyze × write/blog`(주식분석 블로그) · `research × write/report`(리서치 보고서).
> **누적 규칙**: "기획서는 이렇게 쓰면 좋대" 같은 완성도 팁이 생기면 **새 파일 만들지 말고 이 파일의 해당 포맷 절에 머지**(중복이면 기존 절 업그레이드, 출처 접붙이기).

## 1. 공통 원칙 (전 포맷)
- **구조 먼저** — 아웃라인(주장→근거→반론 처리) 잡고 산문. 발산은 `/brainstorming`.
- **근거 실물** — 수치·인용은 1차 출처 확인 후만(원칙 A). 팩트체크는 `/investigate`.
- **후킹** — 첫 문단이 독자의 질문에 답하거나 질문을 만든다.

## 2. 포맷별 (팁이 쌓이는 곳 — 절 단위 누적)
### blog
- 톤·후킹·SEO·플랫폼 관례. (팁 누적 대기)
### report (보고서)
- 구조·근거·표/차트·요약 먼저(피라미드). (팁 누적 대기)
### proposal (기획서)
- (팁 누적 대기 — 예: 교수님 피드백 등 도착 시 이 절에 머지)

## 3. 서브에이전트 — 누구를 부르고, 그 에이전트는 어떻게 움직이나
- **소환**: `writer`(원형=writer, +Write·Edit) 초안 → `blog-reviewer`(VERIFY 계열 -reviewer, read-only 팩트체크) → lead 승인. 임시 spawn은 프롬프트에 `main/agents/AGENTS.md §1 규율 + §2 역할을 따른다` 임베드.
- **지침**(규율 SSOT = [../../agents/AGENTS.md](../../agents/AGENTS.md)): 검증된 실파일·실자료에서만 초안. 발산 시 겹치지 않는 렌즈(역발상·유추·제1원리·사용자공감)로 편성, lead가 충돌·교배 후 최종물만 노출. **발행(외부 업로드)은 lead 승인 후만**(AGENTS §4 안전 경계).

## 4. 장비 (4분류)
| 분류 | 무엇 | 비고 |
|---|---|---|
| **명령어** | (전용 없음 — 자연어 "써줘/정리해줘/보고서로") | 팩트체크는 `/investigate` 연계 |
| **스킬** | `mattpocock-skills`(edit-article·writing-beats·writing-fragments·writing-shape·to-prd·teach) · `agent-skills`(documentation-and-adrs) · 논지 강화 `cc-thinking`(steel-manning·socratic·map-territory) | 필요분만 `_vendor`에서 복사 |
| **MCP** | Notion(발행·노트 — **업로드는 승인 후**) · Google Drive(원고·자료 접근) | installed.yaml `mcp:` 절 |
| **CLI** | (전용 없음) | |
