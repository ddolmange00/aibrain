---
type: domain
status: active
updated: 2026-09-13
tags: [aibrain, domain, crypto]
parent: invest
---
# crypto — 코인·크립토 (백과사전 표지)

> 코인·크립토 방향성 매매 지식 베이스. 점수화→등급화 PIPELINE 적용 도메인.
> 🗺️ 자동매매 11층 화면(크립토+주식) = [../atlas/index.html](../atlas/index.html). 지식(이 폴더)과 뼈대 목차는 분리한다.

## ⭐ 교차수렴 핵심 (여러 채널 독립 합의)

1. **CVD/OI order flow = S/R 컨펌 레이어**(standalone 아님). transitory/permanent 2성분 — lagged return 통제 필수. → 흐름 개요는 [orderflow_microstructure](research/orderflow_microstructure.md). ⚠️ **2026-08-16 교정**: transitory/permanent 분해를 서술한 research 파일은 **없다**(전 research/references grep 0건). 근거 = **[LEDGER §1-b](../../../guide/LEDGER.md) 논문 #2 "Order flow and crypto returns"**(maturity A) 행 뿐이고, **논문 본문·분해식은 repo 미보존 — `미검증`**.
2. **Funding/basis = 가격 앵커 deviation**(crowding 아님). 단 funding-arb는 **95% 청산 함정**(base-rate). ⚠️ **2026-08-16 교정** — 근거 포인터를 `sentiment_macro`에서 **[onchain_signals §2 시그널 엔진 후보 — LongShortRatioExtreme(#129행 주변)](research/onchain_signals.md)** 로 옮긴다. 다만 **거기 적힌 95%는 펀딩비가 아니라 CEX 롱숏 *계정 비율*(Binance `globalLongShortAccountRatio`)의 한쪽 쏠림**이고 원문도 "95% 한쪽 → 반대 진입 통계 다수"라는 서술뿐이다 → **`미검증`(표본·기간·방법론 미기재)**.
3. **HMM 4-state regime**(대각공분산·VIX covariate, soft 유지). ⚠️ **`미검증`(근거 문서 부재, 2026-08-16)** — research/references 전체에 HMM 서술 0건. 남은 근거는 [LEDGER §1-b](../../../guide/LEDGER.md) "논문 #9/#10 HMM regime"(maturity **B**) 행 하나이고 논문 본문은 repo 미보존.
4. **Factor parsimony > ML factor-hunt** — 즉 **팩터를 적게 유지하는 편이 머신러닝으로 팩터를 대량 발굴하는 것보다 낫다**. 근거로 든 게이트 2종: **0-A**(하드코딩·추정값 금지 = 검증 안 된 팩터를 애초에 못 들어오게 하는 규율)과 **fee_edge**(수수료·슬리피지 차감 후에도 엣지가 남는지 검사). ⚠️ **`미검증`** — "실증 지지"라 적었으나 이를 뒷받침하는 백테스트·표본이 repo에 없다.
5. **유동성 sweep-reclaim + VPVR S-R**. → [orderflow_microstructure](research/orderflow_microstructure.md) · [onchain_signals](research/onchain_signals.md)

## 🔌 즉시 배선 가능 무료 데이터소스

- **Coinalyze** `api.coinalyze.net/v1` — OI/funding/predicted-funding/liquidation/LSR history(무료, 키 필요). **(2026-05 조사 시점 — 현행 미재확인)**
- **Coin Metrics Community** `community-api.coinmetrics.io` — reference rates·on-chain(무료·키불요). **(2026-05 조사 시점 — 현행 미재확인)**
- → **관측 계층(데이터 수집 단계)에서 비어 있던 입력값**(거래소 순유출입 netflow · 선물-현물 괴리 basis-deviation · 청산 밀집구간 liquidation-cluster)을 메운다. 읽기 전용(read-only) 경계 안 — 주문·상태 변경 없음.

## 📂 카테고리

**references/** — 서지·불변 지식 베이스
- [coin_bot_references_100](references/coin_bot_references_100.md) — 코인봇 참고문헌 100선(A~M 12분류)
- [chart_analysis_knowledge](references/chart_analysis_knowledge.md) — 차트분석 11대 원칙 + 공식 인덱스(PDF 원문)

**research/** — 매매법·지표 조사 (5개 채널)
- [00_summary](research/00_summary.md) — 통합 인덱스
- [traders_classic](research/traders_classic.md) — 클래식(Wyckoff·Brooks·DeMark·Bollinger 등)
- [traders_crypto](research/traders_crypto.md) — 코인(Cobain·Hsaka·GCR 등)
- [onchain_signals](research/onchain_signals.md) — 온체인(MVRV·NUPL·SOPR·Netflow 등) — ⭐5 근거
- [orderflow_microstructure](research/orderflow_microstructure.md) — 오더플로(StopHunt·Liq Cascade·OBI·AVWAP 등) — ⭐1·5 근거
- [sentiment_macro](research/sentiment_macro.md) — 센티먼트·매크로·옵션(F&G·DXY·FOMC·Max Pain·GEX 등) — ⭐2 근거

## 2026-09-13 X likes 유입 (코인 직접분 + 주식과 공유하는 항목 포인터)

- **적응형 추세추종 150+ 페어 논문**(@0xTatara — 변동성 레짐에 따라 조정, 6시간 모멘텀 시그널 + 70/30 롱숏 배분, 36개월 OOS Sharpe 2.41·MDD −12.7%·Calmar 3.18 주장) — **서지·링크 부재 `미확인`**, 수치는 트윗 주장. 재조사 시 제목 검색 후 원문 확보 전 인용 금지. 구조(레짐별 파라미터 + 다페어 롱숏)만 아이디어 후보.
- **CVD/오더북 히트맵 광고**(@tika_grabit)·**Wintermute 지갑 독성 모델 학습 일화**(@OctopusTakopi) — 폐기(광고·일화).
- **주식 README와 공유(코인에 그대로 적용)**: [필터 대신 스케일러](../stocks/README.md#필터-대신-스케일러--레짐-필터의-n-함정--변동성-타깃팅-2026-09-13)(이진 레짐 게이트 → 연속 사이즈 곱수, §3-O④ 실사고 근거) · [백테스트 유죄 추정 4단](../stocks/README.md)(잔차·OOS+비용+다중검정·시도 횟수 기록·생존 사이즈) · [자동 전략 탐색 + Claude↔Codex 직무 분리](../stocks/README.md) · 에이전트 계층 분리·"어떤 봇도 자기 산출을 채점하지 않는다"·리스크 봇 무협상 = [ai/agents 트레이딩 규율](../../ai/agents/README.md).
- 실행 계획 = [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §G.

## 코인 고유 검증 게이트 — 퍼페추얼 명세·24/7 데이터 (2026-09-15)

> 두 시장 공통 판정 기준(다중검정·교차검증·데이터품질·거래비용·사이징·킬스위치·보고 기만)은 **[../COMMON.md §6~§12](../COMMON.md)** 가 SSOT다. 여기는 코인에만 걸리는 게이트만 둔다.

### 1. 펀딩·마크가격 — 계약 명세를 모르면 PnL이 틀린다
| 항목 | 명세 | 백테스트 결정 |
|---|---|---|
| 펀딩요율 공식 | `F = [Average Premium Index(P) + clamp(interest rate − P, 0.05%, −0.05%)] / (8 / N)` (N = 시간당 정산 간격) | 펀딩을 상수·평균으로 근사하면 캐리 전략 PnL이 틀린다. 실제 요율 시계열을 쓰고, 클램프 한계(±0.05%)에 붙는 구간을 따로 본다 |
| 기본 정산 간격 | **8시간** — 00:00 / 08:00 / 16:00 UTC | 보유가 정산 시각을 넘는지로 펀딩 부과 여부가 갈린다. 봉 단위 근사 금지 |
| 기본 이자율 | 일 **0.03%**(8시간 정산 기준 간격당 0.01%) — 심볼별 예외 존재 | 심볼마다 다르므로 하드코딩 금지 |
| 프리미엄 인덱스 | `P = [Max(0, Impact Bid − Price Index) − Max(0, Price Index − Impact Ask)] / Price Index` (Impact Bid/Ask = Impact Margin Notional 체결 평균가) | 펀딩은 **호가 깊이 기반**이지 체결가 기반이 아니다. CVD·체결 기반 피처로 펀딩을 설명하려면 이 차이를 전제에 넣는다 |
| 청산 기준가 | **마크가격**(Last Price 아님) | 백테스트가 Last Price로 청산·스톱을 계산하면 실제와 다른 청산이 나온다. 스톱·청산 시뮬레이션은 마크가격으로 |

**근거**: Binance 공식 FAQ [Introduction to Binance Futures Funding Rates](https://www.binance.com/en/support/faq/detail/360033525031) 및 [Liquidation Protocols](https://www.binance.com/en/support/faq/detail/360033525271) — 2026-09-15 실확인. ⚠️ **거래소·심볼마다 다르고 공지로 바뀐다**(2025-09-18 공식 공지로 공식 자체가 개정됨). 다른 거래소(Bybit·OKX 등) 명세는 **미확인** — 배선 전 각 거래소 문서 직접 확인.

> 기존 ⭐2 "funding-arb 95% 청산 함정"(`미검증` — 원 수치는 펀딩비가 아니라 CEX 롱숏 **계정 비율**) → **이번 근거**: 펀딩 자체의 정의·한계는 위 표로 확정. 95% 수치는 여전히 `미검증`이며 별개 주장이다.

### 2. 24/7 시장의 데이터 품질 게이트 (COMMON §7 위에 추가)
| 축 | 조건 | 결정 |
|---|---|---|
| 타임존·봉 경계 | 24/7이라 "장 마감"이 없다. UTC 일봉·KST 일봉·거래소별 봉 경계가 섞이면 같은 지표가 다른 값을 낸다 | 저장은 UTC 단일, 봉 경계 정의를 소스별로 명시. 일봉 기준 변경은 레짐 단절로 취급 |
| 상장폐지 페어 | 델리스팅된 심볼이 유니버스에서 빠지면 **코인 생존편향**은 주식보다 크다(토큰 소멸률이 높다) | 델리스팅·거래정지 심볼을 포함한 유니버스로 재검증. 미포함 백테스트는 기각(COMMON §7) |
| 거래소 간 가격 불일치 | 같은 심볼이 거래소마다 다르다. 인덱스 가격 ≠ 단일 거래소 체결가 | 시그널 소스 거래소와 체결 거래소를 명시. 다르면 그 차이를 비용으로 계상 |
| 거래량 신뢰도 | 보고 거래량에 워시 트레이딩이 섞인다 | 거래량 기반 피처는 거래소별로 분리해 안정성 확인. 통합 거래량 단일 시계열 사용 금지 |
| 정지·다운타임 | 거래소 API 장애·유지보수 구간의 결측 | 결측을 전방 채움(ffill)하면 그 구간에서 가짜 무변동이 생긴다. 결측은 결측으로 두고 그 구간 거래를 배제 |
| 온체인 데이터 리비전 | 리오그·재집계로 과거 값이 바뀐다 | 수집 시점 스냅샷을 보존(PIT). 현재 API 값으로 과거를 채점하면 룩어헤드 |

### 3. 레버리지·청산 (COMMON §9 위에 추가)
- **조건**: 무기한 선물은 레버리지가 기본값으로 붙는다. → **결정**: 명목 노출이 아니라 **청산가까지의 거리**를 사이징 기준으로 쓴다. 청산가는 마크가격 기준이므로 스톱은 청산가보다 **먼저** 도달해야 한다. 스톱이 청산가 밖이면 그 전략은 스톱이 없는 전략이다(S0).
- **조건**: 청산 캐스케이드 구간에서는 슬리피지가 정상 구간 추정치와 다르다. → **결정**: 충격 모형(COMMON §8 제곱근 법칙)의 파라미터를 평시/캐스케이드로 분리 추정하거나, 캐스케이드 구간 진입을 금지한다.
- **조건**: 펀딩 수취 캐리는 양(+)의 기대값이면서 꼬리가 음(−)이다. → **결정**: 샤프로 채택 금지(COMMON §11 음의 스큐). 최대낙폭·청산 시나리오로만 판정.

**적용**: strategy-reviewer·quant-analyst 반증 시 필수 대조 · 크립토 채점표 SSOT는 여전히 **부재**(quant-analyst는 크립토 채점 요청 시 `미확인` 반환 유지).
