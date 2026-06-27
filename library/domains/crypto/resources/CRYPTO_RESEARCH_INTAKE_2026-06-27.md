# Crypto 자료수집 — 멀티소스 스윕 (2026-06-27)

> 수집: GitHub(gh) · Twitter/X(twitter-cli) · 학술논문(Exa→arxiv/SSRN) · YouTube(Exa+yt-dlp) · 유명사이트(Exa+jina) 5채널 병렬.
> 대상: CRYPTO_PROJECT(코인선물 자동매매 봇, Binance testnet/paper 전용, 실거래차단).
> 매핑: ①시장분석/레짐 ②차트패턴·방향 ③S-R·유동성 ④진입·발주·사이징 ⑤포지션관리.
> 판정 표기: **novel/solid/actionable**(차용가치) · known/educational/context(배경) · marketing/hype(기각·경계).
> ⚠️ 모든 후보는 read-only 신호/데이터/방법론 — mainnet 발주 코드 없음(정책1 경계 안). 코드 직접 차용 시 0-A 실코드 대조 필수.

---

## ⭐ 교차수렴 핵심 (여러 채널이 독립적으로 가리킨 것 = 최고신호)

### 1. Order flow / CVD + OI = 신호, 단 "S/R 컨펌 레이어"로만 (standalone 아님)
- **수렴**: GitHub(OrderFlowMap·101-alphas) · Twitter(@glassnode taker-flow) · 논문(#2 Order flow and crypto returns, #6 SHAP OBI) · YouTube(Kyle Kyzen·Jayson Casper).
- **핵심 규칙(Kyle Kyzen, 자막검증)**: ①약세div(가격HH·CVD↓·OI↓→풀백숏) ②소진반전(가격LL·CVD HL·OI↓→반등롱) ③hidden div(가격LH·CVD HH·OI↑=흡수→추세지속).
- **결정적 nuance(논문 #2)**: order flow = transitory(반전)+permanent(지속) 2성분 → **lagged return 통제 후에야 permanent 예측력 출현.** 단순 CVD 누적은 transitory 반전에 오염.
- **도리 정합(Jayson Casper)**: "오더플로우는 분석을 대체 안 함 — 가격이 S/R 도달·반등/거부 확인 *후* 얹는 레이어." → 프로젝트 "방향=setup 주도, CVD=soft 컨펌"과 일치.
- **매핑**: `spot_perp_cvd_signal`·`taker_flow_client`·OI 신호 강화. ①+③+④.

### 2. Funding/basis = 단순 crowding 아닌 "가격 앵커 deviation" (단 arb는 함정)
- **수렴**: 논문(#1 Crypto Carry[Mgmt Sci], #3·#4 funding markets) · 사이트(#1 Perp 무차익가격[arXiv 2212.06888], #2 two-tiered).
- **정식화**: perp의 random-maturity 무차익가격 → **funding/basis 괴리 = spot 대비 deviation 신호**(끝물 long crowding vs mean-reversion). 코인간 공통성분=다중공선성 보정 대상.
- **base-rate 경계(thinking-bayesian)**: funding-arb "쉬운 돈" 반증 — arb spread 17%만 유의·비용후 40%만 +·**95% 강제청산**. funding을 진입게이트로 격상 전 reversal-risk를 margin-of-safety로.
- **매핑**: `MarketSnapshot.funding_rate`(현재 extreme-funding 회피로만 소비) → **basis-deviation observe feature** emit. ①+④.

### 3. HMM 4-state 레짐 (대각 공분산=parsimony, VIX 전이공변량)
- **수렴**: 논문(#9 Bayesian HMM, #10 Giudici 2020) · 사이트(#5 MDPI Bayesian MCMC 4-state, #6 Giudici Wiley).
- **합의**: bull/bear/calm/in-between **4-state 비균질 HMM, 대각 공분산이 full보다 OOS 우수**. VIX를 transition covariate로(프로젝트 us_market_client VIX/DXY 입력과 결합 가능).
- **도리**: soft prior 유지 — 방향 veto 아님(메모리 도리#1). 현 trend×vol×funding×OI 합성을 확률적 상태로 교체 검토 시 레퍼런스.
- **매핑**: `regime_classifier`/`macro_regime_provider`. ①.

### 4. Factor parsimony > ML factor-hunt (anti-hype, 0-A 지지)
- **수렴**: 논문(#1 Microstructure alpha=ML 과적합·수수료 못넘김, #11 basis-momentum) · 사이트(#3 QuantPedia 10 lessons, #4 Bianchi factor model, #7 systematic 2021).
- **합의**: size·momentum(7/14/21/30d)·reversal·liquidity·downside-risk = 검증된 compact 직교 factor. **"ML factor-hunt보다 소수 해석가능 factor."**
- **실증 지지**: 논문 #1 "GBM이 누수통제 시 심하게 과적합, 어떤 전략도 실거래 수수료 못 넘김" = 프로젝트 fee_edge 게이트 정당성 + "진입확립 전 데이터=쓰레기" 도리 + multi_tf +30 boost 상관중복 함정(project_alpha_combination)을 정면 실증.
- **매핑**: IC-가중 직교 feature 세트 prior. `MARKET_ANALYSIS_OBSERVE_REDESIGN`/`effective_breadth.py`/`analyze_zone_score.py`. ②③.

### 5. 유동성 스윕(sweep-reclaim) + VPVR S-R
- **수렴**: GitHub(py-market-profile VPVR·support_resistance) · YouTube(Pro Trading School sweep-reclaim 141k, Mind Math Money 유동성/FVG 코스).
- **매핑**: 프로젝트 step4 sweep-reclaim 시나리오(LIQUIDITY_SWEEP/HTFSwingFailure 엔진) + **비어있는 `confluence_zone_map.py`** 에 VPVR(POC/Value Area) 직교 S-R 소스. ②③④.

---

## 🔌 무료 데이터소스 후보 (즉시 배선 가능 — observe feature 갭 메움)

| 소스 | 무료 범위 | 데이터 | CRYPTO 매핑 |
|---|---|---|---|
| **Coinalyze API** `api.coinalyze.net/v1` | 완전 무료(키 필요, 인용요청) | OI·funding·**predicted funding**·**liquidation history**·**L/S ratio history**·OHLCV, 멀티거래소 집계 | ④⑤ 포지셔닝·청산클러스터·crowding. ⚠️intraday 1500~2000 datapoint만 보관 → 적재 필요 |
| **Coin Metrics Community API** `community-api.coinmetrics.io` | 무료·키불요(CC 비상업) | reference rates(분/초/200ms)·on-chain·trusted-exchange 가중가격 | ① 신뢰가중 reference price·on-chain. mainnet 공개 klines 보완(정책1 read-only 경계) |
| Glassnode/Amberdata | 데이터 유료 | exchange netflow·whale netflow·depth/spread/OI/funding(APR) | ① 메트릭 **정의·임계만 차용**, 데이터는 Coinalyze/CM으로 근사 대체 |

> **가장 코드화 가치 높은 한 줄(glassnode+cryptoquant 공통)**: "거래소 netflow + 옵션 taker-skew"를 ① observe feature 추가 — 현 taker_flow_client(공개 GET)는 있으나 netflow·option skew·predicted-funding·liquidation-cluster·LSR-history는 갭. 전부 무인증/저비용 공개 소스라 정책1 안에서 수집 가능.

---

## 채널별 상위 후보

### GitHub (gh, ⭐순)
- **microsoft/qlib** (45k, MIT) — alpha expression+IC+다중공선성 팩터 결합. ①② **novel**, 코드차용 안전(MIT). `MARKET_ANALYSIS_OBSERVE_REDESIGN`와 동형 문제.
- **smjjjjjj/101-alphas-in-cryptocurrency-market** (1★) — WQ101 alpha 크립토 적응+IC평가+rank-norm 약알파 결합+Sharpe. ②① **novel**, IC가중 결합층 레시피(0-A 대조 후 방법론만).
- **hummingbot/quants-lab** (295, Apache-2.0) — 데이터fetch→metric→백테→config 리서치루프. ①④ **novel**, 차용안전.
- **bfolkens/py-market-profile** (396) — DataFrame→Volume/Market Profile(POC/VA). ③ **novel**, confluence_zone_map VPVR 소스.
- **Matthew-Carlino/crypto-microstructure** (0★) + **25simsa1/crypto-microstructure** — VPIN·Kyle's lambda·스프레드 동역학+OOS검증. ① **novel**, toxic-flow 직교 피처(소규모=검증 쉬움).
- 참고만(실거래 발주 핵심, 정책1): freqtrade(51k,GPL)·nautilus_trader(24k,LGPL)·hummingbot(19k)·jesse(8k)·directionalscalper·trading-maid. ⚠️GPL/LGPL 전염 주의 → 구조/방법론 학습 위주.

### 학술논문 (Exa, 관련도순)
- **#1 Microstructure alpha: hierarchical learning & cross-asset transfer** (Frontiers Blockchain 2026) — purged walk-forward CV·fee-aware·누수통제. **solid 최고가치**(방법론 가드+음성결과). `engine/learn/*`·`backtest.py`.
- **#2 Order flow and crypto returns** (J Intl Fin Markets) — world order flow 1일·1주 예측, transitory/permanent 2성분. **solid**, CVD 직결.
- **#3 Crypto Carry** (Management Science 2026) — basis carry 연40%+, limits-to-arbitrage. **solid** top journal.
- **#6 Explainable Patterns (SHAP OBI)** (arXiv 2602.00776) — OBI 단조+극단 concavity, spread 예측력↓. **solid**, alt_gate `min_obi_align` 임계 직접 정보(DOGE obi −0.099 near-miss).
- **#7 Better Inputs > Stacking Layers** (arXiv 2506.05764) — Bybit 100ms LOB, 누적 depth imbalance 선행, feature>깊이. **solid** anti-hype 재현가능.
- **#9/#10 Bayesian·HMM regime** — 4-state, regime_classifier 적합. **solid**.
- **#11 risk factors in crypto futures** — basis/momentum/basis-momentum 유의. **solid**.
- ⛔ **기각**: #12 Helformer/LSTM-GPT2 — 단일코인 익일종가·**80:20 랜덤분할(walk-forward 아님)**·수수료백테 없음 → lookahead/data-snooping. #8 Hawkes-LOB — 단일페어 data-snooping 위험. **현 상태 차용금지**.
- Kelly 사이징: 엄밀 논문 부재, 프로젝트 Thorp(1962) Half-Kelly가 canonical = 추가차용 가치 낮음.

### Twitter/X (timeline 우회 — ⚠️키워드검색 404 불능)
- **@glassnode** — 옵션 taker-flow·IV·LTH cost-basis·vol risk premium 정량차트. ① feature 소스 1순위.
- **@cryptoquant_com/@ki_young_ju** — 거래소 inflow/outflow·STH realized price·perp 볼륨. 패닉셀·캐피출레이션 선행게이지.
- **@lookonchain** — 고래 perp 포지션 플립·ETF netflow(선행성 검증필요, WhaleWatch 후보 정합).
- **@CryptoCred** — 시장구조/종목선별 교육(콜 아님).
- ⛔ 기각: @DonAlt·@51bitquant·가격예언/밈 트윗.
- ⚠️ **twitter-cli `search` HTTP 404 전면불능**(GraphQL 변경). 복구: `agent-reach install --channels opencli`(Chrome 로그인태)→`opencli twitter search`. 현재 timeline 우회만 가능 = long-tail 퀀트 방법론 놓침.

### YouTube (Exa+yt-dlp, 자막검증)
- **Kyle Kyzen** — CVD/OI 3축 부호 규칙(자막검증). 조회 낮으나 코드매핑 최상.
- **CodeTrading** — 전략 Python 구현+backtesting.py+오버핏경계+무료코드. 백테 트랙 직결.
- **Pro Trading School** — 유동성 스윕/SMC 진입모델(141k). step4 sweep-reclaim 레퍼런스.
- **Jayson Casper** — CVD를 "S/R 후 컨펌 레이어"로 규율(over-reliance 함정 회피).
- **Mind Math Money** — 유동성/FVG/오더플로우 체계 코스(hype無).
- ⚠️ yt-dlp 자막은 `--extractor-args "youtube:player_client=android,web_safari,tv"` 우회 필요(SABR).

### 유명사이트 (Exa+jina)
- QuantPedia(#3 10 lessons·#7 systematic 2021·#8 trend-conditional hedge) — factor parsimony·신호다양성·선택적헤지(MDD −77%→−22~37%). ⑤ correlation_guard 조건부 BTC 헤지 레그.
- Bianchi factor model(Lancaster) — liquidity·market beta·reversal·size·downside, 21 characteristics. IC 직교 feature.
- Amberdata DA snapshot — depth@100bps·spread·OI·funding(APR환산)·L/S·basis·ETF flow 계측 프레임(지표셋 차용).

---

## 다음 행동 (프로젝트 백로그 연결 — 설계 prior, 데이터는 봇ON 후)

1. **① observe feature 확장(최우선·무료배선)**: exchange netflow + basis-deviation + predicted-funding + liquidation-cluster + LSR-history. 소스=Coinalyze/Coin Metrics community. taker_flow_client 패턴 재사용. → `MARKET_ANALYSIS_OBSERVE_REDESIGN` 갭(netflow/basis) 메움.
2. **② CVD/OI divergence**: Kyle Kyzen 부호규칙 + 논문#2 transitory/permanent 분해를 `spot_perp_cvd_signal`에 — 단 S/R 컨펌 레이어로(standalone 아님).
3. **① regime**: HMM 4-state(대각공분산·VIX covariate) prior로 regime_classifier 검토. soft 유지.
4. **③ S-R**: py-market-profile VPVR(POC/VA)를 비어있는 `confluence_zone_map.py`에. sweep-reclaim은 step4 시나리오와 통합.
5. **IC-가중 결합**: qlib(MIT) + 101-alphas 방법론을 `effective_breadth`/`analyze_zone_score` 보강. factor parsimony 준수.
6. **검수 prior**: 논문#1(purged walk-forward·fee-aware)을 백테/학습루프 회의적 벤치마크로. ML 신호 추가 시 lookahead/과적합 가드.

> 전부 **설계 prior**다. 메모리 도리(feedback_design_first_data_last): 성능데이터 비교는 5컴포넌트 완성+봇ON 후 *제일 마지막*. 지금은 record-only observe 토대까지.

---

## 부록: Twitter 키워드 검색 복구 후 추가 수집 (2026-06-27)

> 1차 스윕 때 twitter-cli `search`가 404(ClientTransaction 깨짐)였던 것을 **OpenCLI 브라우저 브리지**(`opencli twitter search`, 실 Chrome X세션 재사용)로 복구. 키워드 검색 부활 확인.
> ⚠️ 변동성 장세라 engagement-top이 하이프/광고 과다(불런콜·청산패닉·"loop engineering" 제품광고). 신호/노이즈 낮음 → **keyword-top보다 vetted 계정 user-posts 타게팅이 우월**(다음 심화 시).

**신규 actionable nugget (timeline 스윕이 못 찾은 것):**
1. **버킷별 aggregated CVD** (@MMT_Official_, "Aggregated Orderflow") — 단일 CVD 라인 대신 **거래규모 버킷 + 전거래소 집계**로 분해. `$5M+ 버킷이 가격과 함께 상승=기관(진짜 무브)`, `소액 버킷만 상승=리테일(legs 없음)`. → **② CVD 신호 정련**: 현 `spot_perp_cvd_signal`을 trade-size 버킷으로 분해해 institutional/retail flow 분리(논문 #2 transitory/permanent 분해와 정합).
2. **청산 클러스터 타게팅** (@CryptoReviewing) — 청산 클러스터 매핑 → "더 큰 클러스터 zone = 다음 방문 고확률"(유동성 자석). → **③ S-R/liquidation heatmap을 target/자석으로**(무료 데이터=Coinalyze liquidation history와 직결).
3. **Loop engineering 개념**(@antpalkin/Horizon — ⚠️제품광고) — generate→score→kill→refine→OOS 생존만 채택. *개념*은 건전(walk-forward·deep-review 규율과 동일, 논문 #1 지지)이나 출처는 광고. 개념만 차용.
- ⛔ 기각: MerlijnTrader "최대 불런"·0xNazlim/WatcherGuru 청산패닉 코멘트·AlterEgo tail-risk(Polymarket 날씨, off-domain).

**도구 메모:** twitter 키워드 검색 = 이제 `opencli twitter search "<q>" --product top --limit N -f yaml`(OpenCLI 브리지). twitter-cli `search`는 여전히 404(병행 불가). 심화 수집은 vetted 계정(@glassnode/@cryptoquant_com/@MMT_Official_ 등) `user-posts`/`search --from` 타게팅 권장.
