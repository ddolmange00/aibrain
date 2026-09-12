# investigate — 서브에이전트·장비·호출 계약 (§3·§4·§6·부록)

> [`../SKILL.md`](../SKILL.md) 의 참조 파일 — 2026-09-13 루트 라우터화로 **원문 그대로 이동**(내용 삭제 0). 새 팁은 이 파일의 해당 절에 머지(중복이면 기존 절 업그레이드·출처 접붙이기). 루트는 판정·절차 골격·포인터만.

## 3. 서브에이전트 — 누구를 부르고, 그 에이전트는 어떻게 움직이나
- **소환**: 코드베이스 모드는 `researcher` 에이전트(전역 배포, 내부 DISCOVER 전용·read-only). 외부 모드는 `researcher`를 쓰지 않고 lead가 범용 read-only 조사원을 web/source/social처럼 채널별로 구성하고 fact-critic 결과를 통합한다. 팀 산출은 내부용, 최종물만 노출.
- **에이전트 지침**(코드베이스 SSOT = [../../../agents/researcher.md](../../../agents/researcher.md), 공통 규율 = [../../../agents/AGENTS.md](../../../agents/AGENTS.md) §1·§2): 코드 조사=Read/Grep/Glob, 외부 조사원=WebSearch/WebFetch와 read-only 리서치 CLI. 추측 금지·"없음" 주장 전 전수 검색·모든 주장에 `file:line`/출처·미확인은 `unverified`. 결과는 **후보** — lead가 실코드/공식문서 대조 후 채택.
- **병렬 규칙**: 3~5 제한, 렌즈 orthogonal(중복 조사 금지), 범위 구체 지정("이거 조사해봐" 금지) — AGENTS §3.

## 4. 장비 — 이 무브가 쓰는 것 전부 (4분류 · 설치·경로 SSOT = [../../../installed.yaml](../../../installed.yaml))

| 분류 | 무엇 | 비고 |
|---|---|---|
| **명령어** | `/investigate`(이 정석) · `/deep-research`(내장, 종합 하니스) | 자연어 "조사해줘/찾아줘"로도 발동 |
| **스킬** | `agent-reach`(채널 라우터) | 내부 사용 — 대표님이 직접 부를 필요 없음 |
| **MCP** | `exa`(mcporter 경유, 시맨틱 검색+fetch) · `claude-in-chrome`(브라우저 자동화 — 로그인 필요 페이지 폴백) · Google Drive(대표님 문서 접근) | installed.yaml `mcp:` 절 |
| **CLI** | [외부] `agent-reach` · `mcporter` · `yt-dlp` · `gh search` · `opencli`(트위터 폴백, 승인) · [코드베이스] `serena`(심볼·크로스파일 참조, 설치·검증완료) + Read/Grep/Glob | read-only 전용 |

> 원칙: **호출 계약은 인라인, 도구 본문은 참조** — 아래 표의 "언제+호출 1줄+폴백 순서"가 실행에 필요한 전부고, 도구 전문은 복사하지 않는다(드리프트·컨텍스트 rot 방지).
```
① Exa 시맨틱 검색 → ② wigolo 전문 fetch/cache → ③ blocked면 로그인 세션 브라우저 → ④ 다출처 종합 + 소셜/영상/코드 = agent-reach 채널
```
| 단계 | 도구 | 호출 | 언제 |
|---|---|---|---|
| ⓪ 내 뇌 먼저 | **aibrain 지식**(rg) | `rg -i "<핵심어>" ~/aibrain/domains ~/aibrain/guide/LEDGER.md -l` → 도메인 `README.md` ⭐핵심 정독 | **외부 검색 전 항상**(§2 스텝1.5) — 이미 큐레이트된 A~B급 지식. 있으면 1차 근거·외부는 빈 곳만 |
| ⓪ 웹캐시 먼저 | **wigolo** `cache` | `mcp__wigolo__cache(query:"…")` | **검색 전 항상** — 이미 받아둔 것 즉시·무료(네트워크 0) |
| ① 후보 발굴(**기본**) | **Exa** (전역 배선 2026-07-17·무키·무료) | `mcporter call 'exa.web_search_exa(query: "이상적 페이지를 묘사", numResults: 8)'` | **검색 1순위 — head-to-head 실측 승자**. **키워드 아닌 "이런 페이지를 원한다" 서술로 던질 것**(벤더 공식 팁). 본문 발췌(Highlights)까지 반환 → 후보발굴+정독 1스텝 단축 |
| ① 후보 발굴(폴백) | **wigolo** `search` | `mcp__wigolo__search(query:["키워드 3~5변형"], include_domains:["공식사이트"])` | **exa가 rate limit/장애일 때만**. ⚠️ **자연어 질문 금지 — 키워드만**(실측: "why…" 질문에 영어사전·가요 반환 = 0/8). 캐시 히트 노릴 때도 유효 |
| ② 전문 추출 | **wigolo** `fetch` → Exa fetch / Jina | `mcp__wigolo__fetch(url:…, render_js:true)` · 폴백 `exa.web_fetch_exa(urls:[…])` / `curl -s https://r.jina.ai/<URL>` | 본문 읽기. wigolo=로컬·JS렌더·인증세션·캐시적재 |
| ③ blocked 폴백 | **브라우저** | in-app Browser 또는 승인된 Chrome 세션 | ②가 402/403/WAF/빈 SPA로 막히고 공개 API·캐시도 실패했을 때. 로그인/쿠키 사용은 task-gated |
| ④ 종합 | **deep-research** | `/deep-research` (Claude 내장 skill) | 다출처 fan-out + 적대 교차검증 + 인용 리포트 |
| 소셜/영상/코드/RSS | **agent-reach** | `agent-reach <channel> …` | 아래 채널표 — **wigolo 불가 영역**(트위터·유튜브·레딧) |
| 사이트통째·구조화·유사·변경 | **wigolo** `crawl`·`extract`·`find_similar`·`diff`/`watch` | `mcp__wigolo__crawl(url:…, strategy:"sitemap")` · `extract(mode:"tables")` · `find_similar(url:…)` · `watch(url:…)` | 문서 전체 인덱싱 / 표·JSON-LD 추출 / 관련문서 / 페이지 변경감지 (기존 스택 미보유 = 신규 능력) |

**wigolo 호출 규칙** (2026-07-17 엔진 흡수 — 벤더 스킬 710줄·전역주입 58줄에서 실효 노하우만 증류, 나머지 폐기): ①**캐시 먼저**(`cache` 히트=즉시·무료) ②**질문 아닌 키워드 배열 3~5개**(재현율) ③**라이브러리·프레임워크는 `include_domains` 필수**(공식사이트 스코프 — 없으면 블로그 노이즈) ④**에러메시지·인용구는 `exact_match:true`** ⑤**뉴스·시세는 `force_refresh:true` + `time_range`(day/week/month/year)** ⑥`search_depth`=ultra-fast(캐시만)/fast/balanced(기본)/deep ⑦`category`=news·code·docs·papers ⑧`find_similar`는 crawl로 캐시 데운 뒤라야 정확(`cold_start` 뜨면 근거 약함). ⚠️ 벤더 광고 **"zero cloud round-trips"는 거짓**(실측 2026-07-17: 쿼리는 bing·duckduckgo로 나감 — 로컬인 건 집계·리랭킹·임베딩·캐시·브라우저이지 검색 자체가 아님). ⚠️ wigolo `research` 도구·`wigolo-research` 스킬은 **미채택** — 적대 교차검증·인용 규율이 없어 이 하니스(§2·§3)가 상위. 엔진만 쓰고 절차는 여기가 SSOT. ⚠️ SearXNG는 py≥3.10 필요(installed.yaml 참조).
> **검색 = exa 1순위, wigolo는 폴백 (2026-07-17 head-to-head 실측으로 확정 — CONFIRMED, 추정 아님)**
> 동일 쿼리 2종 실측: ①**서술형** "why layer streaming inference is slow for large LLMs" → exa=arxiv LayerKV 논문 정확 적중 / wigolo=**0/8 전멸**(`Why-Wikipedia`·`WHY|Cambridge Dictionary`·`WHY?(Feat.AISH) 장예찬` — "why" 단어 매칭). ②**키워드형**(wigolo 권장 형태 = wigolo 최상 조건) "layer offloading LLM inference latency bottleneck" → exa=5건 전부 고유·적중(ScoutAttention·DAK·LayerKV·SpecOffload 등) / wigolo=4건 중 **1건 중복**(동일 arxiv를 score 1.00으로 2회) → 실질 3건. **두 형태 모두 exa 우세.**
> **구조가 원인**: exa=자체 뉴럴 인덱스(의미 이해) · wigolo=인덱스 없음(bing·ddg 키워드 결과에 로컬 리랭킹만) → wigolo는 의도를 키워드로 번역해줘야 겨우 작동, exa는 의도를 그대로 받는다.
> **폐기된 근거**(2026-07-17 철회): "wigolo가 무키·$0라 우월" → **exa도 무키·무료**(`mcp.exa.ai` 공개 엔드포인트, 키 없이 ✔Connected 확인) = 차별점 아님. "exa rate limit" → installed.yaml 자체가 **"가정"**으로 적은 미측정치, load-bearing 금지(§7-2). **wigolo의 진짜 가치는 검색이 아니라 fetch·cache·crawl·extract·find_similar·diff/watch**(exa 미보유 능력) — 거기서만 1순위로 쓴다.
> **best-of-both 파이프라인**(합병 아님·라우팅 = 각 단계를 이긴 도구에 넘김): **exa search(발견)** → 깊게 팔 땐 후보 URL을 **wigolo로 넘긴다** — `wigolo fetch`(로컬 캐시 적재 = 재조회 공짜) · `wigolo crawl`(문서사이트 통째 인덱싱) · `wigolo extract`(표·JSON-LD 구조화) · `wigolo find_similar`(캐시 데운 뒤 관련문서). exa의 약점(영속캐시·크롤·구조화추출 없음)을 wigolo 부품이 메운다. **⚠️ 이 둘을 한 도구로 합치지 말 것**(exa=원격 호스티드 / wigolo=로컬 엔진 → 물리적으로 별개, 억지 래핑 = 미사용 추상 부채 = §7-6 위반). wigolo `agent`(자율 수집) 도구도 자기 약한 검색 위에 있어 미채택 — wigolo는 **데이터 레이어로만**.

**agent-reach 채널** (**2026-07-17 재실측** — aibrain cwd 기준. ⚠️ 채널 상태는 **cwd·프로젝트별 설정에 따라 달라진다** → 표를 믿지 말고 스텝0에서 `agent-reach doctor --json`을 실제로 칠 것): web·github·v2ex·rss·**xiaoyuzhou**(ok) · twitter(ok, `twitter-cli` — `feed`/`search`/`user-posts`/`article`/`likes ddolmange00` 자기것만, ⛔ post/like/follow/retweet/bookmark/delete 금지) · **youtube(ok, yt-dlp — 검색·자막·댓글, §4-A)** · bilibili(ok, 검색만 — 전체기능 `pipx install bilibili-cli`) · reddit·xiaohongshu(warn — OpenCLI Chrome 확장 미설치, 검색만은 대체채널로) · xueqiu(warn — 로그인 쿠키 필요) · linkedin(off — 미설정) · **exa_search(off — 미배선, 위 ① 참조)**.
> **드리프트 주의(2026-07-17 교훈)**: 직전 판(2026-07-09 실측)은 `exa_search=ok`·`xiaoyuzhou=off`로 적혀 있었으나 **둘 다 틀렸다** — 한 프로젝트(CRYPTO_PROJECT) 안에서 잰 값을 전역 사실로 기록해 굳은 것. **장비표는 스냅샷일 뿐 권위가 아니다**(스텝0 실측이 권위).
> twitter-cli search 404(ClientTransaction 깨짐) 시 **opencli + Chrome 확장**(installed.yaml)으로 브라우저 세션 재사용 폴백. ⚠️ 확장 권한 광범위 — 사용 후 회수 고려.

**RSS 고정 피드** (2026-09-13 신설 — `agent-reach`에 **`rss` 서브커맨드는 없다**(실측: `agent-reach --help` = setup/install/configure/doctor/uninstall/skill/format/transcribe/check-update/watch/version만 존재. doctor의 `rss=ok`는 채널 등록부가 아니라 스킬 내 feedparser 레시피를 가리킴) → 채널 등록 대신 **고정 피드 목록 파일**로 보관): [references/feeds.opml](feeds.opml) — awesome-rss-feeds(plenaryapp) recommended 큐레이션 9개 카테고리 209건에서 AI·에이전트·엔지니어링·퀀트/금융 축으로 선별하고 **71건 전부 HTTP 200 실확인**(2026-09-13). 호출 1줄: `uvx --with feedparser python -c "import xml.etree.ElementTree as ET,feedparser;[print(u,len(feedparser.parse(u).entries)) for u in [o.get('xmlUrl') for o in ET.parse('main/skills/investigate/references/feeds.opml').iter('outline') if o.get('xmlUrl')]]"`. ⚠️ 원본 큐레이션에 **AI·LLM 전용 카테고리가 없다** — AI 동향은 일반 기술 소스(HN·Ars·TechCrunch·VentureBeat) 경유이며, AI 1차 소스(논문·랩 블로그)는 exa/investigate 스텝1로 보완한다.

**진단**: `agent-reach doctor --json`(채널 헬스) · `mcporter list`(MCP 헬스) · Exa 괄호문법 깨지면 `mcporter call exa.web_search_exa --query "..." --numResults 8`.

## 6. 벤더 스킬 라우팅 (필요할 때만 `_vendor/`에서 복사)
- 지식관리·집필 연계: 로컬 knowledge-storm(설치됨) — (구 mattpocock 팩 참조는 로컬 소실로 제거 2026-08-16)
- 과학적 사고: `cc-thinking-skills`(scientific-method·map-territory·steel-manning·socratic·thought-experiment)

## 부록 — 큐레이트 참고자료 (구 from-likes A~B급, 2026-06-26·07-02 배치)
- **A(즉시 사용)**: STORM(주제→인용 장문, installed) · Horizon(HN/Twitter/Reddit/GitHub 정보레이더) · Firecrawl(URL→클린 데이터, 등록) · agent-reach·yt-dlp(기설치) · Obsidian 노트라이브러리→AI agent(@laobaishare)
- **B(가이드·방법론)**: Claude Code 학술 리서치팀 13에이전트(@oliviscusAI) · 40+ 논문→문헌리뷰·지식그래프(@ChrisSlacker) · Claude Code+Obsidian 세컨드브레인(@nobel_824·@mmmmmmmdev) · Eraser AI 다이어그램 · Grok Build X 수집(@fujibee) · 웹페이지 캡처→md(@gmpnavi) · "구글이 안 알려주는 50 사이트"(@allen_explains)
