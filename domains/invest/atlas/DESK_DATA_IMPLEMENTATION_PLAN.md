---
title: Stock/Crypto Desk Public-Data Briefing Implementation Plan
summary: 주식·코인 데스크의 공공데이터 브리핑 구현 계획(태스크 단위, 100KB).
tags: [invest/atlas]
status: active
updated: 2026-09-26
---
# Stock/Crypto Desk Public-Data Briefing Implementation Plan

> **For agentic workers:** 이 계획은 태스크 단위로 실행한다. Steps use checkbox (`- [ ]`) syntax for tracking. 구현 주체는 lead — 기계적 반복 작업만 `coder` 위임(AGENTS §3), 서브에이전트는 탐색·검증·병렬 기계작업만.

**Goal:** 나박AI에서 확인한 정보 밀도와 탐색 흐름을 참고하되, 무료 또는 무료 등록형 공식 데이터를 수집·해석해 데스크 표시뿐 아니라 LLM 판단, 스캔, 종목분석, 점수화, 관심목록·포트폴리오 편입, 진입·관리 판단까지 같은 PIT 근거로 연결한다.

**Architecture:** 각 봇의 read-only 수집기가 원문과 정규화 결과를 PIT 저장소에 쓰고, 단일 `decision_feature_bundle.v1` 생산자가 사실·전망·파생 프록시·해석을 품질검사와 종목/자산 매핑을 거쳐 조립한다. 같은 bundle을 surface, LLM context, scanner, company analysis, candidate ranker, watchlist/portfolio admission, entry/risk가 소비하므로 화면과 실제 판단의 근거가 갈라지지 않는다. 새 축은 replay→counterfactual/shadow→paper→live 순으로 같은 정책 버전을 검증한 뒤 판단 권한을 단계적으로 승격한다.

**Tech Stack:** Python 3, `httpx`, stdlib `sqlite3`/`json`/`xml.etree`, 기존 atomic JSON 유틸, OpenDART·KIS·ECOS·관세청·SEC·BLS·Fed·BEA·FRED·Hyperliquid·Bybit 공개 표면, vanilla HTML/CSS/JavaScript, `pytest`.

## Global Constraints

- 새 데이터는 관측·표시뿐 아니라 LLM, 스캔, 종목분석, 후보 점수, 관심목록·포트폴리오 편입, 진입·관리·사이징 판단의 공통 입력으로 사용한다.
- 외부 원문이나 LLM 자유문장을 주문 payload에 직접 연결하지 않고, versioned `decision_feature_bundle.v1`과 결정론 정책을 통해서만 실제 판단에 참여시킨다.
- 판단 권한은 `OBSERVE_ONLY → SHADOW_DECISION → PAPER_DECISION → LIVE_DECISION`으로 승격하며 각 단계는 PIT replay, 누설 검사, coverage, calibration, 비용후 성과, drawdown guard를 통과해야 한다.
- live 승격 전에도 데이터와 점수는 모든 소비처에 전달하되 `authority`가 낮은 축은 기존 판단과 나란히 counterfactual 결과만 기록한다.
- 한 축의 결측·stale·오류를 0점이나 중립으로 바꾸지 않는다. 스캔/분석은 coverage를 낮춰 계속할 수 있지만 실제 진입은 정책이 요구한 최소 coverage 미달 시 `ABSTAIN_DATA_QUALITY`로 거부한다.
- LLM은 근거 ID, 구조화 score delta, 반증 조건, abstain을 반환하며 근거 없는 방향·점수·종목 매핑은 폐기한다.
- 보호 청산과 위험 축소는 새 데이터·LLM·coverage 실패로 차단하지 않는다. 새 축은 신규 노출과 추가매수만 제한하거나 가중할 수 있다.
- 브라우저와 `SurfaceReader`/`CryptoReader`는 외부 API를 호출하지 않고 생산자가 쓴 내구 스냅샷만 읽는다.
- 주식 브리핑의 고래 탭에는 등록한 주식 심볼과 연결된 원주 공시·수급·주식연동 파생만 표시하고 BTC·ETH 같은 코인 포지션을 섞지 않는다.
- 코인 브리핑의 고래 탭에는 코인 공개 지갑 모집단만 표시하고 DART·SEC 원주 지분을 섞지 않는다.
- `FACT`, `SURVEY_CONSENSUS`, `MODEL_NOWCAST`, `DERIVATIVE_PROXY`, `DERIVED`, `INTERPRETATION`을 같은 숫자처럼 합치지 않는다.
- 발표 전 저장한 전망치만 서프라이즈 계산에 사용하며 발표 후 바뀐 전망치로 과거를 덮어쓰지 않는다.
- 원문 응답은 수신시각, 이벤트시각, 출처 URL, 응답 hash, 스키마 버전과 함께 append-only로 보존한다.
- 공급 실패를 0건이나 중립으로 치환하지 않고 `status`, `error`, `blank_reason`, `stale_after`에 남긴다.
- 별칭·리더보드 닉네임만으로 지갑 소유자나 유명인의 실명을 확정하지 않는다.
- HTML 무단 크롤링보다 공식 API·RSS·ICS·공개 JSON을 우선하며 robots/약관/재배포 조건이 불명확한 소스는 보조 관측으로만 사용한다.
- X 비로그인 HTML, Nitter, 세션 쿠키, 로그인 브라우저 자동화는 무인 운영 수집기로 사용하지 않는다.
- 유료·상업 라이선스가 필요한 소스는 기본 비활성으로 두며 무료 경로 실패를 숨기는 폴백으로 자동 전환하지 않는다.
- 모든 화면 값에는 `as_of`, `received_at`, `source`, `source_url`, `quality`, `is_stale` 중 적용 가능한 필드를 표시한다.
- 무관한 dirty worktree 변경을 되돌리거나 커밋하지 않는다.

---

## 1. 조사 기준과 현재 판정

조사일은 2026-08-21 KST다. `https://nabakai.com/compass.html`은 브라우저에서 API를 실시간 호출하는 앱이 아니라 빌드 시각과 데이터 배열을 HTML에 넣은 정적 전달 방식이었다. 고래 화면도 대형 HTML 스냅샷을 전달하고 선택 차트만 Hyperliquid `candleSnapshot`으로 보강했다. 화면에서 보이는 결과만으로 서버 수집 코드나 지갑 선별식을 확정할 수 없으므로, 우리 선별식은 공개 근거와 사후검증이 있는 별도 계약으로 만든다.

현재 Atlas 시안은 `domains/invest/atlas/README.md`가 명시하듯 숫자가 더미이며 데스크 이식 전 계약 검토용이다. 구현 시안은 `domains/invest/atlas/app.js`의 `오늘 / 지표 해석 / 인물 레이더 / 고래 / 흐름` 렌즈와 `domains/invest/atlas/watch.js`의 전체 화면 명세를 기준으로 삼는다.

### 1.1 이미 있는 생산 경로

| 영역 | 현재 구현 | 판정 |
|---|---|---|
| 주식 미 지표 일정 | `stockbot-v3/us_trade/observe/providers/fred_client.py` | FRED release-name 부분문자열이 거의 매일 나오는 FOMC 보도자료까지 잡으므로 공식 발표 일정으로 교체 필요 |
| 주식 경제지표 표시 계약 | `stockbot-v3/trade/infra/surface_export.py::_read_us_market` | `actual/estimate/previous/unit/importance/released_at_utc/source_url` 투영은 이미 존재 |
| 주식 등록종목 고래 | `stockbot-v3/trade/observe/providers/stock_whale_positions.py` | Hyperliquid 공개 24지갑 조회가 실제 동작. 원주 지분이 아닌 HIP-3 파생 프록시임을 유지 |
| 토큰화·주식 파생 | `stockbot-v3/trade/observe/providers/tokenized_markets.py` | Bybit xStocks와 TradFi perp를 분리해 실제 조회 가능 |
| 국장 공시 | OpenDART governance·fundamentals 모듈 | 내부자, 5%, 자사주, 희석 이벤트를 등록 종목별로 재사용 가능 |
| 국장 수급·매크로 | KIS, ECOS, 관세청 생산자 | 키가 설정되어 있고 현재 surface에 일부 노출됨 |
| 코인 일정 | `crypto/00_auto_trade/src/auto_trade/observe/macro_calendar.py` | FOMC/CPI/NFP 일정은 로컬 상수이며 2026-12 뒤 소진 경보 존재 |
| 코인 지표 해설 | `crypto/scripts/ops/desk_data.py::CALENDAR_GUIDE` | 읽는 법은 있으나 실제·예상·이전 값이 없음 |
| 코인 소셜 | `crypto/scripts/social/fetch_social_feed.py` | Fear & Greed와 CoinGecko 트렌딩뿐이며 인물 원문은 없음 |
| 코인 고래 | Hyperliquid cohort SQLite + `dashboard/crypto_reader.py` | 공개 지갑 모집단·포지션 합의가 실제 동작 |

### 1.2 실호출로 확인한 범위

- Hyperliquid 24개 공개 지갑 조회는 24/24 성공했다. 삼성전자 연동 `xyz:SMSN`과 SK하이닉스 연동 `xyz:SKHX` 포지션·최근 체결이 존재했으며 현대차는 당시 0건이었다.
- Bybit 공개 상품 조회는 xStocks 현물 11종, TradFi perpetual 161종을 반환했고 한국 관련 계약 5종을 확인했다.
- BLS public API는 CPI 실제 관측값을 반환했다. 공식 일정은 BLS ICS에서 얻을 수 있다.
- OpenDART 삼성전자 조회는 내부자 주식변동, 5% 대량보유, 자사주 취득·처분을 반환했다.
- SEC `data.sec.gov` AAPL submissions는 Form 4를 포함한 최근 양식을 반환했다.
- ECOS 9개 지표와 관세청 4개 데이터셋은 현재 키로 조회 가능했다.
- 로컬 `127.0.0.1:8768`은 정적 Atlas 페이지이며 `/api/surface`, `/api/markets`는 404다. 이 파일을 구현 완료 화면으로 오해하지 않는다.

## 2. 무료·공개 데이터 소스 결정표

`무료`는 무키 공개와 무료 등록형을 구분한다. 무료라고 해서 재배포 권리나 무제한 호출을 뜻하지 않는다.

| 목적 | 소스·공식 문서 | 인증/비용 | 수집 방식·주기 | 채택 판정과 주의 |
|---|---|---|---|---|
| 미국 CPI/NFP/PPI 실제·과거 | [BLS Public Data API](https://www.bls.gov/developers/) | v1 무키 무료, v2 무료 키 | 발표시각 전후 30초→2분 backoff, 평시 일 1회 | `FACT` 채택. 시리즈 ID allowlist와 기준월을 저장 |
| BLS 발표 일정 | [BLS release calendar](https://www.bls.gov/schedule/news_release/)의 `bls.ics` | 무키 무료 | ICS 일 1회, ETag/Last-Modified | `FACT` 채택. FRED 이름 부분매칭을 대체 |
| FOMC 일정·성명 | [Fed FOMC calendars](https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm), [Fed feeds](https://www.federalreserve.gov/feeds/feeds.htm) | 무키 무료 | 캘린더 일 1회, RSS 5분 | `FACT` 채택. 회의 둘째 날 14:00 ET와 실제 성명 공개를 구분 |
| GDP/PCE/소득 실제·일정 | [BEA API](https://apps.bea.gov/api/signup/)와 [release schedule](https://www.bea.gov/news/schedule) | 무료 등록 키 | 일정 일 1회, 발표창 polling | `FACT` 채택 |
| 경제 시계열·vintage | [FRED API](https://fred.stlouisfed.org/docs/api/fred/) | 무료 키 | 일 1회 | 관측·vintage용 채택. 설문 컨센서스로 사용 금지 |
| CPI 모델 전망 | [Cleveland Fed Inflation Nowcasting](https://www.clevelandfed.org/indicators-and-data/inflation-nowcasting) | 무키 공개 | 일 1회 | `MODEL_NOWCAST`로 별도 표시. 설문 예상치 명칭 금지 |
| 무료 보조 전망치 | `https://nfs.faireconomy.media/ff_calendar_thisweek.json` | 무키, 비문서화 공개 export | 15분보다 잦게 호출 금지, 주간 원문 hash 보존 | `SURVEY_CONSENSUS` 보조 후보. HTML 크롤링 금지, actual은 공식 발표로 덮지 말고 별도 병합, SLA 없음 표기 |
| 상용 경제 캘린더 | Trading Economics, FXStreet | 유료/상업 계약 | 사용 안 함 | 실제·컨센서스 품질은 좋지만 무료 우선 범위에서 제외 |
| FMP 경제 캘린더 | [FMP economics calendar](https://site.financialmodelingprep.com/developer/docs/stable/economics-calendar) | 무료 플랜 키 주장, 표시 라이선스 별도 | 기본 비활성 | 표시·재배포 계약 확인 전 운영 채택 금지 |
| 국장 공시·지분 | [OpenDART](https://opendart.fss.or.kr/guide/main.do?apiGrpCd=DS001) | 무료 등록 키 | 접수목록 5분, typed API 일 1회 | 내부자·5%·자사주·희석 `FACT` 채택. 거래일과 공시일 동시 표시 |
| 미국 공시·지분 | [SEC EDGAR APIs](https://www.sec.gov/edgar/sec-api-documentation) | 무키, 식별 User-Agent | submissions 10분, archive 일 1회 | Form 4·13D/G·13F `FACT` 채택. 13F 최대 45일 지연 표시 |
| 국장 시세·투자자 수급 | [KIS Developers](https://apiportal.koreainvestment.com/) | 계좌 기반 무료 앱키 | 장중 60초, 마감 확정 일 1회 | 로컬 데스크 채택. 재배포 약관을 별도로 지키고 화면에 provisional/final 표시 |
| 한국 거시 | [한국은행 ECOS](https://ecos.bok.or.kr/api/#/) | 무료 키 | 일/월 주기별 | 9축 `FACT` 채택 |
| 수출입 | 관세청 `https://apis.data.go.kr/1220000` | 공공데이터 무료 키 | 순별/월별 일 1회 | 반도체 등 4축 채택. 잠정/확정 구분 |
| 코인·HIP-3 지갑/시장 | [Hyperliquid Info API](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint), [rate limits](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/rate-limits-and-user-limits) | 무키 무료 | shortlist stagger, 포지션 15분, fills 증분 | 채택. HIP-3는 원주가 아닌 cash-settled perpetual `DERIVATIVE_PROXY` |
| Hyperliquid 모집단 | `stats-data.hyperliquid.xyz/Mainnet/leaderboard`, `/vaults` | 무키, 공식 도메인 비문서화 | 일 1회 raw snapshot/ETag/hash | discovery에만 채택. 상세은 문서화 `/info`로 재검증, displayName은 별칭 |
| 주식토큰·주식 파생 | [Bybit market instruments](https://bybit-exchange.github.io/docs/v5/market/instrument), [xStocks FAQ](https://www.bybit.com/en/help-center/article/FAQ-xStocks-on-Bybit) | 공개 market API 무키 | 5분 | xStocks spot과 TradFi perp를 절대 합치지 않고 채택 |
| Binance 한국주·주식토큰 | 공식 현행 상품 계약 미확인 | 미확인 | 사용 안 함 | 나박AI 화면 표기는 벤치마크 주장일 뿐 우리 adapter 근거가 아님 |
| 유명인 X 원문 | [X API pricing](https://docs.x.com/x-api/getting-started/pricing) | pay-per-use | 예산 승인 시 5~15분 | 무료 범위 제외. bearer/credits가 있을 때만 공식 adapter 활성화 |
| 인물 공개 대체 피드 | [Bluesky public AppView](https://docs.bsky.app/docs/advanced-guides/api-directory), Mastodon public statuses, 공식기관 RSS, 회사 IR RSS, YouTube channel Atom | 대체로 무키 | 5~15분 | 출처가 자기 계정을 증명한 경우만 채택. 원문 링크 필수 |
| 뉴스·정책 | Fed/BLS/SEC/정부기관/회사 IR RSS | 무키 | 5~15분 | 1차 소스 우선 채택. 언론 RSS는 보조이며 기사 전문 저장 금지 |
| 코인 가격·봉 | Binance public market REST/WS, Hyperliquid public | 무키 | 기존 수집 주기 | 기존 경로 유지. 주문 endpoint와 credential 사용 금지 |

### 2.1 크롤링 허용 규칙

1. 공식 API/RSS/ICS/공개 JSON이 있으면 HTML 파싱을 만들지 않는다.
2. 공개 export에 SLA가 없으면 `source_tier=SUPPLEMENTAL`, 캐시 TTL, ETag/hash, schema validation, 마지막 성공 보존을 강제한다.
3. `403`, `429`, robots 변경, 로그인 요구, CAPTCHA, HTML schema 2회 연속 불일치 중 하나가 나오면 자동 우회하지 않고 해당 소스를 `BLOCKED`로 내린다.
4. 뉴스·리서치는 제목, 25단어 이하 excerpt, URL, 게시시각, 자체 요약만 저장한다. 유료 리포트 본문을 수집·재배포하지 않는다.
5. X는 로그인 HTML을 크롤링하지 않는다. 무료 대체 피드가 없는 인물은 `UNAVAILABLE_REQUIRES_X_API`로 정직하게 표시한다.

## 3. 화면별 최종 데이터 계약

| 나박AI식 기능 | 우리 화면 위치 | 실제 데이터 | 해석/검증 |
|---|---|---|---|
| 오늘 | 브리핑 기본 렌즈 | 지수·세션·등록 관심종목·일정·공시·수급·freshness | 관측 사실을 5줄 이하로 압축하고 근거 링크 제공 |
| 고래 추적기 | 주식 브리핑 고래 | DART 내부자/5%/자사주 + SEC Form 4/13D/G/13F + 등록 심볼 HIP-3 | 원주 소유/공시와 파생 프록시를 두 표로 분리, 거래일·공시일·지연 배지 |
| 고래 추적기 | 코인 브리핑 고래 | Hyperliquid 고래·지속성과 지갑 cohort | 사람 롱%와 notional 롱%, 최근 순체결, 생존편향, 헤지 미확인을 분리 |
| 대표주 | 주식 브리핑 대표주 | KIS 원주 + HL HIP-3 + Bybit xStocks/TradFi | 통화·multiplier·세션 정규화 후 basis, 상품 권리 차이를 고정 문구로 표시 |
| 예보 | 주식 브리핑 예보 | KORU, NQ, S&P, USD/KRW, 삼성·SKHX 프록시 | 다음 KOSPI 시가 갭 확률·구간과 walk-forward MAE/방향 적중률, 입력 결측 시 미발행 |
| 리서치 라운지 | 종목 분석/자료실 | DART·SEC·회사 IR·로컬 PDF·자체 가이드 | 원문 인용과 자체 요약 분리, 종목·테마·날짜 필터, 유료 본문 저장 금지 |
| 연계 아이디어 | 종목 분석/브리핑 | versioned KR↔US/공급망/ETF 관계 registry + 가격·밸류·수급 | 관계 근거 URL·유효기간, pair divergence z-score, 인과관계 주장 금지 |
| 흐름 분석 | 브리핑 흐름 | KIS 외인/기관/개인, ECOS, 관세청, DART/SEC, ETF 설정 추정 가능 범위 | 지속일·시장폭·집중도·테마 회전, 잠정/확정과 추정/실측 분리 |
| 종목 탐색 | 기존 스캔/검색 | 로컬 유니버스·surface candidates·company analysis | 시장/테마/수급/공시/품질 필터, 화면 재계산 금지 |
| 지표 해석 | 양쪽 브리핑 지표 해석 | 공식 일정/실제 + 발표 전 전망 + cross-asset 반응 | surprise, revision, 구성항목, 2Y/DXY/NQ/BTC 반응, 반대 시나리오와 무효화 |
| 인물 레이더 | 양쪽 브리핑 인물 | 공식기관 RSS + 검증된 Bluesky/Mastodon/YouTube + 선택적 X API | 원문 claim, 새 정보, 보유/정책 맥락, 종목/코인 매핑, 유명도를 점수에 미반영 |

### 3.1 상단 탭 안에 포함할 나박AI 보조 기능

| 보조 기능 | 포함 위치 | 무료 구현 방법 | 정직성 조건 |
|---|---|---|---|
| 정책 레이더 | 오늘·인물·연계 | Fed/BLS/SEC, 미국 Federal Register·FDA·BIS, 국내 금융위·산업부·관세청 등 공식 RSS/보도자료의 제목·URL을 versioned 정책↔테마 registry로 연결 | 단순 키워드 매칭은 `POSSIBLE_IMPACT`; 직접 규제 대상이 명시된 경우만 `DIRECT_IMPACT` |
| 스마트머니 컨버전스 | 주식 고래·흐름 | KIS 외인/기관 지속 순매수, DART 내부자/5%, SEC Form 4/13D/G를 동일 종목·서로 다른 시점 축으로 조립 | 합산 점수만 보여주지 말고 어떤 독립 축이 언제 관측됐는지 공개 |
| 인간지표 사후채점 | 인물 레이더·scorecard | 검증 계정의 명시적 방향 claim을 원문 URL·게시시각과 저장하고 1/3/5 거래일 뒤 종가로 정산 | 제목만으로 방향을 추론하지 않고, 조건부·양방향 발언은 `NO_DIRECTION`으로 저장 |
| 자체 공포·탐욕 | 오늘·흐름 | KOSPI/KOSDAQ 모멘텀, 외인/기관 수급, 시장폭, 고점 대비 낙폭, 변동성, 공매 압력, 테마 집중도를 0~100으로 정규화 | CNN 명칭·가중치를 복제하지 않고 각 구성값·가중치·과거 percentile·정책 버전을 공개 |
| 테마 로테이션 | 흐름·종목 탐색 | 공식 업종 master + evidence-backed theme registry에 KIS 가격/거래대금/수급을 조인해 1/5/20일 변화와 시장폭 계산 | theme 구성종목 변경 이력 보존, 거래대금 추정을 실제 투자자 순매수로 표현 금지 |
| 실적·자본 이벤트 | 오늘·리서치 | DART 실적/유증/CB/BW/자사주, SEC 8-K/10-Q/10-K, Finnhub 무료 범위 또는 회사 IR 일정 | 예정과 실제 접수, 원 결정과 정정공시, 잠정과 확정을 구분 |
| ETF 자금 흐름 | 흐름 | 공식 상장좌수 변화 × NAV가 같은 기준시점에 있을 때 설정·환매 추정 | 개별 주식 수급과 구분하고 레버리지·인버스·커버드콜 제외 규칙 공개 |
| 변화 알림 | 각 탭 변화행 | 기존 로컬 notification/Telegram 표면에 `event_id` dedupe로 방향전환·신규 공시·일정 임박만 전달 | stale source는 발송 금지, 동일 event 재전송 금지, 주문 실행 문구 금지 |
| 과거 유사 국면 | 예보·흐름 | 저장된 PIT feature vector에서 현재 이전 시점만 대상으로 거리 계산 후 이후 1/5/20일 분포 표시 | 검색 시점 이후 feature 사용 금지, 표본 n과 거리 정의 공개 |

### 3.2 소비처별 사용 계약

| 소비처 | 사용하는 값 | 결과 |
|---|---|---|
| 데스크 UI | bundle feature·quality·evidence·LLM 전/후 점수 | 대표님이 실제 봇 판단 근거와 같은 내용을 확인 |
| LLM 브리핑/종목분석 | compact evidence rows와 기존 가격·재무·레벨 | 구조화 thesis, bounded score delta, counter-case, invalidation, abstain |
| 시장 스캔 | macro regime, policy/theme, flow, ownership, derivative positioning, linked assets | 종목 포함/제외 근거와 external-context score 생성 |
| 종목분석 | 스캔 시점에 고정한 bundle + DART/SEC/재무/차트 | 단기·스윙·코어 기간별 점수와 근거·반증 생성 |
| 후보 랭킹 | 기존 context score + calibrated external score + bounded LLM delta | 후보 순위와 calibrated probability 변경 |
| 관심목록 | 분석 완료 candidate의 점수·품질·도달성 | 자동 편입/유지/제거 reason과 bundle lineage 저장 |
| 포트폴리오 후보 | 분석 점수, 외부맥락, 중복노출, liquidity/risk, thesis | admission job 생성 또는 counterfactual job 기록 |
| 신규 진입·추가매수 | 승인 authority, coverage, invalidation, candidate-pinned bundle | allow/abstain, 우선순위, 기존 risk cap 안의 size multiplier |
| 포지션 관리 | 새 macro/policy/whale/flow 변화와 evidence-bound LLM | 위험 축소·추가매수 보류·thesis invalidation; 보호 청산은 항상 허용 |
| 학습·리플레이 | 모든 PIT bundle과 baseline/counterfactual decision | score/weight/cutoff calibration, authority 승격·롤백 판정 |

## 4. 공통 스키마

### 4.1 경제지표 이벤트

```json
{
  "schema": "macro_release.v1",
  "event_id": "US:BLS:CPI:2026-07",
  "kind": "CPI",
  "country": "US",
  "reference_period": "2026-07",
  "scheduled_at_utc": "2026-08-12T12:30:00Z",
  "released_at_utc": "2026-08-12T12:30:00Z",
  "actual": 2.7,
  "survey_consensus": 2.8,
  "model_nowcast": 2.73,
  "previous_initial": 2.9,
  "previous_revised": 3.0,
  "unit": "% YoY",
  "importance": "HIGH",
  "actual_source": "BLS",
  "consensus_source": "FAIRECONOMY_WEEKLY_EXPORT",
  "consensus_captured_at_utc": "2026-08-12T11:55:00Z",
  "source_url": "https://www.bls.gov/news.release/cpi.nr0.htm",
  "quality": "OFFICIAL_ACTUAL_SUPPLEMENTAL_CONSENSUS",
  "received_at_utc": "2026-08-12T12:30:21Z"
}
```

`surprise = actual - survey_consensus`, `revision = previous_revised - previous_initial`은 producer가 계산한다. 단위가 `% YoY`, `% MoM`, `thousand`, `index`로 다르면 각각 별도 행으로 저장하고 서로 나누지 않는다.

### 4.2 인물 원문

```json
{
  "schema": "public_figure_post.v1",
  "post_id": "fed:press:20260821-1",
  "person_id": "FEDERAL_RESERVE_BOARD",
  "display_name": "Federal Reserve Board",
  "account_type": "OFFICIAL_INSTITUTION",
  "verification": "DOMAIN_OWNED",
  "platform": "RSS",
  "published_at_utc": "2026-08-21T14:00:00Z",
  "collected_at_utc": "2026-08-21T14:04:00Z",
  "title": "원문 제목",
  "excerpt": "25단어 이하 발췌",
  "url": "https://www.federalreserve.gov/...",
  "mapped_symbols": ["SPY", "QQQ"],
  "mapped_assets": ["BTC", "ETH"],
  "claim": "원문에서 직접 확인되는 주장",
  "new_information": "직전 공식 입장과 달라진 점",
  "interpretation": "시장 영향 가설",
  "interpretation_status": "DERIVED_NOT_TRADE_SIGNAL"
}
```

### 4.3 주식 고래/소유 축

```json
{
  "schema": "stock_ownership_radar.v1",
  "symbol": "005930",
  "underlying_events": [],
  "derivative_proxy": {},
  "ownership_as_of": "2026-08-20",
  "proxy_as_of": "2026-08-21T09:00:00Z",
  "source_lag_note": "공시는 실제 거래 뒤 제출될 수 있음",
  "status": "OBSERVED"
}
```

`underlying_events`에는 `DART_INSIDER`, `DART_5PCT`, `DART_TREASURY`, `SEC_FORM4`, `SEC_13DG`, `SEC_13F`만 들어간다. Hyperliquid·Bybit 행은 `derivative_proxy` 아래에만 들어간다.

### 4.4 사후검증

```json
{
  "schema": "signal_scorecard.v1",
  "signal_id": "wallet-consensus:005930:20260821T090000Z",
  "issued_at_utc": "2026-08-21T09:00:00Z",
  "direction": "SHORT",
  "reference_price": 120000.0,
  "horizon_sessions": 3,
  "outcome_price": null,
  "outcome_status": "PENDING",
  "sample_policy_version": "wallet-consensus-policy.v1"
}
```

완료 표본과 미확정 표본을 분리하고 `n`, hit rate, Wilson 95% interval, 평균/중앙 수익률을 함께 표시한다. 청산 fill 하나를 거래 승리 하나로 세지 않는다.

### 4.5 전 소비처 공통 결정 feature bundle

```json
{
  "schema": "decision_feature_bundle.v1",
  "bundle_id": "KR:005930:20260821T000000Z:policy-1",
  "market": "KR",
  "symbol": "005930",
  "as_of_utc": "2026-08-21T00:00:00Z",
  "pit_cutoff_utc": "2026-08-21T00:00:00Z",
  "authority": "SHADOW_DECISION",
  "policy_version": "external-context-policy.v1",
  "coverage": 0.86,
  "quality_status": "USABLE",
  "features": {
    "macro": {"score": 0.25, "confidence": 0.70, "evidence_ids": ["US:BLS:CPI:2026-07"]},
    "ownership": {"score": 0.40, "confidence": 0.80, "evidence_ids": ["DART:005930:20260820:1"]},
    "derivative_positioning": {"score": -0.20, "confidence": 0.45, "evidence_ids": ["HL:xyz:SMSN:20260821T0000Z"]},
    "policy": {"score": 0.0, "confidence": 0.0, "evidence_ids": []},
    "flow": {"score": 0.35, "confidence": 0.75, "evidence_ids": ["KIS:005930:20260820"]},
    "linked_assets": {"score": 0.15, "confidence": 0.55, "evidence_ids": ["PAIR:005930:SOXX:20260820"]},
    "public_figures": {"score": null, "confidence": 0.0, "evidence_ids": []}
  },
  "llm_judgment": {
    "model": "local-model-id",
    "score_delta": 2.0,
    "max_abs_delta": 10.0,
    "abstain": false,
    "evidence_ids": ["US:BLS:CPI:2026-07", "KIS:005930:20260820"],
    "counter_case": "미 2년물·달러가 다시 상승하면 매크로 우호 해석 무효"
  },
  "aggregate": {
    "raw_score": 61.5,
    "calibrated_probability": 0.57,
    "score_without_llm": 59.5,
    "score_with_llm": 61.5
  },
  "decision_eligibility": {
    "scan": true,
    "analysis": true,
    "watchlist": true,
    "portfolio_candidate": false,
    "entry": false,
    "reason_codes": ["AUTHORITY_SHADOW_DECISION"]
  }
}
```

모든 score는 `[-1, 1]`, LLM delta는 `[-10, 10]`, 최종 candidate score는 `[0, 100]`으로 정규화한다. 상관된 입력을 중복 가산하지 않도록 `macro`, `flow`, `linked_assets` 내부 feature는 group별 shrinkage 후 한 표만 낸다. 화면, LLM, scanner, analysis, entry는 이 bundle을 각자 재계산하지 않고 같은 `bundle_id`를 인용한다.

### 4.6 권한 승격 계약

| authority | 실제 소비 | 주문 영향 |
|---|---|---|
| `OBSERVE_ONLY` | 화면·LLM context·feature 저장 | 없음 |
| `SHADOW_DECISION` | 스캔·분석·랭킹·관심/포트 counterfactual | 기존 결정과 나란히 기록, 실제 노출 변경 없음 |
| `PAPER_DECISION` | paper 후보·진입·관리 | paper/shadow 원장에만 영향 |
| `LIVE_DECISION` | live 스캔·랭킹·편입·신규 진입·추가매수 | 승인된 정책 버전만 영향; 보호 청산은 언제나 허용 |

승격 receipt에는 `feature_policy_version`, `training_cutoff`, `oos_start/end`, `sample_n`, `coverage`, `brier_or_calibration_error`, `net_expectancy`, `max_drawdown_delta`, `approved_at`, `rollback_version`을 저장한다. 기준 미달 축은 삭제하지 않고 낮은 authority로 계속 관측한다.

## 5. File Structure

### Stockbot-v3

- Create `us_trade/observe/providers/official_macro_releases.py`: BLS/Fed/BEA schedule·actual과 보조 forecast의 순수 parser/merge.
- Create `trade/infra/macro_release_store.py`: raw hash와 PIT event snapshot을 append-only SQLite로 저장.
- Create `trade/observe/providers/macro_interpretation.py`: surprise/revision/cross-asset 반응의 결정론 해석.
- Create `trade/observe/providers/public_figure_feed.py`: RSS/Bluesky/Mastodon/YouTube와 선택적 X 공식 API adapter.
- Create `trade/infra/public_figure_store.py`: 검증 계정·post dedupe·원문/해석 저장.
- Create `trade/observe/providers/stock_ownership_radar.py`: 등록 주식별 DART/SEC 원주 이벤트와 기존 HIP-3 proxy 조립.
- Create `trade/infra/signal_scorecard_store.py`: 예보·고래·인물 claim의 point-in-time 사후 결과.
- Create `trade/observe/providers/open_gap_forecast.py`: 다음 KOSPI 시가 분포와 calibration.
- Create `trade/observe/providers/linked_ideas.py`: 관계 registry 검증과 pair divergence.
- Create `trade/application/decision_feature_bundle.py`: 모든 외부 관측을 symbol/asset별 PIT feature와 authority로 조립하는 단일 생산자.
- Create `trade/application/external_context_policy.py`: feature group weight, coverage, calibrated cutoff, authority receipt를 읽는 결정론 정책.
- Create `config/public_figure_sources.json`: 공식성 근거가 있는 계정/피드 allowlist.
- Create `config/linked_asset_registry.json`: KR↔US·공급망·ETF 관계와 근거 URL.
- Modify `us_trade/observe/us_market_brief.py`: 공식 macro refresh와 내구 저장 호출.
- Modify `trade/application/refresh_desk_market_data.py`: 독립 축별 fail-soft refresh receipt.
- Modify `trade/infra/surface_export.py`: 새 section 화이트리스트 투영.
- Modify `dashboard/surface_reader.py`: honest blank/default contract.
- Modify `dashboard/templates/desk.html`: 브리핑 2차 탭과 상세 카드.
- Modify `trade/application/analysis_context.py`: LLM과 종목분석에 같은 bundle/evidence IDs 제공.
- Modify `trade/application/company_research_advisor.py`: 구조화 LLM judgment와 abstain 검증.
- Modify `trade/strategy/ranking/candidate_ranker.py`: calibrated external-context score를 candidate ranking에 합성.
- Modify `trade/application/produce_kr_company_analysis.py`: 종목 분석 section과 horizon score에 bundle 연결.
- Modify `trade/application/horizon_scoring.py`: 기간별 외부맥락 점수와 반증 조건 산출.
- Modify `trade/strategy/watchlist.py`: calibrated watchlist admission과 reason provenance.
- Modify `trade/application/portfolio_admission_jobs.py`: 분석 완료·score·risk 조건을 만족한 후보의 편입 job 생성.
- Modify `trade/entry/entry_decider.py`: authority/coverage/score/반증을 신규 진입 결정에 소비.
- Modify `trade/infra/runtime/observe_loop.py`와 `trade/infra/runtime/order_loop.py`: 동일 bundle을 shadow/live decision에 전달하고 기존 exit-allow 불변식 유지.

### Crypto

- Create `scripts/macro/fetch_macro_releases.py`: 같은 `macro_release.v1`을 crypto runtime SQLite에 저장.
- Create `scripts/social/fetch_public_figure_posts.py`: 코인 관련 공식 인물/기관 피드 저장.
- Create `00_auto_trade/src/auto_trade/infra/briefing_observations.py`: 두 SQLite store의 schema/atomic transaction.
- Create `00_auto_trade/src/auto_trade/observe/external_decision_features.py`: macro·인물·고래·flow를 코인 symbol별 bundle로 조립.
- Create `00_auto_trade/src/auto_trade/learn/external_feature_authority.py`: replay/shadow/paper/live 승격 receipt와 rollback.
- Modify `dashboard/crypto_reader.py`: macro actual/forecast/interpretation과 public figures read-only 투영.
- Modify `scripts/ops/desk_data.py`: 기존 일정/가이드와 실제 event snapshot 조립.
- Modify `scripts/ops/desk_ui.html`: 지표 해석/인물/고래/흐름 렌즈를 실제 데이터로 렌더.
- Modify `00_auto_trade/src/auto_trade/app/scan.py`: bundle을 symbol scan facts에 포함.
- Modify `00_auto_trade/src/auto_trade/strategy/confluence.py`: 외부맥락 feature group을 독립 evidence로 합성.
- Modify `00_auto_trade/src/auto_trade/scenario/arbiter.py`: weapon 후보 비교에 calibrated external score 사용.
- Modify `00_auto_trade/src/auto_trade/app/opportunity_gate.py`: authority와 mandatory coverage 검사.
- Modify `00_auto_trade/src/auto_trade/app/entry_service.py`: 승인된 bundle을 entry intent에 고정.
- Modify `00_auto_trade/src/auto_trade/risk/hazard_sizing_policy.py`: 공식 macro event risk를 신규 진입·추가매수 크기에 반영.
- Modify `00_auto_trade/src/auto_trade/manage/llm.py`: evidence-bound LLM judgment를 관리 판단의 bounded input으로 사용.
- Modify `00_auto_trade/src/auto_trade/learn/point_in_time.py`와 `replay/driver.py`: bundle replay와 look-ahead 검증.

## 6. Implementation Tasks

### Task 1: 공식 경제지표 수집과 발표 전 전망 스냅샷

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/us_trade/observe/providers/official_macro_releases.py`
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/macro_release_store.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/us_trade/observe/us_market_brief.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_official_macro_releases.py`

**Interfaces:**
- Consumes: BLS ICS/API, Fed calendar/RSS, BEA schedule/API, Cleveland Fed nowcast, Faireconomy weekly JSON.
- Produces: `collect_macro_releases(now: datetime, config: MacroSourceConfig) -> list[dict[str, Any]]`, `MacroReleaseStore.capture(rows, raw_receipts) -> None`, `MacroReleaseStore.latest(window_start, window_end) -> list[dict[str, Any]]`.

- [ ] **Step 1: Write parser and PIT merge tests**

```python
def test_official_actual_wins_without_erasing_pre_release_consensus():
    merged = merge_release_rows(
        official=[{"event_id": "US:BLS:CPI:2026-07", "actual": 2.7, "actual_source": "BLS"}],
        supplemental=[{"event_id": "US:BLS:CPI:2026-07", "survey_consensus": 2.8,
                       "consensus_captured_at_utc": "2026-08-12T11:55:00Z"}],
        release_time="2026-08-12T12:30:00Z",
    )
    assert merged[0]["actual"] == 2.7
    assert merged[0]["survey_consensus"] == 2.8
    assert merged[0]["quality"] == "OFFICIAL_ACTUAL_SUPPLEMENTAL_CONSENSUS"

def test_post_release_forecast_is_rejected():
    rows = merge_release_rows(
        official=[{"event_id": "US:BLS:CPI:2026-07", "actual": 2.7}],
        supplemental=[{"event_id": "US:BLS:CPI:2026-07", "survey_consensus": 2.7,
                       "consensus_captured_at_utc": "2026-08-12T12:31:00Z"}],
        release_time="2026-08-12T12:30:00Z",
    )
    assert rows[0]["survey_consensus"] is None
```

- [ ] **Step 2: Run the new test module and confirm it fails before implementation**

Run: `python -m pytest tests/unit/test_official_macro_releases.py -q`

Expected: collection failure because `official_macro_releases` does not exist.

- [ ] **Step 3: Implement strict source typing and event merge**

```python
SOURCE_TYPES = frozenset({
    "FACT", "SURVEY_CONSENSUS", "MODEL_NOWCAST", "DERIVED", "INTERPRETATION"
})

def merge_release_rows(official, supplemental, *, release_time):
    by_id = {str(r["event_id"]): dict(r) for r in official}
    for row in supplemental:
        event_id = str(row["event_id"])
        target = by_id.setdefault(event_id, {"event_id": event_id, "actual": None})
        captured = str(row.get("consensus_captured_at_utc") or "")
        target["survey_consensus"] = (
            row.get("survey_consensus") if captured and captured < release_time else None
        )
        target["consensus_captured_at_utc"] = captured or None
    for row in by_id.values():
        row["quality"] = (
            "OFFICIAL_ACTUAL_SUPPLEMENTAL_CONSENSUS"
            if row.get("actual") is not None and row.get("survey_consensus") is not None
            else "OFFICIAL_ONLY"
        )
    return sorted(by_id.values(), key=lambda r: (r.get("scheduled_at_utc") or "", r["event_id"]))
```

각 fetcher는 `fetch_fn` 주입, 15초 timeout, host allowlist, response-size cap, 스키마 검사, source별 error receipt를 가진다. Faireconomy export는 `forecast`와 `previous`만 읽고 `actual`은 버린다.

- [ ] **Step 4: Add append-only SQLite constraints**

```sql
CREATE TABLE macro_release_snapshots (
  event_id TEXT NOT NULL,
  captured_at_utc TEXT NOT NULL,
  source_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  raw_sha256 TEXT NOT NULL,
  PRIMARY KEY (event_id, captured_at_utc, source_type)
);
CREATE INDEX macro_release_event_time
ON macro_release_snapshots(event_id, captured_at_utc DESC);
```

동일 PK 재수집은 payload hash가 같을 때 no-op, hash가 다르면 새 `captured_at_utc` 행으로만 저장한다.

- [ ] **Step 5: Replace the FRED name matcher in the brief refresh**

`refresh_us_market_brief()`는 `collect_macro_releases()`를 호출하고 캐시의 `econ_calendar`에 정규화 행을 저장한다. FRED는 시계열/vintage에만 남기며 `fetch_us_econ_calendar()`는 새 경로를 모두 통과한 뒤 제거한다.

- [ ] **Step 6: Verify parser, store restart, missing-key, 429, malformed-ICS paths**

Run: `python -m pytest tests/unit/test_official_macro_releases.py tests/unit/test_us_market_brief.py -q`

Expected: all tests pass; missing BEA/FRED key leaves source-specific status and does not erase BLS/Fed rows.

### Task 2: 지표 해석과 발표 후 반응 타임라인

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/observe/providers/macro_interpretation.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/surface_export.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_macro_interpretation.py`

**Interfaces:**
- Consumes: `macro_release.v1`, 발표 전후 시장 bar snapshot.
- Produces: `interpret_macro_release(event, reactions) -> dict[str, Any]`, surface `macro_release_analysis.v1`.

- [ ] **Step 1: Write tests for surprise, revision, non-linear NFP, and missing consensus**

```python
def test_cpi_cooler_than_consensus_is_not_called_bullish_without_confirmation():
    out = interpret_macro_release(
        {"kind": "CORE_CPI_MOM", "actual": 0.2, "survey_consensus": 0.3,
         "previous_initial": 0.3, "previous_revised": 0.3, "unit": "% MoM"},
        {"US2Y": -7.0, "DXY": -0.35, "NQ": 0.8, "BTC": 1.1},
    )
    assert out["surprise"] == -0.1
    assert out["confirmation"] == "CONFIRMED_RISK_ON"
    assert "근원" in out["summary"]

def test_missing_consensus_yields_no_surprise_claim():
    out = interpret_macro_release({"kind": "CPI", "actual": 2.7}, {})
    assert out["surprise"] is None
    assert out["confirmation"] == "UNOBSERVED"
```

- [ ] **Step 2: Implement a versioned interpretation matrix**

```python
INTERPRETATION_POLICY_VERSION = "macro-interpretation.v1"
POLICY = {
    "CORE_CPI_MOM": {"lower_is_policy_easing": True, "confirm": ("US2Y", "DXY", "NQ", "BTC")},
    "NFP": {"lower_is_policy_easing": True, "nonlinear": True, "confirm": ("US2Y", "DXY", "NQ")},
    "UNEMPLOYMENT": {"lower_is_growth_positive": True, "nonlinear": True},
    "AVERAGE_HOURLY_EARNINGS_MOM": {"lower_is_policy_easing": True},
}
```

해석 결과는 `what_changed`, `surprise`, `revision`, `components`, `transmission`, `confirmation`, `counter_case`, `invalidates_at`, `policy_version`을 반환한다. consensus가 없으면 절대 `예상 상회/하회` 문장을 만들지 않는다.

- [ ] **Step 3: Capture reaction bars without fabricating unavailable rates**

이벤트별 T-5m, T+1m, T+5m, T+30m, T+120m 가격을 producer가 저장한다. US2Y intraday 공급자가 없으면 `US2Y=null`, `reaction_quality=PARTIAL_NO_INTRADAY_RATE`; 일간 Treasury/FRED 값으로 30분 반응을 대신하지 않는다.

- [ ] **Step 4: Project the analysis through the existing surface whitelist**

```python
section = {
    "schema": "macro_release_analysis.v1",
    "status": "OBSERVED" if rows else "EMPTY",
    "as_of": latest_received_at,
    "rows": rows,
    "blank_reason": None if rows else "발표 완료된 핵심 지표가 없습니다.",
}
```

- [ ] **Step 5: Verify all interpretation branches**

Run: `python -m pytest tests/unit/test_macro_interpretation.py tests/unit/test_us_market_brief.py -q`

Expected: pass; missing consensus, conflicting cross-asset reaction, revised previous, and stale reaction bars are distinguishable.

### Task 3: 검증된 인물·기관 원문 레이더

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/config/public_figure_sources.json`
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/observe/providers/public_figure_feed.py`
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/public_figure_store.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_public_figure_feed.py`

**Interfaces:**
- Consumes: versioned allowlist and official/public feed endpoints.
- Produces: `fetch_public_figure_posts(registry, since, fetch_fn) -> FeedReceipt`, `public_figure_posts.v1`.

- [ ] **Step 1: Seed only evidence-backed sources**

```json
{
  "schema": "public_figure_sources.v1",
  "sources": [
    {
      "person_id": "FEDERAL_RESERVE_BOARD",
      "display_name": "Federal Reserve Board",
      "platform": "RSS",
      "url": "https://www.federalreserve.gov/feeds/press_all.xml",
      "verification": "DOMAIN_OWNED",
      "evidence_url": "https://www.federalreserve.gov/feeds/feeds.htm",
      "markets": ["US_STOCK", "CRYPTO"]
    }
  ]
}
```

개인 계정은 해당 인물의 공식 도메인이 계정 전체 주소를 링크하거나 그 계정이 공식 도메인을 역링크한 증거가 있을 때만 추가한다.

- [ ] **Step 2: Write tests for dedupe, URL allowlist, identity evidence, and 25-word excerpt**

```python
def test_unverified_display_name_is_rejected():
    receipt = fetch_public_figure_posts(
        [{"display_name": "Famous CEO", "verification": "DISPLAY_NAME_ONLY",
          "platform": "BLUESKY", "url": "https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed"}],
        since="2026-08-20T00:00:00Z", fetch_fn=lambda *_: {"feed": []},
    )
    assert receipt.posts == ()
    assert receipt.errors[0].code == "UNVERIFIED_IDENTITY"
```

- [ ] **Step 3: Implement adapters with one normalized parser boundary**

지원 adapter는 `RSS`, `BLUESKY_PUBLIC`, `MASTODON_PUBLIC`, `YOUTUBE_ATOM`, `X_OFFICIAL`이다. `X_OFFICIAL`은 bearer와 read budget이 둘 다 설정된 경우에만 활성화하고 그렇지 않으면 `UNAVAILABLE_REQUIRES_X_API`를 반환한다. 어떤 adapter도 HTML 로그인 페이지나 쿠키를 받지 않는다.

- [ ] **Step 4: Store raw claim separately from derived interpretation**

```sql
CREATE TABLE public_figure_posts (
  post_id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL,
  published_at_utc TEXT NOT NULL,
  collected_at_utc TEXT NOT NULL,
  source_url TEXT NOT NULL,
  raw_title TEXT,
  raw_excerpt TEXT,
  raw_sha256 TEXT NOT NULL,
  mapped_symbols_json TEXT NOT NULL,
  interpretation_json TEXT
);
```

LLM/규칙 해석 실패는 원문 행을 지우지 않으며 `interpretation_json=null`로 남긴다.

- [ ] **Step 5: Verify feeds without external writes**

Run: `python -m pytest tests/unit/test_public_figure_feed.py -q`

Expected: pass; duplicate IDs no-op, invalid schemes rejected, unverified identity rejected, X credential absence honest.

### Task 4: 등록 주식 원주 고래와 파생 프록시 분리

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/observe/providers/stock_ownership_radar.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/observe/providers/stock_whale_positions.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/surface_export.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_stock_ownership_radar.py`

**Interfaces:**
- Consumes: active watchlist symbols, existing DART governance providers, SEC submissions, `StockWhalePositionProvider.snapshot()`.
- Produces: `build_stock_ownership_radar(registered_rows, dart, sec, derivative) -> dict` with schema `stock_ownership_radar.v1`.

- [ ] **Step 1: Write separation and symbol-scope tests**

```python
def test_registered_stock_radar_never_places_crypto_in_stock_brief():
    out = build_stock_ownership_radar(
        [{"symbol": "005930", "name": "삼성전자"}],
        dart=[{"symbol": "005930", "event_type": "DART_5PCT"}], sec=[],
        derivative={"rows": [{"symbol": "005930", "linked_asset": "xyz:SMSN"},
                             {"symbol": "BTC", "linked_asset": "BTC"}]},
    )
    assert [r["symbol"] for r in out["rows"]] == ["005930"]
    assert out["rows"][0]["underlying_events"][0]["event_type"] == "DART_5PCT"
    assert out["rows"][0]["derivative_proxy"]["linked_asset"] == "xyz:SMSN"
```

- [ ] **Step 2: Normalize disclosure timing and rights**

각 event는 `trade_date`, `filing_date`, `effective_date`, `reported_shares`, `reported_ratio`, `delta_shares`, `delta_ratio_pp`, `source_url`, `lag_days`, `ownership_rights=true`를 가진다. 13F는 분기말과 제출일을 동시에 표시한다.

- [ ] **Step 3: Preserve derivative semantics**

HIP-3와 Bybit perp는 `ownership_rights=false`, `product_kind=EQUITY_PERPETUAL`, `proxy_basis_status`, `mark_oracle_spread`, `session=EXTERNAL|INTERNAL`을 가진다. xStocks는 `BACKED_EQUITY_TOKEN_SPOT`으로 별도 행이며 직접 주주권·의결권·배당 청구권 없음 문구를 고정한다.

- [ ] **Step 4: Publish a new section instead of overloading positions**

`surface_export.py` top-level에 `stock_ownership_radar`를 추가하고 기존 `positions`와 `kr_night_live`에는 넣지 않는다. `external_position_consensus`는 파생 세부 호환 계약으로 유지한다.

- [ ] **Step 5: Verify DART/SEC empty, delayed, and proxy-unmapped paths**

Run: `python -m pytest tests/unit/test_stock_ownership_radar.py tests/unit/test_stock_whale_positions.py tests/unit/test_tokenized_markets.py -q`

Expected: pass; unregistered BTC absent, NAVER unmapped shown, disclosure lag visible, provider failure not zero holdings.

### Task 5: 고래·예보 사후검증 원장

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/signal_scorecard_store.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_signal_scorecard_store.py`

**Interfaces:**
- Consumes: issued signal snapshot and point-in-time close series.
- Produces: `record_signal`, `settle_due_signals`, `summarize(policy_version, horizon)`.

- [ ] **Step 1: Write tests that prevent look-ahead and fill-count win inflation**

```python
def test_future_close_cannot_settle_before_target_session(tmp_path):
    store = SignalScorecardStore(tmp_path / "scorecard.sqlite3")
    store.record_signal(signal_id="s1", issued_session="20260821", direction="LONG",
                        reference_price=100.0, horizon_sessions=3, policy_version="p1")
    store.settle_due_signals({"20260822": 110.0})
    assert store.get("s1")["outcome_status"] == "PENDING"

def test_summary_counts_one_signal_not_partial_fills(tmp_path):
    store = SignalScorecardStore(tmp_path / "scorecard.sqlite3")
    store.record_signal(signal_id="s1", issued_session="20260821", direction="LONG",
                        reference_price=100.0, horizon_sessions=1, policy_version="p1")
    store.settle_due_signals({"20260822": 101.0})
    assert store.summarize("p1", 1)["n"] == 1
```

- [ ] **Step 2: Implement immutable issuance and session-exact settlement**

동일 `signal_id` 재기록은 원문 hash가 같을 때 no-op이고 다르면 오류다. 휴장일은 KRX/NYSE session calendar의 n번째 실제 거래일로 이동하며 달력 날짜를 더하지 않는다.

- [ ] **Step 3: Implement Wilson interval and pending separation**

```python
def wilson95(wins: int, n: int) -> tuple[float | None, float | None]:
    if n <= 0:
        return None, None
    z = 1.959963984540054
    p = wins / n
    den = 1 + z * z / n
    center = (p + z * z / (2 * n)) / den
    half = z * ((p * (1 - p) / n + z * z / (4 * n * n)) ** 0.5) / den
    return center - half, center + half
```

- [ ] **Step 4: Verify restart and duplicate settlement**

Run: `python -m pytest tests/unit/test_signal_scorecard_store.py -q`

Expected: pass; restart retains pending rows and repeated settlement is idempotent.

### Task 6: 대표주와 다음 KOSPI 시가 예보

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/observe/providers/open_gap_forecast.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/observe/providers/tokenized_markets.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_open_gap_forecast.py`

**Interfaces:**
- Consumes: last official KOSPI close, KORU, NQ, S&P 500, USD/KRW, Samsung/SK Hynix normalized proxy returns, freshness/quality.
- Produces: `OpenGapModel(weights: Mapping[str, float], intercept: float, residual_q20: float, residual_q80: float, training_end_session: str, n_train: int)`, `forecast_next_open(inputs, model) -> open_gap_forecast.v1` and walk-forward scorecard.

- [ ] **Step 1: Write tests for product normalization and outlier exclusion**

```python
def test_gap_forecast_drops_stale_and_extreme_proxy_inputs():
    model = OpenGapModel(weights={"KORU": 0.25, "NQ": 0.4, "SMSN": 0.1},
                         intercept=0.0, residual_q20=-0.4, residual_q80=0.5,
                         training_end_session="20260820", n_train=120)
    out = forecast_next_open({
        "KORU": {"return_pct": 3.0, "age_s": 60, "quality": "OK"},
        "NQ": {"return_pct": 0.4, "age_s": 60, "quality": "OK"},
        "SMSN": {"return_pct": 80.0, "age_s": 60, "quality": "THIN_BOOK"},
    }, model)
    assert "SMSN" in out["excluded_inputs"]
    assert out["status"] == "OBSERVED"
```

- [ ] **Step 2: Normalize before modeling**

KORU는 3배 레버리지 환산을 별도 feature로 저장하고 단순히 항상 3으로 나눈 값을 사실처럼 표시하지 않는다. 한국주 프록시는 마지막 KRX 종가를 USD/KRW로 환산한 기준과 `underlying_multiplier`를 적용한 뒤 basis가 허용 범위를 벗어나면 제외한다.

- [ ] **Step 3: Fit only walk-forward historical windows**

첫 모델은 ridge 회귀로 gap 중앙값을 예측하고 residual quantile로 20/80% 구간을 만든다. 학습 시점 뒤 데이터는 feature scaling에도 사용하지 않는다. 완료 거래일 60개 미만이면 `status=INSUFFICIENT_SAMPLE`이며 방향 확률을 표시하지 않는다.

- [ ] **Step 4: Publish inputs and calibration beside the forecast**

`forecast_pct`, `interval_low`, `interval_high`, `prob_gap_up`, `inputs_used`, `excluded_inputs`, `training_end_session`, `n_train`, `walk_forward_mae`, `direction_hit_rate`, `model_version`을 화면에 전달한다.

- [ ] **Step 5: Verify determinism and missing-majority behavior**

Run: `python -m pytest tests/unit/test_open_gap_forecast.py tests/unit/test_tokenized_markets.py -q`

Expected: pass; fewer than two healthy independent input groups yields `UNAVAILABLE_INSUFFICIENT_INPUTS`.

### Task 7: 연계 아이디어·흐름 분석·종목 탐색

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/config/linked_asset_registry.json`
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/observe/providers/linked_ideas.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/surface_export.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/dashboard/templates/desk.html`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_linked_ideas.py`

**Interfaces:**
- Consumes: evidence-backed relation registry, KIS/US close series, valuation, KIS flow, existing candidates.
- Produces: `linked_ideas.v1`, `market_flow_analysis.v1`, explorer filters.

- [ ] **Step 1: Store relationships as evidence, not inferred truth**

```json
{
  "schema": "linked_asset_registry.v1",
  "relations": [
    {
      "relation_id": "005930-NVDA-SEMI_DEMAND",
      "kr_symbol": "005930",
      "linked_symbol": "NVDA",
      "relation_type": "INDUSTRY_DEMAND_PROXY",
      "label": "반도체 수요 연계",
      "evidence_url": null,
      "verified_at": null,
      "status": "DISABLED_NO_PRIMARY_EVIDENCE"
    }
  ]
}
```

실제 활성 행은 회사 IR, 사업보고서, ETF 구성종목, 공식 산업 분류 같은 1차 근거 URL과 검증일이 있어야 한다. 위 예시는 검증 없는 관계가 비활성으로 남는 계약 테스트용이다.

- [ ] **Step 2: Write point-in-time pair tests**

```python
def test_disabled_relation_never_reaches_surface():
    registry = {"schema": "linked_asset_registry.v1", "relations": [{
        "relation_id": "005930-NVDA-SEMI_DEMAND", "kr_symbol": "005930",
        "linked_symbol": "NVDA", "relation_type": "INDUSTRY_DEMAND_PROXY",
        "evidence_url": None, "verified_at": None, "status": "DISABLED_NO_PRIMARY_EVIDENCE",
    }]}
    assert build_linked_ideas(registry, series={})["rows"] == []

def test_pair_divergence_uses_only_common_closed_sessions():
    row = pair_divergence(kr=[("20260819", 100), ("20260820", 102)],
                          linked=[("20260820", 50), ("20260821", 80)])
    assert row["common_sessions"] == 1
    assert row["zscore"] is None
```

- [ ] **Step 3: Build flow features from existing official producers**

`market_flow_analysis.v1`은 외인/기관/개인의 1·5·20일 누적, 동반 순매수, 연속 부호, 상승/하락 종목수, 상위 10종목 거래대금 집중도, ECOS 변화, 관세청 잠정 수출, DART/SEC event count를 전달한다. ETF 설정·환매는 공식 상장좌수와 NAV가 둘 다 있을 때만 `DERIVED_ESTIMATE`로 추가한다.

같은 task에서 `market_sentiment_composite.v1`을 추가한다. 입력은 지수 모멘텀, 수급, 시장폭, 고점 대비 위치, 변동성, 공매 압력, 테마 집중도 7개로 고정하고 각 raw 값, percentile, 0~100 component, weight, 정책 버전을 모두 내보낸다. `policy_radar.v1`은 공식 보도자료와 evidence-backed 정책↔테마 registry만 사용하며 keyword-only 연결을 `POSSIBLE_IMPACT`로 낮춘다.

- [ ] **Step 4: Add explorer filters without live network search**

종목 탐색은 기존 로컬 universe/candidates/company-analysis에 `market`, `sector`, `foreign_streak_min`, `institution_streak_min`, `disclosure_type`, `quality_status`, `has_derivative_proxy` 필터를 적용한다. 검색 입력 시 KIS나 외부 사이트를 새로 호출하지 않는다.

theme registry 변경은 effective date가 있는 새 revision으로 저장하고 과거 revision을 덮어쓰지 않는다. 테마 로테이션은 1/5/20일 수익률, 거래대금 비중, 상승 종목 비율, 외인/기관 누적을 별도 열로 내며 이들을 하나의 익명 점수로만 축약하지 않는다.

- [ ] **Step 5: Verify linked/flow/explorer surfaces**

Run: `python -m pytest tests/unit/test_linked_ideas.py tests/unit/test_company_analysis.py -q`

Expected: pass; unmatched session, disabled relation, stale flow, provisional/final distinction covered.

### Task 8: 리서치 라운지

**Files:**
- Modify: `C:/Users/ddolm/orca/stockbot-v3/dashboard/templates/desk.html`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/dashboard/broker_report_reader.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/application/broker_report_intake.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_desk_brain_library.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_broker_report_intake.py`

**Interfaces:**
- Consumes: local PDF metadata, DART/SEC/IR URLs, existing company research facts.
- Produces: `research_lounge.v1` with source type, title, symbols, published_at, excerpt, source_url, local_document_id, summary provenance.

- [ ] **Step 1: Confirm the current library still has one reader and one intake writer**

Run: `rg -n "reports/library|brokerReportCard|report.*inbox" dashboard trade tests`

Expected: `dashboard/broker_report_reader.py` owns projection and `trade/application/broker_report_intake.py` owns ingestion; if another writer has appeared, stop this task and consolidate ownership before adding fields.

- [ ] **Step 2: Add provenance tests to that owner**

```python
def test_paid_report_body_is_not_exported():
    row = project_research_item({"license": "LOCAL_ONLY", "body": "full text",
                                 "title": "리포트", "local_document_id": "doc-1"})
    assert "body" not in row
    assert row["local_document_id"] == "doc-1"
```

- [ ] **Step 3: Implement source-safe projection**

허용 필드는 `title`, `source_type`, `publisher`, `published_at`, `symbols`, `themes`, `source_url`, `local_document_id`, `excerpt`, `summary`, `summary_model`, `summary_created_at`, `license`다. `license=LOCAL_ONLY`면 URL 또는 local id만 내보내며 본문은 surface에 넣지 않는다.

- [ ] **Step 4: Render dense filters and source links**

리서치 라운지는 카드 포스터 대신 날짜 역순 표와 `공시/IR/로컬리포트/자체가이드`, 종목, 테마 필터를 쓴다. 요약은 `AI/규칙 해석` 배지를 붙이고 원문 제목과 섞지 않는다.

- [ ] **Step 5: Run the discovered report tests and dashboard smoke tests**

Run: `python -m pytest tests/unit/test_desk_brain_library.py tests/unit/test_broker_report_intake.py tests/unit/test_broker_report_routes.py -q`

Expected: all tests pass and exported JSON contains no report body.

### Task 9: 주식 데스크 브리핑 렌즈 배선

**Files:**
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/application/refresh_desk_market_data.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/surface_export.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/dashboard/surface_reader.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/dashboard/templates/desk.html`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_refresh_desk_market_data.py`

**Interfaces:**
- Consumes: Tasks 1–8 section contracts.
- Produces: stock briefing lenses `today`, `macro`, `people`, `whales`, `flagships`, `forecast`, `research`, `links`, `flow`, `explore`.

- [ ] **Step 1: Add coordinator isolation tests**

```python
def test_social_failure_does_not_suppress_macro_or_ownership(monkeypatch, tmp_path):
    subject = importlib.import_module("trade.application.refresh_desk_market_data")
    now = datetime(2026, 8, 21, 0, 0, tzinfo=UTC)
    settings = Settings({}, "test")
    monkeypatch.setattr(subject, "refresh_us_market_brief", lambda *_a, **_k: None)
    monkeypatch.setattr(subject, "refresh_kr_earnings_calendar", lambda *_a, **_k: None)
    monkeypatch.setattr(subject, "refresh_public_figures",
                        lambda *_a, **_k: (_ for _ in ()).throw(RuntimeError("feed failed")))
    monkeypatch.setattr(subject, "refresh_official_macro", lambda *_a, **_k: None)
    monkeypatch.setattr(subject, "refresh_stock_ownership", lambda *_a, **_k: None)
    receipt = subject.refresh_desk_market_data(
        settings, state_dir=tmp_path, earnings_symbols=["005930"], now=now,
        market_context_refresh=lambda _cutoff: None,
    )
    assert "public_figures" in receipt.attempted
    assert "official_macro" in receipt.attempted
    assert "stock_ownership" in receipt.attempted
    assert receipt.failures["public_figures"] == "RuntimeError: feed failed"
```

- [ ] **Step 2: Add each source as an isolated refresh receipt axis**

축 이름은 `official_macro`, `macro_reactions`, `public_figures`, `stock_ownership`, `open_gap_forecast`, `linked_ideas`, `market_flow`로 고정한다. 한 축의 예외가 다음 축 또는 surface export를 막지 않는다.

- [ ] **Step 3: Add honest defaults in SurfaceReader**

각 새 section default는 `schema`, `status=UNAVAILABLE`, `rows=[]`, `as_of=null`, `error=null`, `blank_reason="생산자 스냅샷 없음"`을 가진다. `rows=[]`만 반환하는 default를 만들지 않는다.

- [ ] **Step 4: Render source-aware tabs**

지표 해석은 `실제/설문예상/모델전망/이전/수정`, `서프라이즈`, `전파경로`, `30분 반응`, `반대해석` 순서다. 인물은 원문 링크·작성시각·수집시각·검증유형을 표시한다. 고래는 `원주 공시`와 `파생 프록시` 표를 분리한다. 대표주·예보는 원주 기준과 모델 성적을 함께 표시한다.

- [ ] **Step 5: Add XSS and stale-state tests**

URL은 `https://` allowlist만 anchor로 만들고 텍스트는 기존 `esc()`를 통과시킨다. stale section은 최근 성공값을 유지하되 `STALE` 배너와 age를 표시한다.

- [ ] **Step 6: Verify stock surface and UI contract**

Run: `python -m pytest tests/unit/test_refresh_desk_market_data.py tests/unit/test_us_market_brief.py tests/unit/test_stock_ownership_radar.py -q`

Expected: pass; stock briefing JSON contains no BTC/ETH whale rows and no secret-like keys.

### Task 10: 코인 macro 실제값·인물 원문 생산자

**Files:**
- Create: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/infra/briefing_observations.py`
- Create: `C:/Users/ddolm/orca/crypto/scripts/macro/fetch_macro_releases.py`
- Create: `C:/Users/ddolm/orca/crypto/scripts/social/fetch_public_figure_posts.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/test_briefing_observations.py`

**Interfaces:**
- Consumes: same external source contracts as Tasks 1 and 3, without importing stockbot-v3.
- Produces: `macro_releases.sqlite3`, `public_figure_posts.sqlite3` under crypto runtime data dir.

- [ ] **Step 1: Write schema compatibility and read-only separation tests**

```python
def test_crypto_macro_row_matches_shared_json_contract(tmp_path):
    store = BriefingObservationStore(tmp_path / "macro_releases.sqlite3")
    store.capture_macro({
        "schema": "macro_release.v1", "event_id": "US:BLS:CPI:2026-07",
        "actual": 2.7, "actual_source": "BLS",
        "received_at_utc": "2026-08-12T12:30:21Z",
    })
    row = store.latest_macro()[0]
    assert row["schema"] == "macro_release.v1"
    assert row["actual_source"] == "BLS"

def test_briefing_store_has_no_order_tables(tmp_path):
    store = BriefingObservationStore(tmp_path / "brief.sqlite3")
    assert not any("order" in name.lower() for name in store.table_names())
```

- [ ] **Step 2: Implement two observation-only stores**

SQLite 연결은 WAL, busy timeout, transaction commit을 쓰며 trading runtime DB를 열지 않는다. 실패 시 기존 마지막 성공을 보존하고 CLI exit code는 전체 소스 실패일 때만 1이다.

- [ ] **Step 3: Reconcile the official schedule with the trading hazard calendar**

공식 일정과 `auto_trade.observe.macro_calendar`를 `event_id`, 발표시각, publisher로 대조한다. 일치한 공식 행은 `EventWindowPublisher`의 live schedule input으로 승격할 수 있고, 불일치는 `SCHEDULE_MISMATCH`로 신규 진입을 보수화하면서 수동 상수보다 최신이라는 이유만으로 자동 덮지 않는다. 변경된 일정은 replay에서 과거 event window, entry count, 비용후 성과, missed-hazard를 비교한 authority receipt가 있어야 `PAPER_DECISION`과 `LIVE_DECISION`에 참여한다.

- [ ] **Step 4: Verify CLI fixtures and restart behavior**

Run: `python -m pytest tests/test_briefing_observations.py -q`

Expected: pass; malformed public feed leaves prior rows intact and no order/runtime state table is touched.

### Task 11: 코인 브리핑 실제 렌즈 배선

**Files:**
- Modify: `C:/Users/ddolm/orca/crypto/dashboard/crypto_reader.py`
- Modify: `C:/Users/ddolm/orca/crypto/scripts/ops/desk_data.py`
- Modify: `C:/Users/ddolm/orca/crypto/scripts/ops/desk_ui.html`
- Test: `C:/Users/ddolm/orca/crypto/tests/test_crypto_dashboard_app.py`

**Interfaces:**
- Consumes: Task 10 stores, existing `CALENDAR_GUIDE`, existing Hyperliquid cohort.
- Produces: crypto lenses `today`, `macro`, `people`, `whales`, `flow`.

- [ ] **Step 1: Add reader tests for actual/consensus/model separation**

```python
def test_crypto_macro_does_not_call_model_nowcast_consensus(tmp_path, monkeypatch):
    path = tmp_path / "macro_releases.sqlite3"
    store = BriefingObservationStore(path)
    store.capture_macro({
        "schema": "macro_release.v1", "event_id": "US:BLS:CPI:2026-07",
        "actual": 2.7, "survey_consensus": None, "model_nowcast": 2.73,
        "actual_source": "BLS", "received_at_utc": "2026-08-12T12:30:21Z",
    })
    monkeypatch.setenv("CRYPTO_V3_MACRO_RELEASE_DB", str(path))
    row = _read_macro_releases()["rows"][0]
    assert row["survey_consensus"] is None
    assert row["model_nowcast"] == 2.73
```

- [ ] **Step 2: Extend calendar rows without changing EventWindow decisions**

`desk_data._calendar()`는 로컬 schedule과 외부 release snapshot을 `event_id`로 결합해 실제·예상·이전·source를 표시한다. 불일치 시 브리핑에 `SCHEDULE_MISMATCH`를 보여주되 trading schedule을 조용히 덮지 않는다.

- [ ] **Step 3: Render useful interpretation instead of glossary-only text**

각 발표 카드는 실제 surprise, revision, 세부지표, BTC/ETH/NQ/DXY 반응, 확인된 방향, 반대 시나리오, 데이터 결측을 표시한다. 발표 전 카드는 survey와 model nowcast를 나란히 두고 서로 다른 배지를 쓴다.

- [ ] **Step 4: Render verified people and preserve crypto whale scope**

인물 탭은 코인/정책 매핑이 있는 posts만 표시한다. 고래 탭은 기존 Hyperliquid coin cohort만 쓰며 삼성전자/SKHX 같은 주식연동 asset은 코인 기본 고래표에서 제외하거나 `HIP3_EQUITY` 필터 아래에만 둔다.

- [ ] **Step 5: Verify frontend contract and scope**

Run: `python -m pytest tests/test_crypto_dashboard_app.py tests/test_hyperliquid_dashboard.py -q`

Expected: pass; glossary-only fallback remains honest, real rows show provenance, stock ownership events never enter crypto response.

### Task 12: 스케줄러·운영 상태·비밀값·라이선스 가드

**Files:**
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/runner.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/scripts/ops/stock_analysis_worker.py`
- Modify: `C:/Users/ddolm/orca/crypto/scripts/ops/crypto_desk.py`
- Modify: the existing surface source-health sections in both readers; do not create a new admin app.
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_refresh_desk_market_data.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_stock_analysis_worker_surface.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/test_windows_desktop.py`

**Interfaces:**
- Consumes: Tasks 1–11 CLIs/providers.
- Produces: periodic collection, per-source health, no credential leakage.

- [ ] **Step 1: Reconfirm the scheduler owners before editing**

Run in stockbot-v3: `rg -n "refresh_desk_market_data|surface_snapshot|schtasks|daemon" trade scripts dashboard tests`

Run in crypto: `rg -n "fetch_social_feed|desk_data|schtasks|daemon" scripts dashboard tests`

Expected: stock refresh remains owned by `refresh_desk_market_data()` as invoked from runner/analysis worker, and crypto desktop auxiliary refresh remains owned by `scripts/ops/crypto_desk.py`; no second scheduler is introduced.

- [ ] **Step 2: Set bounded schedules**

공식기관 RSS 5분, public figures 10분, Hyperliquid positions 15분, Bybit 5분, BLS/Fed/BEA schedule 일 1회, event actual은 발표창 30초→60초→120초 backoff, DART list 5분, typed ownership 일 1회, SEC 10분, ECOS/관세청 일 1회로 고정한다. 동일 host 429는 `Retry-After`를 지킨다.

- [ ] **Step 3: Add source health fields**

```json
{
  "source": "BLS",
  "status": "OK",
  "last_attempt_at": "2026-08-21T00:00:00Z",
  "last_success_at": "2026-08-21T00:00:00Z",
  "row_count": 12,
  "age_s": 30,
  "error_code": null,
  "next_retry_at": null
}
```

- [ ] **Step 4: Scan snapshots for secret keys**

금지 key 정규식은 `api[_-]?key|secret|token|authorization|account_no|bearer`다. source URL query에 key가 들어가는 ECOS/OpenDART는 저장 전에 query를 제거한다.

- [ ] **Step 5: Run discovered scheduler/redaction tests plus static scans**

Run: `rg -n -i "api[_-]?key|secret|authorization|bearer" data/observe data/auto_trade_runtime -g "*.json" -g "*.sqlite3"`

Expected: JSON/텍스트 snapshot에서 matches 0; SQLite는 별도 테스트가 column/value allowlist를 검증한다.

### Task 13: 데이터·UI 1차 통합·실데이터 smoke 검증

**Files:**
- Modify only files already named in Tasks 1–12 when verification exposes a contract defect.
- Test: both repositories' targeted test suites.

**Interfaces:**
- Consumes: Tasks 1–12의 수집·저장·surface·UI.
- Produces: 판단 연결 전 데이터-plane readiness evidence와 source coverage receipt.

- [ ] **Step 1: Run stock unit suites**

Run:

```powershell
cd C:\Users\ddolm\orca\stockbot-v3
python -m pytest tests/unit/test_official_macro_releases.py tests/unit/test_macro_interpretation.py tests/unit/test_public_figure_feed.py tests/unit/test_stock_ownership_radar.py tests/unit/test_stock_whale_positions.py tests/unit/test_tokenized_markets.py tests/unit/test_open_gap_forecast.py tests/unit/test_linked_ideas.py tests/unit/test_refresh_desk_market_data.py tests/unit/test_us_market_brief.py -q
```

Expected: all tests pass.

- [ ] **Step 2: Run crypto targeted suites**

Run:

```powershell
cd C:\Users\ddolm\orca\crypto
python -m pytest tests/test_briefing_observations.py tests/test_crypto_dashboard_app.py tests/test_hyperliquid_dashboard.py -q
```

Expected: all tests pass.

- [ ] **Step 3: Run read-only live probes with persistence redirected to temp directories**

Stock probe는 temp `state_dir`에 BLS/Fed/BEA, DART 삼성전자, SEC AAPL, Hyperliquid 24-wallet, Bybit catalog를 한 번씩 수집한다. Crypto probe는 temp DB에 macro와 public feeds를 한 번씩 쓴다. KIS/ECOS/관세청은 기존 provider의 read-only fetch만 사용하며 주문 client를 조립하지 않는다.

- [ ] **Step 4: Verify UI payload semantics**

주식 payload assertion:

```python
registered_symbols = {"005930", "000660"}
assert all(row["symbol"] in registered_symbols for row in surface["stock_ownership_radar"]["rows"])
assert not any(row.get("linked_asset") in {"BTC", "ETH"}
               for row in surface["stock_ownership_radar"]["rows"])
```

코인 payload assertion:

```python
assert all("DART_" not in json.dumps(row)
           for row in crypto_state["market_brief"]["whales"]["rows"])
```

- [ ] **Step 5: Browser smoke**

주식과 코인 데스크를 각각 로컬에서 열어 `오늘`, `지표 해석`, `인물`, `고래`, `대표주/예보`, `흐름`을 전환한다. 네트워크 패널에서 브라우저가 BLS/Fed/SEC/DART/Hyperliquid/Bybit/X를 직접 호출하지 않고 로컬 API만 호출하는지 확인한다.

- [ ] **Step 6: Record final source coverage**

각 source는 `LIVE_OK`, `FIXTURE_ONLY`, `MISSING_CREDENTIAL`, `BLOCKED_LICENSE`, `UNAVAILABLE` 중 하나와 확인시각을 가진다. `FIXTURE_ONLY`를 완료로 세지 않는다.

### Task 14: 주식 공통 decision feature bundle과 권한 정책

**Files:**
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/application/decision_feature_bundle.py`
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/application/external_context_policy.py`
- Create: `C:/Users/ddolm/orca/stockbot-v3/config/external_context_policy.json`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_decision_feature_bundle.py`

**Interfaces:**
- Consumes: Tasks 1–8의 PIT macro, ownership, derivative, public-figure, policy, flow, linked rows와 `pit_cutoff_utc`.
- Produces: `FeatureAuthority`, `DecisionFeature`, `DecisionFeatureBundle`, `build_decision_feature_bundle(symbol, market, pit_cutoff, sources, policy) -> DecisionFeatureBundle`, `evaluate_eligibility(bundle) -> DecisionEligibility`.

- [ ] **Step 1: Write PIT, stale, coverage, and authority tests**

```python
def test_bundle_rejects_evidence_received_after_cutoff():
    bundle = build_decision_feature_bundle(
        symbol="005930", market="KR", pit_cutoff="2026-08-21T00:00:00Z",
        sources={"flow": [{"received_at_utc": "2026-08-21T00:00:01Z", "score": 0.8}]},
        policy=policy(authority="SHADOW_DECISION"),
    )
    assert bundle.features["flow"].score is None
    assert bundle.quality_status == "INSUFFICIENT_COVERAGE"

def test_live_entry_is_false_when_policy_authority_is_shadow():
    bundle = usable_bundle(authority="SHADOW_DECISION", coverage=1.0)
    assert evaluate_eligibility(bundle).scan is True
    assert evaluate_eligibility(bundle).entry is False
    assert "AUTHORITY_SHADOW_DECISION" in evaluate_eligibility(bundle).reason_codes
```

- [ ] **Step 2: Run the new test module before implementation**

Run: `python -m pytest tests/unit/test_decision_feature_bundle.py -q`

Expected: collection failure because `decision_feature_bundle` does not exist.

- [ ] **Step 3: Implement typed features and authority**

```python
class FeatureAuthority(str, Enum):
    OBSERVE_ONLY = "OBSERVE_ONLY"
    SHADOW_DECISION = "SHADOW_DECISION"
    PAPER_DECISION = "PAPER_DECISION"
    LIVE_DECISION = "LIVE_DECISION"

@dataclass(frozen=True)
class DecisionFeature:
    group: str
    score: float | None
    confidence: float
    evidence_ids: tuple[str, ...]
    status: str
    as_of_utc: str | None

@dataclass(frozen=True)
class DecisionFeatureBundle:
    bundle_id: str
    market: str
    symbol: str
    pit_cutoff_utc: str
    authority: FeatureAuthority
    policy_version: str
    coverage: float
    quality_status: str
    features: Mapping[str, DecisionFeature]
    aggregate_score: float | None
    calibrated_probability: float | None
```

score는 finite `[-1, 1]`, confidence/coverage는 `[0, 1]`, evidence ID는 source store에 실제 존재해야 한다. cutoff 뒤 수신행, stale 행, symbol mapping이 없는 행은 점수 계산에서 제외하되 상태와 reason에 남긴다.

- [ ] **Step 4: Implement versioned group weighting without silent neutralization**

```json
{
  "schema": "external_context_policy.v1",
  "version": "external-context-policy.v1",
  "authority": "SHADOW_DECISION",
  "groups": {
    "macro": {"weight": 0.15, "mandatory_for_entry": true},
    "ownership": {"weight": 0.20, "mandatory_for_entry": false},
    "derivative_positioning": {"weight": 0.10, "mandatory_for_entry": false},
    "policy": {"weight": 0.10, "mandatory_for_entry": false},
    "flow": {"weight": 0.30, "mandatory_for_entry": true},
    "linked_assets": {"weight": 0.10, "mandatory_for_entry": false},
    "public_figures": {"weight": 0.05, "mandatory_for_entry": false}
  },
  "min_entry_coverage": 0.75,
  "llm_max_abs_delta": 10.0
}
```

이 수치는 초기 `SHADOW_DECISION` 정책이며 live 임계로 간주하지 않는다. 실제 cutoffs/weights는 PIT train 구간에서 고정하고 OOS calibration receipt가 승인한 revision만 paper/live로 승격한다.

- [ ] **Step 5: Verify deterministic serialization and restart parity**

Run: `python -m pytest tests/unit/test_decision_feature_bundle.py -q`

Expected: pass; 같은 cutoff/source/policy는 byte-stable bundle ID와 같은 score를 만든다.

### Task 15: LLM 판단과 종목분석 점수 연결

**Files:**
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/application/analysis_context.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/application/company_research_advisor.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/application/produce_kr_company_analysis.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/application/horizon_scoring.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_external_context_llm.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_company_research_advisor.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_horizon_scoring.py`

**Interfaces:**
- Consumes: `DecisionFeatureBundle`과 bundle이 가리키는 evidence rows.
- Produces: `ExternalContextJudgment(thesis, score_delta, confidence, evidence_ids, counter_case, invalidations, abstain)`, company-analysis section `external_context.v1`, horizon score contribution.

- [ ] **Step 1: Write evidence firewall and score clamp tests**

```python
def test_llm_judgment_rejects_unknown_evidence_and_clamps_delta():
    raw = {"thesis": "강한 매수", "score_delta": 99, "confidence": 0.9,
           "evidence_ids": ["invented-id"], "counter_case": "없음",
           "invalidations": [], "abstain": False}
    out = validate_external_context_judgment(raw, allowed_evidence={"KIS:005930:20260820"},
                                             max_abs_delta=10.0)
    assert out.abstain is True
    assert out.score_delta == 0.0
    assert out.reason == "UNKNOWN_EVIDENCE_ID"

def test_llm_cannot_raise_missing_bundle_into_entry_eligibility():
    bundle = insufficient_bundle()
    out = apply_llm_judgment(bundle, valid_judgment(score_delta=10.0))
    assert out.decision_eligibility.entry is False
```

- [ ] **Step 2: Add the bundle and compact evidence to the existing analysis context**

LLM 입력은 raw HTML/전체 공시가 아니라 `bundle_id`, feature group scores/status, 최대 12개 evidence의 사실 문장·source URL·시각, 기존 가격/재무/수급 분석을 포함한다. token budget 초과 시 낮은 confidence evidence부터 자르며 evidence ID 목록과 `truncated=true`를 남긴다.

- [ ] **Step 3: Require structured LLM output**

```json
{
  "thesis": "두 문장 이하의 종합 판단",
  "score_delta": 0.0,
  "confidence": 0.0,
  "evidence_ids": [],
  "counter_case": "현재 판단과 반대가 되는 근거",
  "invalidations": ["시간 또는 수치 조건"],
  "abstain": true
}
```

JSON parse 실패, unknown evidence, 미래시각 evidence, `counter_case` 빈값, confidence 범위 위반 중 하나면 abstain으로 저장한다. LLM score delta 적용 전후 점수를 모두 보존한다.

- [ ] **Step 4: Add external context to company and horizon analysis**

종목분석에는 `macro`, `ownership`, `derivative`, `policy`, `flow`, `linked`, `people`, `llm` 각 score/confidence/evidence와 `aggregate_before_llm`, `aggregate_after_llm`을 표시한다. 단기/스윙/코어 기간별 점수는 동일 feature를 재사용하되 기간 policy의 weight만 versioned 설정으로 달리한다.

- [ ] **Step 5: Verify LLM-off parity and deterministic fallback**

Run: `python -m pytest tests/unit/test_external_context_llm.py tests/unit/test_company_research_advisor.py tests/unit/test_horizon_scoring.py tests/unit/test_analysis_context.py -q`

Expected: pass; LLM 미설정/실패 시 score_without_llm가 유지되고 bundle 자체 판단은 사라지지 않는다.

### Task 16: 스캔→종목분석→랭킹→관심목록·포트폴리오 연결

**Files:**
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/strategy/ranking/candidate_ranker.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/strategy/watchlist.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/application/portfolio_admission_jobs.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/scripts/ops/stock_analysis_worker.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_external_context_candidate_flow.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_candidate_writer.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_watchlist.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_portfolio_admission_jobs.py`

**Interfaces:**
- Consumes: scanner facts, completed CompanyAnalysis, `DecisionFeatureBundle`, validated LLM judgment, authority policy.
- Produces: candidate fields `external_context_bundle_id`, `external_context_score`, `external_context_probability`, `external_context_authority`; versioned watchlist/portfolio admission reasons.

- [ ] **Step 1: Write end-to-end candidate lineage tests**

```python
def test_scanned_symbol_keeps_one_bundle_id_through_analysis_and_watchlist(tmp_path):
    bundle = usable_bundle(symbol="005930", authority="SHADOW_DECISION", aggregate_score=64.0)
    candidate = rank_with_external_context(base_candidate("005930"), bundle)
    analysis = analyze_candidate(candidate, bundle)
    decision = decide_watchlist_admission(candidate, analysis, bundle, calibrated_policy())
    assert candidate.external_context_bundle_id == bundle.bundle_id
    assert analysis["external_context"]["bundle_id"] == bundle.bundle_id
    assert decision.bundle_id == bundle.bundle_id

def test_low_quality_bundle_cannot_be_converted_to_zero_score():
    candidate = rank_with_external_context(base_candidate("005930"), stale_bundle())
    assert candidate.external_context_score is None
    assert "external_context_unavailable" in candidate.engine_votes
```

- [ ] **Step 2: Join the bundle before candidate ranking**

scanner가 symbol을 만든 시점의 `pit_cutoff_utc`로 bundle을 고정하고 candidate JSON에 bundle ID와 policy revision을 쓴다. 후보 재분석이 발생해도 원 후보 점수는 새 bundle로 덮지 않고 새 analysis revision에 별도 ID를 단다.

- [ ] **Step 3: Blend scores using calibrated rank contribution**

외부맥락은 기존 `context_score`를 임의 비율로 덮지 않는다. train window에서 기존 score와 external score의 결합을 fit하고 OOS calibration이 승인한 `rank_blend_version`을 사용한다. authority가 `OBSERVE_ONLY`면 candidate에 표시만, `SHADOW_DECISION`이면 counterfactual rank, `PAPER/LIVE_DECISION`이면 실제 rank에 반영한다.

- [ ] **Step 4: Route analyzed candidates to watchlist and portfolio jobs**

watchlist는 `WATCHLIST_ADMIT_EXTERNAL_CONTEXT` reason과 bundle ID를 저장한다. 포트폴리오는 CompanyAnalysis 완료, calibrated probability, liquidity/quality/risk, 중복노출, 기존 portfolio thesis를 모두 통과한 경우에만 admission job을 생성한다. `SHADOW_DECISION`은 동일 job payload를 `counterfactual=true`로 저장하되 목표 원장을 바꾸지 않는다.

- [ ] **Step 5: Verify worker restart and idempotent admissions**

Run: `python -m pytest tests/unit/test_external_context_candidate_flow.py tests/unit/test_candidate_writer.py tests/unit/test_watchlist.py tests/unit/test_portfolio_admission_jobs.py tests/unit/test_stock_analysis_worker_surface.py -q`

Expected: pass; 동일 candidate/bundle/policy 조합은 관심·포트 job을 중복 생성하지 않는다.

### Task 17: 주식 신규 진입·추가매수·관리 판단 연결

**Files:**
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/entry/entry_decider.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/runtime/observe_loop.py`
- Modify: `C:/Users/ddolm/orca/stockbot-v3/trade/infra/runtime/order_loop.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_external_context_entry.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_entry_decider.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_order_loop_entry.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_order_loop_exit.py`

**Interfaces:**
- Consumes: candidate-pinned `DecisionFeatureBundle`, entry policy, existing scenario/levels/risk gates.
- Produces: `ExternalContextEntryDecision(allowed, size_multiplier, reason_codes, bundle_id, policy_version)` and journal evidence.

- [ ] **Step 1: Write authority, coverage, invalidation, and exit invariants**

```python
def test_shadow_bundle_records_counterfactual_but_does_not_change_live_entry():
    out = decide_external_context_entry(usable_bundle(authority="SHADOW_DECISION"), mode="live")
    assert out.applied_to_entry is False
    assert out.counterfactual_allowed is True

def test_live_bundle_with_failed_invalidation_blocks_new_entry_only():
    out = decide_external_context_entry(invalidated_live_bundle(), mode="live")
    assert out.allowed is False
    assert "EXTERNAL_CONTEXT_INVALIDATED" in out.reason_codes
    assert evaluate_exit_with_external_context(out, protective_exit=True).allowed is True
```

- [ ] **Step 2: Pin bundle identity at scenario and entry time**

entry decision은 candidate의 `external_context_bundle_id`를 다시 조회하며 symbol, market, policy version, cutoff가 다르면 `BUNDLE_IDENTITY_MISMATCH`로 신규 진입을 거부한다. 최신 bundle로 조용히 바꾸지 않는다.

- [ ] **Step 3: Apply only approved authority to entry and adds**

`PAPER_DECISION`은 paper/shadow entry와 adds에, `LIVE_DECISION`은 live 신규 진입과 adds에 반영한다. `size_multiplier`는 승인 policy의 `[0, 1]` 범위만 허용해 새 정보가 기존 risk cap을 늘리지 못하게 하고, 강한 긍정은 후보 우선순위·진입 허용에는 기여하되 기존 최대 risk를 초과하지 않는다.

- [ ] **Step 4: Journal applied and counterfactual decisions together**

원장에는 `bundle_id`, `authority`, `score_without_llm`, `score_with_llm`, `allowed`, `counterfactual_allowed`, `size_multiplier`, `reason_codes`, `evidence_ids`를 쓴다. 이후 사후검증에서 기존 결정 대비 신규 축의 증분 성과를 계산할 수 있어야 한다.

- [ ] **Step 5: Verify entry and protective-exit suites**

Run: `python -m pytest tests/unit/test_external_context_entry.py tests/unit/test_entry_decider.py tests/unit/test_order_loop_entry.py tests/unit/test_order_loop_exit.py tests/unit/test_entry_authority_firewall.py -q`

Expected: pass; 새 축은 승인된 신규노출만 바꾸고 protective exit는 항상 통과한다.

### Task 18: 코인 스캔·LLM·시나리오·진입 판단 연결

**Files:**
- Create: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/observe/external_decision_features.py`
- Create: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/learn/external_feature_authority.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/app/scan.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/strategy/confluence.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/scenario/arbiter.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/app/opportunity_gate.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/app/entry_service.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/risk/hazard_sizing_policy.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/manage/llm.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/auto_trade/observe/test_external_decision_features.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/auto_trade/app/test_external_context_entry.py`

**Interfaces:**
- Consumes: macro release/interpretation, verified public posts, Hyperliquid coin cohort, existing flow/macro facts, `pit_cutoff`.
- Produces: crypto `decision_feature_bundle.v1`, confluence evidence, scenario rank modifier, opportunity/entry decision, LLM management input.

- [ ] **Step 1: Write crypto symbol-scope and PIT tests**

```python
def test_crypto_bundle_excludes_equity_hip3_assets():
    bundle = build_crypto_decision_bundle(
        symbol="BTCUSDT", pit_cutoff="2026-08-21T00:00:00Z",
        wallet_rows=[{"asset": "BTC", "score": 0.4}, {"asset": "xyz:SMSN", "score": -0.9}],
        macro_rows=[], public_posts=[], policy=shadow_policy(),
    )
    assert all("SMSN" not in evidence for evidence in bundle.evidence_ids)

def test_future_macro_release_cannot_change_replay_entry():
    future_cpi = {"event_id": "US:BLS:CPI:2026-08", "kind": "CPI", "actual": 2.8,
                  "released_at_utc": "2026-08-21T12:30:00Z",
                  "received_at_utc": "2026-08-21T12:30:02Z"}
    bundle = build_crypto_decision_bundle(symbol="BTCUSDT", pit_cutoff="2026-08-20T00:00:00Z",
                                          wallet_rows=[], macro_rows=[future_cpi],
                                          public_posts=[], policy=shadow_policy())
    assert bundle.features["macro"].score is None
```

- [ ] **Step 2: Build one bundle per core crypto symbol**

BTC/ETH/SOL/XRP/BNB/DOGE는 macro sensitivity, public-figure asset mapping, 해당 coin Hyperliquid positioning, existing flow facts를 조립한다. 주식 HIP-3, 매핑되지 않은 alt, 전체시장 post는 명시적 mapping이 없으면 특정 symbol score에 넣지 않는다.

- [ ] **Step 3: Wire the same bundle through scan, confluence, and arbiter**

scan snapshot에 bundle ID를 고정하고 confluence는 external group을 하나의 독립 evidence family로 받는다. scenario arbiter는 승인 authority에서만 실제 순위를 바꾸고 shadow에서는 기존 선택과 counterfactual 선택을 둘 다 journal에 남긴다.

- [ ] **Step 4: Wire macro hazard and evidence-bound LLM judgment**

공식 event proximity/서프라이즈/반응은 `hazard_sizing_policy`의 신규 진입·추가 노출 크기에 참여한다. `manage/llm.py`는 bundle evidence ID만 인용하고 기존 clamp보다 넓은 권한을 얻지 않으며, LLM 실패는 기존 deterministic management를 유지한다.

- [ ] **Step 5: Verify opportunity, entry, sizing, and LLM clamps**

Run: `python -m pytest tests/auto_trade/observe/test_external_decision_features.py tests/auto_trade/app/test_external_context_entry.py tests/auto_trade/app/test_scan.py tests/auto_trade/strategy/test_confluence.py tests/auto_trade/scenario/test_edge_arbiter.py tests/auto_trade/app/test_opportunity_gate.py tests/auto_trade/app/test_entry_service.py tests/auto_trade/app/test_hazard_sizing_wiring.py tests/auto_trade/manage/test_llm_clamp.py -q`

Expected: pass; stock proxy exclusion, PIT cutoff, authority separation, hazard sizing, LLM clamp가 고정된다.

### Task 19: replay·shadow·paper·live 승격과 롤백

**Files:**
- Modify: `C:/Users/ddolm/orca/stockbot-v3/scripts/run_stock_lab.py`
- Create: `C:/Users/ddolm/orca/stockbot-v3/trade/application/external_feature_promotion.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/learn/point_in_time.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/replay/driver.py`
- Modify: `C:/Users/ddolm/orca/crypto/00_auto_trade/src/auto_trade/learn/external_feature_authority.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_external_feature_promotion.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/auto_trade/learn/test_external_feature_authority.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/auto_trade/replay/test_driver.py`

**Interfaces:**
- Consumes: baseline decisions, counterfactual decisions, fills/costs, PIT bundles, policy revisions.
- Produces: signed-by-process promotion receipt, active authority revision, automatic rollback trigger.

- [ ] **Step 1: Write leakage and promotion refusal tests**

```python
def test_promotion_refuses_any_post_cutoff_evidence():
    result = evaluate_promotion(dataset_with_future_evidence(), policy_version="p1")
    assert result.approved is False
    assert result.reason == "POINT_IN_TIME_LEAKAGE"

def test_promotion_refuses_positive_gross_but_negative_net_expectancy():
    result = evaluate_promotion(metrics(gross_expectancy=0.04, net_expectancy=-0.01),
                                policy_version="p1")
    assert result.approved is False
    assert result.reason == "NEGATIVE_NET_EXPECTANCY"
```

- [ ] **Step 2: Compare baseline and incremental decisions**

같은 후보·시각·가격에서 baseline과 external-context 결정을 pair한다. scan recall/precision, rank lift, watchlist/portfolio conversion, entry expectancy after fees/slippage, Brier/calibration, max drawdown, turnover, abstain rate, source coverage를 IS/OOS와 market regime별로 계산한다.

- [ ] **Step 3: Enforce sequential authority transitions**

`OBSERVE_ONLY`는 데이터 integrity, `SHADOW_DECISION`은 OOS counterfactual, `PAPER_DECISION`은 실제 paper execution 비용, `LIVE_DECISION`은 승인된 paper receipt가 있어야 한다. 단계를 건너뛰는 policy edit는 loader가 거부한다.

- [ ] **Step 4: Add rollback conditions**

활성 live revision의 source coverage가 승인 하한 아래로 3회 연속 떨어지거나 calibration error/drawdown delta가 receipt guard를 넘으면 authority를 직전 revision으로 낮추고 신규 노출만 중단한다. 기존 포지션의 보호 청산과 관리 원장은 계속 동작한다.

- [ ] **Step 5: Verify both promotion pipelines**

Run in stockbot-v3: `python -m pytest tests/unit/test_external_feature_promotion.py tests/unit/test_external_context_entry.py -q`

Run in crypto: `python -m pytest tests/auto_trade/learn/test_external_feature_authority.py tests/auto_trade/replay/test_driver.py tests/auto_trade/app/test_external_context_entry.py -q`

Expected: pass; future leakage, skipped authority, cost-negative result, drawdown breach, coverage breach가 승격 또는 신규노출을 차단한다.

### Task 20: 전체 판단 파이프라인 통합·회귀 검증

**Files:**
- Modify only files named in Tasks 14–19 when integration exposes a contract mismatch.
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/integration/test_stock_desk_workflow.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_external_context_candidate_flow.py`
- Test: `C:/Users/ddolm/orca/stockbot-v3/tests/unit/test_external_context_entry.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/auto_trade/app/test_external_context_entry.py`
- Test: `C:/Users/ddolm/orca/crypto/tests/auto_trade/replay/test_driver.py`

**Interfaces:**
- Consumes: Tasks 1–19의 source stores, bundles, LLM judgment, candidate/analysis/admission/entry wiring, authority receipts.
- Produces: one bundle lineage from collection through decision, baseline/counterfactual parity report, live-promotion readiness result.

- [ ] **Step 1: Write one stock lineage integration test**

```python
def test_external_context_lineage_reaches_entry_without_id_drift(tmp_path):
    bundle = seed_decision_bundle(tmp_path, symbol="005930", authority="SHADOW_DECISION")
    candidate = run_scan_and_rank(tmp_path, symbol="005930", pit_cutoff=bundle.pit_cutoff_utc)
    analysis = run_company_analysis(tmp_path, candidate_id=candidate.candidate_id)
    admission = run_admission_cycle(tmp_path, candidate_id=candidate.candidate_id)
    entry = run_entry_decision(tmp_path, candidate_id=candidate.candidate_id, mode="shadow")
    assert {candidate.external_context_bundle_id,
            analysis["external_context"]["bundle_id"],
            admission.bundle_id, entry.bundle_id} == {bundle.bundle_id}
    assert entry.applied_to_live is False
```

- [ ] **Step 2: Write one crypto lineage integration test**

```python
def test_crypto_bundle_reaches_scan_arbiter_and_entry_with_one_cutoff(tmp_path):
    bundle = seed_crypto_bundle(tmp_path, symbol="BTCUSDT", authority="SHADOW_DECISION")
    scan = run_crypto_scan(tmp_path, symbol="BTCUSDT", cutoff=bundle.pit_cutoff_utc)
    scenario = run_crypto_arbiter(tmp_path, scan_id=scan.scan_id)
    entry = run_crypto_entry(tmp_path, scenario_id=scenario.scenario_id, mode="shadow")
    assert scan.bundle_id == scenario.bundle_id == entry.bundle_id == bundle.bundle_id
    assert entry.live_order_count == 0
```

- [ ] **Step 3: Run all stock decision tests**

Run:

```powershell
cd C:\Users\ddolm\orca\stockbot-v3
python -m pytest tests/unit/test_decision_feature_bundle.py tests/unit/test_external_context_llm.py tests/unit/test_external_context_candidate_flow.py tests/unit/test_external_context_entry.py tests/unit/test_external_feature_promotion.py tests/integration/test_stock_desk_workflow.py -q
```

Expected: all tests pass; bundle ID, cutoff, authority, policy revision의 drift 0건.

- [ ] **Step 4: Run all crypto decision tests**

Run:

```powershell
cd C:\Users\ddolm\orca\crypto
python -m pytest tests/auto_trade/observe/test_external_decision_features.py tests/auto_trade/app/test_external_context_entry.py tests/auto_trade/learn/test_external_feature_authority.py tests/auto_trade/replay/test_driver.py tests/auto_trade/manage/test_llm_clamp.py -q
```

Expected: all tests pass; 주식 HIP-3 오염, 미래 evidence, authority skip, LLM clamp 위반 0건.

- [ ] **Step 5: Compare baseline and external-context decisions in shadow**

동일 PIT 표본에서 후보 포함/제외, rank 이동, 종목분석 score delta, 관심/포트 admission, entry allow/deny, size multiplier를 baseline과 pair한다. 모든 차이는 `bundle_id`, feature group, evidence IDs, LLM 전/후 점수, policy version으로 설명 가능해야 한다.

- [ ] **Step 6: Issue readiness or remain at current authority**

PIT leakage 0, source coverage guard 충족, OOS calibration/비용후 expectancy/drawdown guard 통과, paper receipt 존재를 모두 만족하면 다음 authority receipt를 쓴다. 하나라도 실패하면 기능을 제거하지 않고 현재 authority에서 계속 수집·표시·counterfactual 판단한다.

## 7. 단계별 출시 순서

1. **P0 — 사실·PIT 기반:** Task 1, 2, 4, 5, 10, 12. 공식 실제값, 해석, 고래 범위, append-only 사후검증, source health를 먼저 고정한다.
2. **P1 — 공통 판단 계약:** Task 14, 15, 18의 bundle/LLM 입력 부분. 화면과 각 엔진이 같은 bundle/evidence를 읽게 한다.
3. **P2 — 전체 파이프라인 shadow 연결:** Task 3, 6, 7, 8, 9, 11, 16, 17, 18. 스캔→분석→랭킹→관심/포트→진입의 counterfactual을 실제 경로와 나란히 기록한다.
4. **P3 — 승격 검증:** Task 19. PIT replay와 shadow를 통과한 정책만 paper, paper 비용후 결과를 통과한 정책만 live로 승격한다.
5. **P4 — 통합 검증:** Task 20에서 temp live probe, 두 데스크 smoke, bundle lineage, baseline-vs-new decision parity를 확인한다. 이 단계 뒤 Atlas 시안의 `더미 숫자` 라벨을 제거한다.

## 8. 명시적 제외

- 나박AI의 HTML·CSS·문구·대형 내장 DATA 배열을 복사하거나 주기적으로 긁지 않는다.
- 출처가 공개되지 않은 나박AI 고유 점수와 지갑 선별식을 재현했다고 주장하지 않는다.
- Binance 한국주/주식토큰은 현행 공식 상품 문서와 공개 API 계약이 확인되기 전 adapter를 만들지 않는다.
- X 로그인 페이지, 브라우저 쿠키, 비공식 Nitter mirror를 운영 수집기로 사용하지 않는다.
- 설문 컨센서스가 없을 때 Cleveland Fed model nowcast를 `예상치`로 이름 바꾸지 않는다.
- DART/SEC 공시를 실시간 보유량이나 즉시 체결로 표현하지 않는다.
- Hyperliquid/Bybit 주식 파생을 원주 보유, 주주권, 배당권으로 표현하지 않는다.
- 예보 scorecard 표본이 60개 미만일 때 방향 적중률을 성능 주장으로 노출하지 않는다.
- 유명도, 팔로워 수, 리더보드 별칭을 매매 품질 점수에 넣지 않는다.
- raw RSS/HTML/JSON 행 하나만으로 후보를 편입하거나 주문을 만들지 않는다. 정규화 bundle과 authority policy를 반드시 거친다.
- LLM이 선택한 종목·방향·수량을 그대로 주문으로 직렬화하지 않는다. LLM은 검증된 evidence-bound score delta와 반증 조건만 반환한다.
- 새 데이터가 긍정적이라는 이유로 기존 risk cap, kill switch, operator pause, 유동성/거래정지 gate를 완화하지 않는다.
- external context 실패로 protective stop, 청산, 포지션 축소를 막지 않는다.

## 9. 완료 정의

- 두 데스크의 지표 해석 탭이 glossary가 아니라 공식 실제값, 발표 전 전망, 이전/수정, surprise, 전파경로, 발표 후 반응, 반대 시나리오를 출처와 함께 보여준다.
- 주식 고래 탭은 등록 주식만 다루며 원주 공시와 파생 프록시를 분리한다.
- 코인 고래 탭은 코인 공개 지갑 모집단을 유지한다.
- 인물 레이더는 검증된 원문만 보여주며 X 키가 없을 때 원인을 정직하게 표시한다.
- 대표주·예보·연계·흐름·탐색·리서치·정책·테마·자체 심리 기능은 모두 source status와 freshness를 가진다.
- 발표 전 전망과 모든 예보/고래 판정은 append-only PIT 기록으로 사후검증할 수 있다.
- LLM, 스캐너, 종목분석, candidate ranker, 관심목록, 포트폴리오 admission, entry/risk가 같은 `decision_feature_bundle.v1`과 `bundle_id`를 소비한다.
- 스캔된 종목은 해당 cutoff의 bundle을 고정한 채 CompanyAnalysis로 연결되고, 외부맥락·LLM 점수와 근거가 candidate/analysis/watchlist/portfolio/entry 원장에 이어진다.
- `SHADOW_DECISION`은 baseline과 counterfactual을 함께 기록하며 실제 목표·주문을 바꾸지 않고, `PAPER_DECISION`과 `LIVE_DECISION`만 해당 실행 모드의 판단에 참여한다.
- live 사용 정책은 PIT 누설 0건, 순차 authority receipt, 비용후 OOS 성과, calibration, coverage, drawdown guard와 rollback revision을 가진다.
- 브라우저는 외부 API를 직접 호출하지 않으며 snapshot에 credential이 없다.
- Task 13–20의 테스트, temp live probe, baseline/counterfactual 비교, 브라우저 smoke 결과가 실행 로그로 남는다.

## 10. 실행 핸드오프

이 문서는 구현을 시작할 때 P0부터 태스크 단위로 실행한다. 목표는 표시 전용이 아니라 live 판단까지의 전체 연결이지만, authority 단계를 건너뛰지 않는다. 각 태스크의 테스트가 독립적으로 통과하기 전 다음 태스크와 한 커밋으로 묶지 않는다. 외부 소스 약관이나 API 계약이 2026-08-21 조사 상태와 달라졌다면 해당 source만 `BLOCKED_LICENSE` 또는 `UNAVAILABLE`로 내리고, 다른 공식 축의 구현을 중단하지 않는다.
