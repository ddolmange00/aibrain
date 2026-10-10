---
title: 서가 책 목록 (SHELF)
summary: 서재의 책 9권과 장 구성의 단일 정본 — 서가 UI와 생성기(build_shelf_index.py)가 읽는다.
tags: [shelf, index, books]
status: active
updated: 2026-10-10
---

# 서가 책 목록 (SHELF)

이 파일이 책·장의 정본이다. 서가 UI와 `scripts/build_shelf_index.py`가 읽는다. 손으로 고치는 것은 이 파일뿐이고, 장 README의 목차와 `llms.txt`는 생성물이다.

## 형식 계약 (파서 기준 — 바꾸지 말 것)

1. 책 = `## 제목` 한 절. 바로 아래 `- 키: 값` 줄 — `id`(영문 id) · `종류`(지식|운영|기록) · `뿌리`(쉼표 구분 경로, 읽기 범위) · `표지`(책 표지 문서) · `직속`(책 직속 문서, 쉼표 구분) · `제외`(책 소유가 아닌 하네스 로드 파일 — 쉼표 구분 경로, 고아 검사에서 뺀다) · `설명`.
2. 장 = 책 절 안의 표 `| 장 | 경로 | 문서 | 제외 | 설명 |`. `경로`는 장 README가 있는 폴더(또는 목차를 담은 .md 파일). `문서`가 비면 그 폴더 아래 `.md` 전부(하위 장·스킬 폴더·`_`/`.` 폴더 제외), 있으면 쉼표로 나열한 경로(`*` 글롭 허용)가 순서대로 문서 목록이다. `제외`는 장 폴더 기준 상대 경로 글롭.
3. 경로는 전부 `database/` 기준. 한 `.md`는 정확히 한 장에만 속한다 — `--check`가 중복 소속과 고아를 보고한다.
4. 스킬 소속 규칙: `SKILL.md`가 있는 폴더는 스킬 책에만 속한다. 그 폴더 안의 `reference/`·`references/` 등 하위 파일은 스킬 내부 자료라 장 문서로 세지 않는다. 스킬 폴더는 이동하지 않는다(하네스가 junction으로 로드).
5. 기록 책(작업원장)은 지식이 아니라 진행 기록이다. 지식 책과 합산하지 않는다.

## 지침

- id: instructions
- 종류: 운영
- 뿌리: main/instructions, guide, domains/_TEMPLATE
- 표지: books/instructions/README.md
- 설명: 모든 프로젝트에 주입되는 작업원칙과, 서재 자체의 형식·배치·운영 규칙.

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 공통 원칙 | books/instructions/principles | main/instructions/PRINCIPLES.md | | 전 프로젝트에 항상 읽히는 공통 핵심 원칙. 작업별 규칙은 스킬·에이전트 지침에 링크로. |
| 형식·배치 규약 | books/instructions/formats | main/instructions/KNOWLEDGE_FORMAT.md, main/instructions/PROJECT_LAYOUT.md, main/instructions/repo-file-organization.md, domains/_TEMPLATE/ITEM.md | | 지식 문서 형식, 프로젝트 폴더 표준, 저장소 파일 정리, 항목 양식. |
| 서재 운영 | books/instructions/operations | guide/GUIDE.md, guide/COMMANDING.md | | 카테고리·환류·자료수집 운영 규칙과 작업 지시 치트시트. |

## 스킬

- id: skills
- 종류: 운영
- 뿌리: main/skills, domains/create/web/skills, domains/create/video/skills
- 표지: books/skills/README.md
- 설명: 스킬 전부를 분류별 장에 모은 책. 스킬 이름을 누르면 SKILL.md로 간다.
- 제외: main/skills/_vendor

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 핵심 무브 | books/skills/core-moves | main/skills/investigate/SKILL.md, main/skills/brainstorming/SKILL.md, main/skills/root-cause-trace/SKILL.md, main/skills/safe-probe/SKILL.md, main/skills/writing-plans/SKILL.md | | 조사·발상·원인추적·안전 진단·구현계획 — 작업의 뼈대가 되는 스킬. |
| 산출물 정석 | books/skills/deliverables | main/skills/analyze/SKILL.md, main/skills/specify/SKILL.md, main/skills/write/SKILL.md, main/skills/present/SKILL.md | | 분석·명세·글쓰기·발표자료를 만드는 스킬. |
| 검증·사고 | books/skills/verification | main/skills/fp-check/SKILL.md, main/skills/variant-analysis/SKILL.md, main/skills/thinking-models/SKILL.md | | 검수 finding 판정, 동류 버그 사냥, 사고 프레임워크. |
| 디자인·UI | books/skills/design-ui | domains/create/web/skills/impeccable/SKILL.md, domains/create/web/skills/premium-design/SKILL.md, domains/create/web/skills/apple-design/SKILL.md, domains/create/web/skills/animation-vocabulary/SKILL.md, domains/create/web/skills/improve-animations/SKILL.md, domains/create/web/skills/review-animations/SKILL.md, domains/create/video/skills/motion-video/SKILL.md | | 웹·앱 UI와 모션 스킬, 코드 모션 영상(motion-video). 스킬 폴더는 domains/create/web/skills·domains/create/video/skills 에 있고 지식 칸(창작)에는 속하지 않는다. |
| 외부 관리 스킬 | books/skills/external | books/skills/external/moli-websearch.md, books/skills/external/moli-webfetch.md, books/skills/external/moli-cdp-server.md, books/skills/external/agent-reach.md, books/skills/external/opencli-browser.md | | ~/.claude/skills 에 직접 설치된 웹·플랫폼 조사 스킬(database 밖) — 안내 페이지. |
| 데크 운영·외부 팩 | books/skills/deck | main/skills/README.md, main/skills/_vendor/README.md, books/skills/deck/vendor-packs.md | | 스킬 데크의 배포·평가 규칙과 vendor 팩 현황. |

## MCP·플러그인

- id: mcp
- 종류: 운영
- 뿌리: books/mcp, main/installed.yaml, main/README.md
- 표지: books/mcp/README.md
- 설명: 설치된 MCP 서버·플러그인·CLI 도구와 설치 기록. 실시간 상태는 설정 파일이 정본이고 여기는 목적·설치법·검증법을 둔다.

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| MCP 서버 | books/mcp/servers | | | Claude Code·Codex에 붙은 MCP 서버(Blender, claude-in-chrome, node_repl, luxalgo). |
| 플러그인 | books/mcp/plugins | | | Claude Code 플러그인(figma, rust-analyzer-lsp)과 꺼 둔 플러그인. |
| CLI 도구 | books/mcp/cli-tools | | | opencli·moli·agent-reach·yt-dlp 등 설치된 CLI 도구와 스킬 연결. |
| 설치 기록·로컬 환경 | books/mcp/install-record | main/README.md, main/local-ai-win.md, books/mcp/install-record/installed-yaml.md | | installed.yaml 안내, 이식 방법, 로컬 AI(Windows) 운용 기록. |

## 에이전트 팀

- id: agents
- 종류: 운영
- 뿌리: books/agents, main/agents, main/teams, domains/invest/agents
- 표지: books/agents/README.md
- 설명: 팀 11개·역할 슬롯 33개와 실행 에이전트 정의 6개. 역할마다 보는 지침과 쓰는 스킬을 링크로 보인다.
- 제외: main/agents/code-reviewer.md, main/agents/researcher.md, main/agents/test-auditor.md, main/agents/AGENTS.md, domains/invest/agents/onchain-analyst.md, domains/invest/agents/quant-analyst.md, domains/invest/agents/strategy-reviewer.md, domains/invest/agents/README.md

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 에이전트 정의 | books/agents/definitions | books/agents/definitions/*.md | | 하네스가 로드하는 실행 에이전트 정의 6개의 안내 페이지(정의 파일은 이동·수정하지 않는다). |
| 팀 연결 색인 | books/agents/team-room | main/teams/README.md, main/teams/archives/README.md | | Team Room이 읽는 role-links·resource-links·교훈 파일 규약. |
| PM·전략 | books/agents/pm-strategy | books/agents/pm-strategy/*.md | | 목표·범위·단계·결정 기록. |
| 리서치 | books/agents/research | books/agents/research/*.md | | 출처 조사·근거 감사. |
| 코딩 | books/agents/coding | books/agents/coding/*.md | | 구현·테스트 설계. |
| 독립 검수 | books/agents/independent-review | books/agents/independent-review/*.md | | 아키텍처·품질·검증 감사. |
| 시장 데이터 검증 | books/agents/market-data-validation | books/agents/market-data-validation/*.md | | 시장 구조·데이터 품질·백테스트 검증. |
| UIUX 제작 | books/agents/uiux-production | books/agents/uiux-production/*.md | | 디자인 리드·레퍼런스·UI 구현. |
| 시각 검증 | books/agents/visual-validation | books/agents/visual-validation/*.md | | 시각 QA·렌더 비교·접근성. |
| 운영 지식 | books/agents/operations-knowledge | books/agents/operations-knowledge/*.md | | 운영 리드·모니터·지식 스튜어드. |
| 신뢰성 운영 | books/agents/reliability-operations | books/agents/reliability-operations/*.md | | 장애 대응·복구 훈련. |
| 콘텐츠 편집 | books/agents/content-editorial | books/agents/content-editorial/*.md | | 편집·집필·SEO. |
| 성장·수익화 | books/agents/growth-monetization | books/agents/growth-monetization/*.md | | 그로스·퍼널·마켓플레이스. |

## 교훈·교정

- id: lessons
- 종류: 운영
- 뿌리: books/lessons
- 표지: books/lessons/README.md
- 설명: 팀 작업에서 얻은 교훈과 대표님 피드백의 누적 기록(jsonl 정본)에 들어가는 입구.

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 교훈 | books/lessons/lessons | | | main/teams/lessons.v1.jsonl — 승인된 교훈 누적. |
| 피드백 | books/lessons/feedback | | | main/teams/feedback.v1.jsonl — 대표님 교정 누적. |

## 작업원장

- id: ledger
- 종류: 기록
- 뿌리: books/ledger, guide, CHANGELOG.md
- 표지: books/ledger/README.md
- 설명: 진행·도입·변경 기록. 지식 책이 아니다 — 지식 수치와 합산하지 않는다.
- 제외: guide/GUIDE.md, guide/COMMANDING.md

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 자산 원장 | books/ledger/assets | guide/LEDGER.md, guide/INDEX.md | | 외부 흡수·프로젝트 환류 자산의 양방향 원장과 Obsidian 허브. |
| 변경 기록 | books/ledger/changes | CHANGELOG.md | | 서재 변경 한 줄 기록. |
| 프로젝트 작업 원장 | books/ledger/project-tasks | | | orca/control/tasks 의 프로젝트별 작업 jsonl(database 밖) 안내. |

## AI

- id: ai
- 종류: 지식
- 뿌리: domains/ai
- 표지: domains/ai/README.md
- 설명: 에이전트·코딩·ML·모델에 관한 검증된 지식.

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| AI 에이전트 | domains/ai/agents | | | 루프·오케스트레이션·메모리·MCP·장애 관제 규율. |
| AI 코딩 | domains/ai/coding | | | Claude Code 운용·스킬 설계·컨텍스트·검증 도구. |
| 머신러닝 | domains/ai/ml | | projects | ML/DL/CV 스택, RAG 설계 원리, 평가 계약. |
| 드론 다중분광 사례 | domains/ai/ml/projects/drone-multispectral-algae | | | 정답 없는 대상의 학습·평가 사례 전문. |
| 모델 | domains/ai/models | | | 모델 선택·무료 LLM API 목록. |

## 창작

- id: create
- 종류: 지식
- 뿌리: domains/create
- 표지: domains/create/README.md
- 설명: 웹·앱·게임·영상·슬라이드·제품 기획·자동화 제작 지식.

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 웹 | domains/create/web | | | 웹 디자인·프론트엔드 UI. 스킬 폴더는 스킬 책 소속. |
| 앱 | domains/create/app | | | 앱 제작. |
| 제품 기획 | domains/create/product | | | 기능명세·PRD·MVP·성장 지표. |
| 게임 | domains/create/game | | | 게임 제작. |
| 영상 | domains/create/video | | | 영상 제작. 스킬 폴더는 스킬 책 소속. |
| 슬라이드 | domains/create/slides | | | 발표자료 제작. |
| 자동화 | domains/create/automation | | | 자동화 제작. |

## 투자

- id: invest
- 종류: 지식
- 뿌리: domains/invest
- 표지: domains/invest/README.md
- 직속: domains/invest/COMMON.md
- 설명: 주식·코인·아틀라스(두 봇 공통 구조) 투자 지식. 에이전트 템플릿은 에이전트 팀 책에 속한다.

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 주식 | domains/invest/stocks | | auto-trading/** | 주식·트레이딩 지식, 리서치, 아이디어. |
| 주식 자동매매 지도 | domains/invest/stocks/auto-trading/00_INDEX.md | | | 실가동 자동매매 시스템 구현 지도 00~09. |
| 코인 | domains/invest/crypto | | | 크립토 트레이딩 지식·온체인·미시구조 조사. |
| 아틀라스 | domains/invest/atlas | | | 두 봇 공통 11층 구조와 데스크 데이터 구현 계획. |
