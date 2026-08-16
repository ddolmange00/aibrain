---
name: investigate
description: "다출처 조사·자료수집·검증의 정석 — ①외부 모드(웹·논문·깃허브에 더해 트위터/X·유튜브·레딧 등 소셜/영상까지 fan-out 검색→정독→적대 교차검증→인용 종합. 리서치·팩트체크·경쟁/시장조사, 그리고 '뭐가 정석/베스트 프랙티스/제대로 된 방법인지' 근거 수집) ②코드베이스 모드(낯선 repo 전체 구조 파악, '이 동작 이미 있나' 존재 판정). 소셜/영상 조사도 개별 fetch 도구보다 이 하니스가 우선이고, 여러 소스를 훑어야 하는 요청('~들 뭐 있는지/현황/시장 훑어줘')은 가벼워 보여도 이 스킬. 단일 문서 1회 확인 같은 단순 조회엔 불필요. (aibrain — research 정석, web-research-stack+deep-research 통합)"
---

# 자료조사의 정석 (investigate) — 이 한 파일이 전부

> 이 무브의 절차·에이전트·지침·도구·CLI가 전부 이 파일에 있다. 다른 컴퓨터로 옮길 때 이 파일(+`main/agents/`·`main/installed.yaml`)만 있으면 재현된다.
> 구 README·ROUTING·playbooks/web-research-stack·resources/from-likes 통합(2026-07-04). CRYPTO_PROJECT 실전 검증(2026-06-16~27).

## 1. 언제 — 두 모드
조사는 **어디를 파느냐**로 두 모드다(같은 무브, 절차 공유):
- **① 외부 모드**(기본) — "X가 뭐지/최신 상태/근거 자료" · 경쟁·도구 조사 · 팩트체크. 웹·소셜·논문·repo를 fan-out. 예: `invest/crypto × investigate`(코인 자료수집), `ai/models × investigate`(무료 API 조사).
- **② 코드베이스 모드** — "이 프로젝트가 어떻게 돌아가나 / 이 동작이 이미 있나 / 이 심볼 어디서 쓰나". 낯선/대형 repo 진입·리팩터 전 구조 파악(PRINCIPLES 원칙4 "수정 전 전체 구조 분석"의 실행 무브). 도구 = 로컬 코드검색(Read/Grep/Glob·Explore 에이전트) + **serena**(설치·검증완료, 심볼·크로스파일 참조 — installed.yaml). 외부 웹이 아니라 **자기 코드**가 대상. 결과는 sources 파이프 아님(그 프로젝트 이해로 소비).

## 2. 절차 (fan-out → 정독 → 검증 → 종합)
0. **도구 가용성 먼저 확인**(자가발전 2026-07-05 — 리서치가 미등록 도구에 막힌 사고 방지): 외부 모드면 `agent-reach doctor --json`(채널 ok/off)·`mcporter list`(exa 등 MCP 등록됐나). **없는 도구는 없다고 인정하고 대체 채널로 진행**(WebSearch/WebFetch 폴백) — 미등록 도구를 있다고 가정해 시간 낭비 금지. 코드베이스 모드면 serena 배선 여부(`serena --version`) 확인. Windows에서는 `/tmp`·`python3`·bash 줄연결을 그대로 쓰지 말고 `$env:TEMP`·`python`·PowerShell 파이프로 치환한다.
1. **질문 구체화** — 모호하면 범위·판정기준 먼저. 넓으면 하위 질문으로 분해.
1.5. **aibrain 자체 지식 먼저 검색 (지식 캐시 — 외부로 나가기 전 항상, 2026-07-20)**: 웹에 돈·시간 쓰기 전에 **이미 큐레이트된 내 뇌**부터 판다(A~B급·신뢰됨·무료·즉시 — "⓪ 캐시 먼저"의 지식판). ①`rg -i "<핵심어>" ~/aibrain/domains ~/aibrain/guide/LEDGER.md -l`로 관련 노트 위치 스캔 → ②해당 `domains/<도메인>/<크래프트>/README.md`의 **⭐핵심** 정독 + `guide/LEDGER.md`(§4 "필요 정보 싹 가져오기" RAG 쿼리) 확인 → ③**aibrain이 이미 답을 가지면 그걸 1차 근거로 쓰고, 외부 조사(스텝 2)는 "빈 곳·최신성 갱신"만** 좁혀 나간다. 관련 도메인 README가 없으면 인접 도메인도(한 각도 0건 ≠ 부재, 원칙 E). **이건 §7(조사→aibrain 축적=쓰기)의 역방향(읽기)** — 축적한 지식을 다음 조사가 재활용해야 뇌가 복리로 자란다(안 읽으면 매번 외부부터 = 축적이 死자산).
2. **다모달 스윕**(병렬, 채널별 조사원): [외부] 웹 시맨틱(exa `web_search_exa`) · 코드/repo(`gh search`) · 논문 · 소셜(agent-reach: twitter·reddit·rss) · **영상/YouTube(§4-A 서브플로우 — 곁가지 아닌 1급 채널)** · blocked URL은 wigolo fetch/cache→승인된 브라우저 폴백. [코드베이스] Grep/Glob 심볼검색 + serena `find_symbol`·`find_referencing_symbols`(크로스파일). 한 각도 0건 ≠ 부재(원칙 E). **채널 선택 = 도메인이 정한다**: 실무 노하우·툴 사용법·트레이더/개발자 구술지식·최신(논문·블로그 지연) 도메인은 **텍스트 1차자료가 얇으니 영상을 웹·논문과 병렬로 반드시 스윕**(§4-A) — "웹+논문만 보고 영상 스킵"이 유튜브 저활용의 근본원인.
   - **창의적 소싱(뻔한 조사 탈출 — 무료 창의 레버 2026-07-11)**: 기본(모두가 보는 상위 소스)은 당연히 하되 그 너머 3채널을 병렬로 판다 — ①**인접 분야 전이**(다른 산업·학문이 같은 문제를 어떻게 푸나 — 예상 밖 해법의 원천) ②**반대편/1차 목소리**(합의·2차 요약 말고 실무자·비판자·원저자 직접) ③**"아무도 안 찾아볼 곳"**(폐기 특허·오래된 포럼·비영어권·각주·raw 데이터셋). "일반 AI가 무조건 볼 소스"만 보면 결론도 뻔해진다 — **소스 다양성이 통찰 참신성을 만든다**(brainstorming 무작위자극·반합의 렌즈와 동일 원리).
3. **정독** — 후보를 실제로 fetch·정독(exa `web_fetch_exa`/Jina) 또는 실제 코드 Read. 요약이 아니라 1차 출처.
4. **적대적 교차검증** — 주장마다 반증 시도(다출처 합의 확인, 단일출처 단정 금지). 산출은 주장별 verdict 형식: **CONFIRMED(≥2 독립출처)/단일출처/반증됨/미확인** + 증거 1줄(fp-check 스킬의 evidence-based verdict 패턴 차용, 2026-07-11). `/deep-research` 빌트인 하니스 활용. ⚠️ **수치는 1차 페이지에서 재확인**(aggregator·환경 API의 star/다운로드 등 절대값은 이상치 가능 — 상대 순위만 load-bearing; 2026-07-05 gh star 이상치 사고).
5. **인용 종합** — 결론 + 각 주장에 **출처 링크·근거**. 미확인은 `unverified` 표기(AGENTS §1).

## 3. 서브에이전트 — 누구를 부르고, 그 에이전트는 어떻게 움직이나
- **소환**: 코드베이스 모드는 `researcher` 에이전트(전역 배포, 내부 DISCOVER 전용·read-only). 외부 모드는 `researcher`를 쓰지 않고 lead가 범용 read-only 조사원을 web/source/social처럼 채널별로 구성하고 fact-critic 결과를 통합한다. 팀 산출은 내부용, 최종물만 노출.
- **에이전트 지침**(코드베이스 SSOT = [../../agents/researcher.md](../../agents/researcher.md), 공통 규율 = [../../agents/AGENTS.md](../../agents/AGENTS.md) §1·§2): 코드 조사=Read/Grep/Glob, 외부 조사원=WebSearch/WebFetch와 read-only 리서치 CLI. 추측 금지·"없음" 주장 전 전수 검색·모든 주장에 `file:line`/출처·미확인은 `unverified`. 결과는 **후보** — lead가 실코드/공식문서 대조 후 채택.
- **병렬 규칙**: 3~5 제한, 렌즈 orthogonal(중복 조사 금지), 범위 구체 지정("이거 조사해봐" 금지) — AGENTS §3.

## 4. 장비 — 이 무브가 쓰는 것 전부 (4분류 · 설치·경로 SSOT = [../../installed.yaml](../../installed.yaml))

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

**진단**: `agent-reach doctor --json`(채널 헬스) · `mcporter list`(MCP 헬스) · Exa 괄호문법 깨지면 `mcporter call exa.web_search_exa --query "..." --numResults 8`.

### 4-A. 영상/YouTube 서브플로우 (2026-07-09 — 유튜브를 1급 채널로)
**언제 주력인가**: 실무 노하우·툴 사용법·how-to·트레이더/개발자 구술지식·최신(논문/블로그 지연) 등 **텍스트 1차자료가 얇은 도메인**. 이럴 땐 웹·논문과 **병렬로** 반드시 영상 스윕(웹만 보고 스킵 금지 = 유튜브 저활용 근본).
**4단계 레시피** (검색 → 랭크 → 자막 정독 → 인용 종합):
```bash
# ① 검색: 관련도순 후보 (조회수·업로더로 신뢰 1차 필터, --flat 로 메타만 빠르게)
yt-dlp --flat-playlist --dump-json "ytsearch10:<질의>" \
  | python3 -c "import sys,json;[print(d.get('view_count'),'|',d.get('channel') or d.get('uploader'),'|',d.get('id'),'|',(d.get('title') or '')[:70]) for d in (json.loads(l) for l in sys.stdin)]"
# ② 랭크: 상위 3~5개를 조회수 × 관련도로 (클릭베이트·얕은 홍보 배제)
# ③ 자막 정독 (수동자막 우선, 없으면 auto-sub) — 자막이 1차출처
yt-dlp --write-sub --write-auto-sub --sub-lang "en,ko" --skip-download -o "/tmp/%(id)s" "https://youtu.be/<ID>"
cat /tmp/<ID>.*.vtt      # 타임스탬프 포함 → 근거 인용 시 mm:ss 명시
# ④ 무자막 폴백: agent-reach transcribe "<URL>"   # groq Whisper — 설치·검증완료(2026-07-09)
```
- **인용**: 종합 시 영상 제목·업로더·타임스탬프(mm:ss)를 웹 URL과 동급 근거로 명시. 자동생성 자막은 행간중복 후처리.
- **적대검증**(절차 4)은 영상에도 적용 — 한 유튜버 주장 ≠ 합의. 다채널 교차 + 텍스트 1차자료 대조(원칙 A).
- ✅ **무자막 Whisper 폴백 설치·검증완료**(2026-07-09): groq 키 설정 + `agent-reach install --channels xiaoyuzhou` + agent-reach venv yt-dlp 2026.07.04 업그레이드(구 2025.05.22 는 transcribe 가 쓰는 `--js-runtimes` 미지원 → 크래시). end-to-end 검증 = 자막없는 영상 실전사 성공. ⚠️ agent-reach 는 `~/.agent-reach-venv/` 격리 yt-dlp 를 쓴다 — transcribe 깨지면 `~/.agent-reach-venv/bin/pip install -U yt-dlp`(시스템 yt-dlp 아님).

### 4-B. 국내 소비자·제품·기업 pain 리서치 채널 팩 (2026-07-10 — 카페증 해커톤 실전 검증)
**언제**: 한국 기업/제품/앱의 실제 **고객 불만·초보 질문·pain**을 "한 번에 깊이" 조사할 때(제품 문제입증·경쟁 UX·고객 목소리). 아래 채널을 **병렬 fan-out(3~5 researcher, 채널-orthogonal)**로 동시에 판다 — 한 채널 0건 ≠ 부재(원칙 E). 리뷰는 "수집"이 아니라 **채널 교차 + 진위 판정**까지 간다.

| 채널 | 무엇 | 호출·도구(실측 검증) | 함정(실측) |
|---|---|---|---|
| App Store 리뷰 | iOS 불만 | `itunes.apple.com/kr/rss/customerreviews/id=<앱id>/sortby=mostrecent/json`(JSON·WebFetch OK) | 최신순=불만편향, 전체 별점과 괴리 |
| **Google Play 리뷰** | Android 불만(가장 풍부) | `npx -y google-play-scraper` NEWEST·RATING·HELPFULNESS 정렬×N페이지 → 수천건 덤프 | Play 웹은 JS라 WebFetch 실패 → **scraper 필수** |
| YouTube | 후기·단점 영상+댓글 | yt-dlp 검색+자막+`--write-comments`(§4-A) | 소규모 채널 댓글 얇음·auto자막 오탈자 |
| 지식iN | 초보 질문 | ❌ `kin.naver` 크롤러 차단 → **a-ha.io로 대체** | 직접 크롤 불가 |
| a-ha.io | Q&A 초보 질문(지식iN 대체) | WebFetch(본문 열림) | 작성시점 미표시(현행 UI와 시점차 가능) |
| 네이버 블로그·카페 | 후기·비교 | WebSearch 색인 → 되는 것 WebFetch | 카페 본문 로그인벽·블로그 부분만 |
| 국내 커뮤니티 | 불만·단점 스레드 | 디시·클리앙·뽐뿌·보배·펨코·리멤버·루리웹 WebFetch | 디시 본갤·나무위키 흔히 403 → 다른 스레드/캐시 우회 |
| 공식 FAQ·공지 | **회사가 인정한 pain·정책** | **브라우저 렌더링**(claude-in-chrome `get_page_text`) | JS라 WebFetch 실패 · 일부(support.kakaopay 등) 브라우저 안전차단 → 법인 도메인으로 · 이미지 표는 텍스트 추출 불가→보도로 교차 |
| 뉴스 | 장애·통계·제재 | WebSearch+WebFetch | 절대수치는 1차 페이지 재확인 |

**팩트체크 규율(수집으로 끝내지 말 것)**: 진위 판정 = ✅사실(1차확인)/◐부분/❌거짓·오해/❓미확인. **"많이 언급됨 ≠ 사실"** · **이미 있는 기능을 "부재"로 오해한 불만**은 그 회사 공식 FAQ·공지로 대조해 골라낸다 · 수치는 1차 페이지 재확인(aggregator 절대값 불신).

## 5. 가드
- read-only 기본. 쓰기/로그인/쿠키 채널은 task-specific + 대표님 승인.
- Exa = 공유 호스티드(rate limit 가정) — 남용 금지.
- 외부 LLM에 repo 코드 전송 금지(검수는 로컬 `<indep-model>`). 리서치 결과는 가설 → 실코드/공식문서 대조.

## 6. 벤더 스킬 라우팅 (필요할 때만 `_vendor/`에서 복사)
- 지식관리·집필 연계: 로컬 knowledge-storm(설치됨) — (구 mattpocock 팩 참조는 로컬 소실로 제거 2026-08-16)
- 과학적 사고: `cc-thinking-skills`(scientific-method·map-territory·steel-manning·socratic·thought-experiment)

## 7. 조사 결과의 축적 (sources 파이프)
조사 결과 → [sources/inbox](../../../sources/README.md) 덤프 → 선별은 그 파일 안에서 지우며 → **지식형은 `domains/<주제>/README ⭐핵심`에 머지 졸업**(중복이면 기존 항목 업그레이드), **실행형은 `sources/final/<주제>.md`** 구현 계획으로 종결. 규약 = [guide/GUIDE.md §4](../../../guide/GUIDE.md).

## 8. 새 컴퓨터/프로젝트 채택
설치 경로(`~/.local/bin/agent-reach`·`~/.codex/skills/*`·mcporter[mac=`/opt/homebrew/bin`·win=npm global])는 머신 전역. 프로젝트별 필요한 것 = `<project>/config/mcporter.json`(Exa MCP) 배선뿐. 채택 시 [LEDGER](../../../guide/LEDGER.md) §1 `adopted_by`에 프로젝트명 추가.

## 부록 — 큐레이트 참고자료 (구 from-likes A~B급, 2026-06-26·07-02 배치)
- **A(즉시 사용)**: STORM(주제→인용 장문, installed) · Horizon(HN/Twitter/Reddit/GitHub 정보레이더) · Firecrawl(URL→클린 데이터, 등록) · agent-reach·yt-dlp(기설치) · Obsidian 노트라이브러리→AI agent(@laobaishare)
- **B(가이드·방법론)**: Claude Code 학술 리서치팀 13에이전트(@oliviscusAI) · 40+ 논문→문헌리뷰·지식그래프(@ChrisSlacker) · Claude Code+Obsidian 세컨드브레인(@nobel_824·@mmmmmmmdev) · Eraser AI 다이어그램 · Grok Build X 수집(@fujibee) · 웹페이지 캡처→md(@gmpnavi) · "구글이 안 알려주는 50 사이트"(@allen_explains)
