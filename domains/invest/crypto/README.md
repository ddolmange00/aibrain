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
