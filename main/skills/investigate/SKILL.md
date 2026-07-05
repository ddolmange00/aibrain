---
name: investigate
description: 다출처 조사·자료수집·검증. 웹/소셜/논문/코드를 fan-out 검색 → 정독 → 적대적 교차검증 → 인용 종합. 리서치·팩트체크·경쟁조사·자료조사가 필요할 때. (aibrain — research 크래프트, web-research-stack + deep-research 통합)
---

# 자료조사의 정석 (investigate) — 이 한 파일이 전부

> 이 무브의 절차·에이전트·지침·도구·CLI가 전부 이 파일에 있다. 다른 컴퓨터로 옮길 때 이 파일(+`main/agents/`·`main/installed.yaml`)만 있으면 재현된다.
> 구 README·ROUTING·playbooks/web-research-stack·resources/from-likes 통합(2026-07-04). CRYPTO_PROJECT 실전 검증(2026-06-16~27).

## 1. 언제 — 두 모드
조사는 **어디를 파느냐**로 두 모드다(같은 무브, 절차 공유):
- **① 외부 모드**(기본) — "X가 뭐지/최신 상태/근거 자료" · 경쟁·도구 조사 · 팩트체크. 웹·소셜·논문·repo를 fan-out. 예: `invest/crypto × investigate`(코인 자료수집), `ai/models × investigate`(무료 API 조사).
- **② 코드베이스 모드** — "이 프로젝트가 어떻게 돌아가나 / 이 동작이 이미 있나 / 이 심볼 어디서 쓰나". 낯선/대형 repo 진입·리팩터 전 구조 파악(PRINCIPLES 원칙4 "수정 전 전체 구조 분석"의 실행 무브). 도구 = 로컬 코드검색(Read/Grep/Glob·Explore 에이전트) + **serena**(설치·검증완료, 심볼·크로스파일 참조 — installed.yaml). 외부 웹이 아니라 **자기 코드**가 대상. 결과는 sources 파이프 아님(그 프로젝트 이해로 소비).

## 2. 절차 (fan-out → 정독 → 검증 → 종합)
0. **도구 가용성 먼저 확인**(자가발전 2026-07-05 — 리서치가 미등록 도구에 막힌 사고 방지): 외부 모드면 `agent-reach doctor --json`(채널 ok/off)·`mcporter list`(exa 등 MCP 등록됐나). **없는 도구는 없다고 인정하고 대체 채널로 진행**(WebSearch/WebFetch 폴백) — 미등록 도구를 있다고 가정해 시간 낭비 금지. 코드베이스 모드면 serena 배선 여부(`serena --version`) 확인.
1. **질문 구체화** — 모호하면 범위·판정기준 먼저. 넓으면 하위 질문으로 분해.
2. **다모달 스윕**(병렬, 채널별 조사원): [외부] 웹 시맨틱(exa `web_search_exa`) · 코드/repo(`gh search`) · 논문 · 소셜/영상(agent-reach: twitter·youtube·reddit·rss) · blocked URL 폴백(insane-search). [코드베이스] Grep/Glob 심볼검색 + serena `find_symbol`·`find_referencing_symbols`(크로스파일). 한 각도 0건 ≠ 부재(원칙 E).
3. **정독** — 후보를 실제로 fetch·정독(exa `web_fetch_exa`/Jina) 또는 실제 코드 Read. 요약이 아니라 1차 출처.
4. **적대적 교차검증** — 주장마다 반증 시도(다출처 합의 확인, 단일출처 단정 금지). `/deep-research` 빌트인 하니스 활용. ⚠️ **수치는 1차 페이지에서 재확인**(aggregator·환경 API의 star/다운로드 등 절대값은 이상치 가능 — 상대 순위만 load-bearing; 2026-07-05 gh star 이상치 사고).
5. **인용 종합** — 결론 + 각 주장에 **출처 링크·근거**. 미확인은 `unverified` 표기(AGENTS §1).

## 3. 서브에이전트 — 누구를 부르고, 그 에이전트는 어떻게 움직이나
- **소환**: `researcher` 에이전트(전역 배포, 원형=analyst·read-only). 채널별 병렬 조사원(web/source/social-analyst) + fact-critic → lead 통합. 팀 산출은 내부용, 최종물만 노출.
- **에이전트 지침**(SSOT = [../../agents/researcher.md](../../agents/researcher.md), 규율 = [../../agents/AGENTS.md](../../agents/AGENTS.md) §1·§2): 코드 조사=Read/Grep/Glob, 외부 조사=WebSearch/WebFetch + **Bash는 read-only 리서치 CLI 전용**(코드 편집 금지). 추측 금지·"없음" 주장 전 전수 검색·모든 주장에 `file:line`/출처·미확인은 `unverified`. 결과는 **후보** — lead가 실코드/공식문서 대조 후 채택.
- **병렬 규칙**: 3~5 제한, 렌즈 orthogonal(중복 조사 금지), 범위 구체 지정("이거 조사해봐" 금지) — AGENTS §3.

## 4. 장비 — 이 무브가 쓰는 것 전부 (4분류 · 설치·경로 SSOT = [../../installed.yaml](../../installed.yaml))

| 분류 | 무엇 | 비고 |
|---|---|---|
| **명령어** | `/investigate`(이 정석) · `/deep-research`(내장, 종합 하니스) | 자연어 "조사해줘/찾아줘"로도 발동 |
| **스킬** | `agent-reach`(채널 라우터) · `insane-search`(Codex, blocked 폴백) | 내부 사용 — 대표님이 직접 부를 필요 없음 |
| **MCP** | `exa`(mcporter 경유, 시맨틱 검색+fetch) · `claude-in-chrome`(브라우저 자동화 — 로그인 필요 페이지 폴백) · Google Drive(대표님 문서 접근) | installed.yaml `mcp:` 절 |
| **CLI** | [외부] `agent-reach` · `mcporter` · `yt-dlp` · `gh search` · `opencli`(트위터 폴백, 승인) · [코드베이스] `serena`(심볼·크로스파일 참조, 설치·검증완료) + Read/Grep/Glob | read-only 전용 |

> 원칙: **호출 계약은 인라인, 도구 본문은 참조** — 아래 표의 "언제+호출 1줄+폴백 순서"가 실행에 필요한 전부고, 도구 전문은 복사하지 않는다(드리프트·컨텍스트 rot 방지).
```
① Exa 시맨틱 검색 → ② 전문 fetch → ③ blocked 폴백 → ④ 다출처 종합 + 소셜/영상/코드 = agent-reach 채널
```
| 단계 | 도구 | 호출 | 언제 |
|---|---|---|---|
| ① 후보 발굴 | **Exa**(mcporter) | `mcporter call 'exa.web_search_exa(query: "이상적 페이지를 묘사", numResults: 8)'` | 키워드 아닌 "이런 페이지를 원한다" 시맨틱 검색 |
| ② 전문 추출 | **Exa fetch** / **Jina** | `exa.web_fetch_exa(urls:[…])` 또는 `curl -s https://r.jina.ai/<URL>` | 후보 URL 본문 읽기 |
| ③ blocked 폴백 | **insane-search** | (Codex skill) | ②가 402/403/WAF/빈 SPA로 막힐 때 |
| ④ 종합 | **deep-research** | `/deep-research` (Claude 내장 skill) | 다출처 fan-out + 적대 교차검증 + 인용 리포트 |
| 소셜/영상/코드/RSS | **agent-reach** | `agent-reach <channel> …` | 아래 채널표 |

**agent-reach 채널** (2026-06-27 `agent-reach doctor --json` 라이브): exa_search·web(ok) · twitter(ok — `feed`/`search`/`user-posts`/`article`/`likes ddolmange00` 자기것만, ⛔ post/like/follow/retweet/bookmark/delete 금지) · github(ok, `gh search`) · youtube(ok, `yt-dlp --write-subs` 자막) · reddit·bilibili·xiaohongshu·v2ex·rss(ok) · linkedin·xiaoyuzhou(off) · xueqiu(warn).
> twitter-cli search 404(ClientTransaction 깨짐) 시 **opencli + Chrome 확장**(installed.yaml)으로 브라우저 세션 재사용 폴백. ⚠️ 확장 권한 광범위 — 사용 후 회수 고려.

**진단**: `agent-reach doctor --json`(채널 헬스) · `mcporter list`(MCP 헬스) · Exa 괄호문법 깨지면 `mcporter call exa.web_search_exa --query "..." --numResults 8`.

## 5. 가드
- read-only 기본. 쓰기/로그인/쿠키 채널은 task-specific + 대표님 승인.
- Exa = 공유 호스티드(rate limit 가정) — 남용 금지.
- 외부 LLM에 repo 코드 전송 금지(검수는 로컬 `<indep-model>`). 리서치 결과는 가설 → 실코드/공식문서 대조.

## 6. 벤더 스킬 라우팅 (필요할 때만 `_vendor/`에서 복사)
- 지식관리·집필 연계: `mattpocock-skills`(obsidian-vault·ubiquitous-language) · 로컬 knowledge-storm(설치됨)
- 과학적 사고: `cc-thinking-skills`(scientific-method·map-territory·steel-manning·socratic·thought-experiment)

## 7. 조사 결과의 축적 (sources 파이프)
조사 결과 → [sources/inbox](../../../sources/README.md) 덤프 → 선별은 그 파일 안에서 지우며 → **지식형은 `domains/<주제>/README ⭐핵심`에 머지 졸업**(중복이면 기존 항목 업그레이드), **실행형은 `sources/final/<주제>.md`** 구현 계획으로 종결. 규약 = [guide/GUIDE.md §4](../../../guide/GUIDE.md).

## 8. 새 컴퓨터/프로젝트 채택
설치 경로(`~/.local/bin/agent-reach`·`~/.codex/skills/*`·`/opt/homebrew/bin/mcporter`)는 머신 전역. 프로젝트별 필요한 것 = `<project>/config/mcporter.json`(Exa MCP) 배선뿐. 채택 시 [LEDGER](../../../guide/LEDGER.md) §1 `adopted_by`에 프로젝트명 추가.

## 부록 — 큐레이트 참고자료 (구 from-likes A~B급, 2026-06-26·07-02 배치)
- **A(즉시 사용)**: STORM(주제→인용 장문, installed) · Horizon(HN/Twitter/Reddit/GitHub 정보레이더) · Firecrawl(URL→클린 데이터, 등록) · agent-reach·yt-dlp(기설치) · Obsidian 노트라이브러리→AI agent(@laobaishare)
- **B(가이드·방법론)**: Claude Code 학술 리서치팀 13에이전트(@oliviscusAI) · 40+ 논문→문헌리뷰·지식그래프(@ChrisSlacker) · Claude Code+Obsidian 세컨드브레인(@nobel_824·@mmmmmmmdev) · Eraser AI 다이어그램 · Grok Build X 수집(@fujibee) · 웹페이지 캡처→md(@gmpnavi) · "구글이 안 알려주는 50 사이트"(@allen_explains)
