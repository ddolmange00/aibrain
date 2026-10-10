# investigate — 서브에이전트·장비·호출 계약 (§3·§4·§6)

> [`../SKILL.md`](../SKILL.md) 의 참조 파일. 루트는 판정·절차 골격·포인터만.

## 3. 서브에이전트 — 누구를 부르고, 어떻게 움직이나
- **구성**: lead가 범용 read-only 조사원(general-purpose)을 web/source/social처럼 채널별로 구성하고 fact-critic 결과를 통합한다. 팀 산출은 내부용, 최종물만 노출. 내부 코드 조사는 이 스킬 밖(Explore·`researcher`).
- **조사원 규율**(공통 = [../../../agents/AGENTS.md](../../../agents/AGENTS.md) §1): 웹 검색 = `moli-websearch`, 본문 = `moli-webfetch`, 플랫폼 채널 = agent-reach. 추측 금지·"없음" 주장 전 전수 검색·모든 주장에 출처·미확인은 `unverified`. 결과는 **후보** — lead가 1차 출처 대조 후 채택.
- **병렬 규칙**: 3~5 제한, 렌즈 orthogonal(중복 조사 금지), 범위 구체 지정("이거 조사해봐" 금지) — AGENTS §3.

## 4. 장비 — 이 무브가 쓰는 것 전부 (설치·경로 SSOT = [../../../installed.yaml](../../../installed.yaml))

| 분류 | 무엇 | 비고 |
|---|---|---|
| **명령어** | `/investigate`(이 정석) | 자연어 "조사해줘/찾아줘"로도 발동 |
| **스킬** | `moli-websearch`(웹 검색) · `moli-webfetch`(본문·크롤·캡처) · `agent-reach`(X·레딧·유튜브 등 플랫폼 채널 조회 전용) | 웹 검색·가져오기는 moli로 고정 |
| **MCP** | `claude-in-chrome`(브라우저 자동화 — 로그인 필요 페이지 폴백) · Google Drive(대표님 문서 접근) | installed.yaml `mcp:` 절 |
| **CLI** | `moli` · `agent-reach` · `yt-dlp` · `gh search` · `opencli`(트위터 폴백, 승인) | read-only 전용 |

> 원칙: **호출 계약은 인라인, 도구 본문은 참조** — 아래 표의 "언제+호출+폴백 순서"가 실행에 필요한 전부고, 도구 전문은 각 스킬 SKILL.md를 본다(복사 금지 — 드리프트 방지).
```
⓪ 내 뇌 먼저 → ① moli-websearch → ② moli-webfetch → ③ blocked면 로그인 세션 브라우저 · X/레딧/유튜브/RSS = agent-reach 채널
```
| 단계 | 도구 | 호출 | 언제 |
|---|---|---|---|
| ⓪ 내 뇌 먼저 | **aibrain 지식**(rg) | `rg -i "<핵심어>" ~/database/domains ~/database/guide/LEDGER.md -l` → `llms.txt`로 장을 찾아 항목 문서 정독 | **외부 검색 전 항상**(§2 스텝1.5). 있으면 1차 근거·외부는 빈 곳만 |
| ① 후보 발굴 | **moli-websearch** | `moli-websearch` 스킬 절차(여러 엔진 병렬 배치·이미지 역검색) | 웹 검색 전부 |
| ② 본문 정독 | **moli-webfetch** | `moli-webfetch` 스킬 절차(`moli fetch` — JS 렌더·링크 추적·제한 크롤·스크린샷/PDF) | 후보 URL 본문 읽기·문서 사이트 크롤 |
| ③ blocked 폴백 | **브라우저** | in-app Browser 또는 승인된 Chrome 세션 | ②가 402/403/WAF/빈 SPA로 막히고 공개 API도 실패했을 때. 로그인/쿠키 사용은 task-gated |
| 소셜/영상/RSS | **agent-reach** | `agent-reach <channel> …` | 아래 채널표 — X·레딧·유튜브 등 플랫폼 전용 |

**agent-reach 채널** (**2026-07-17 재실측** — aibrain cwd 기준. ⚠️ 채널 상태는 **cwd·프로젝트별 설정에 따라 달라진다** → 표를 믿지 말고 스텝0에서 `agent-reach doctor --json`을 실제로 칠 것. 웹 검색·본문은 agent-reach가 아니라 moli): github·v2ex·rss·**xiaoyuzhou**(ok) · twitter(ok, `twitter-cli` — `feed`/`search`/`user-posts`/`article`/`likes ddolmange00` 자기것만, ⛔ post/like/follow/retweet/bookmark/delete 금지) · **youtube(ok, yt-dlp — 검색·자막·댓글, §4-A)** · bilibili(ok, 검색만 — 전체기능 `pipx install bilibili-cli`) · reddit·xiaohongshu(warn — OpenCLI Chrome 확장 미설치, 검색만은 대체채널로) · xueqiu(warn — 로그인 쿠키 필요) · linkedin(off — 미설정).
> **장비표는 스냅샷일 뿐 권위가 아니다** — 한 프로젝트에서 잰 채널 상태를 전역 사실로 쓰지 않는다(스텝0 실측이 권위).
> twitter-cli search 404(ClientTransaction 깨짐) 시 **opencli + Chrome 확장**(installed.yaml)으로 브라우저 세션 재사용 폴백. ⚠️ 확장 권한 광범위 — 사용 후 회수 고려.

**RSS 고정 피드** (2026-09-13 신설 — `agent-reach`에 **`rss` 서브커맨드는 없다**(실측: `agent-reach --help` = setup/install/configure/doctor/uninstall/skill/format/transcribe/check-update/watch/version만 존재. doctor의 `rss=ok`는 채널 등록부가 아니라 스킬 내 feedparser 레시피를 가리킴) → 채널 등록 대신 **고정 피드 목록 파일**로 보관): [references/feeds.opml](feeds.opml) — awesome-rss-feeds(plenaryapp) recommended 큐레이션 9개 카테고리 209건에서 AI·에이전트·엔지니어링·퀀트/금융 축으로 선별하고 **71건 전부 HTTP 200 실확인**(2026-09-13). 호출 1줄: `uvx --with feedparser python -c "import xml.etree.ElementTree as ET,feedparser;[print(u,len(feedparser.parse(u).entries)) for u in [o.get('xmlUrl') for o in ET.parse('main/skills/investigate/references/feeds.opml').iter('outline') if o.get('xmlUrl')]]"`. ⚠️ 원본 큐레이션에 **AI·LLM 전용 카테고리가 없다** — AI 동향은 일반 기술 소스(HN·Ars·TechCrunch·VentureBeat) 경유이며, AI 1차 소스(논문·랩 블로그)는 `moli-websearch`로 보완한다.

**진단**: `agent-reach doctor --json`(채널 헬스) · `moli --version`(moli 설치 확인).

## 6. 벤더 스킬 라우팅
- 지식관리·집필 연계: 로컬 knowledge-storm(설치됨)
- 과학적 사고: `thinking-models` 스킬 references(scientific-method·map-territory·steel-manning·socratic·thought-experiment)
