---
type: research
status: active
updated: 2026-08-16
tags: [aibrain, crypto, research, signals, crypto-traders]
parent: crypto
title: 코인 유명 트레이더 매매법 조사 (원 조사일 2026-05-16)
summary: 방향성 매매 시그널 후보 발굴을 위한 코인 유명 트레이더 매매법 조사. 지식·출처 무손실 보존, 구현 상태는 일반화.
---
# 코인 유명 트레이더 매매법 조사 (원 조사일 2026-05-16)

> 방향성 매매 시그널 후보 발굴을 위한 코인 유명 트레이더 매매법 조사. 지식·출처 무손실 보존, 구현 상태는 일반화.
> 인덱스 = [00_summary.md](00_summary.md). 부모 = [../README.md](../README.md).

---

## 1. 트레이더별 핵심 매매법

### 1-1. Crypto Cobain (@CryptoCobain) — 추세 + 펀딩 + 청산

CTO 출신, BitMEX 시절부터 활동. 펀딩비와 청산 데이터를 활용하는 컨트래리언 + 모멘텀 혼합형.

- **룰 1: 펀딩비 극단값 컨트래리언**
  - 펀딩 +0.05% 이상 지속(8h 기준) + OI 신고가 → 단기 숏 (3~5%)
  - 펀딩 −0.03% 이하 + 가격이 1d EMA 위 → 롱 스윕 매수
- **룰 2: 청산 캐스케이드 후 반전**
  - 1시간 내 대규모 청산($50M+) 발생 후 첫 회복 캔들(volume spike)에서 반대 방향 진입. SL: 청산 wick 외부 0.2~0.5%
- **룰 3: OI 신고가 + 가격 신고가 미달성 (bearish divergence)** → 숏 신호
- 출처: 펀딩비/청산 관련 일반 트레이딩 룰 인용 (Coinbase, Phemex, Gate)

### 1-2. Hsaka (@HsakaTrades) — 데이트레이딩

- **룰 1: 스윕 + 리클레임 (SFP 변형)** — 직전 swing high/low 일시 돌파(wick) 후 같은/다음 캔들이 range 내부 마감. 4h가 가장 신뢰, 진입은 1h/15m 트리거
- **룰 2: HTF → LTF 톱다운** — 큰 시간프레임(4h+) 방향 먼저 확정 → 작은 시간프레임은 트리거 용도
- **룰 3: 최근 가격 액션에 더 큰 가중치** — 1주일 전 레벨보다 최근 24h 레벨 우선
- **룰 4: Demand/Supply Zone 진입** — 강한 임펄스 캔들이 시작된 base 영역 재방문 시 진입
- 출처: Scribd "Trading Tips From Hsaka" 공개 PDF

### 1-3. Pentoshi (@Pentosh1) — 매크로 + 차트

- **룰 1: 스케일 인(Scale-In)** — 목표 진입가를 미리 분할(예: 4단계 ladder). 시장이 자기에게 오게 두고 추격 매수 금지
- **룰 2: 매크로 다운트렌드에서는 spot only, no leverage** — 청산 리스크 차단
- **룰 3: 펀더멘털 + 차트 confluence** — 언락/언스테이킹 큐 등 supply overhang 체크
- 출처: CoinDesk 2025-10 인터뷰

### 1-4. CryptoKaleo (@CryptoKaleo) — 차트 분석

- **룰 1: 클래식 차트 패턴** (Inverse H&S 84%, H&S 82%, Double Bottom 82% success rate 기준 ⚠️ 미검증(출처 방법론 부재) — 원 통계의 표본·시장·시간대 미기재. Bulkowski 류 주식 패턴 통계를 코인에 그대로 옮긴 것인지도 미확인) — 네크라인 break + retest 후 진입
- **룰 2: 알트코인은 BTC가 안정될 때만 매매** — BTC 변동성 ↑ 구간은 알트 관망
- 출처: TradingView CryptoKaleo 프로필 + altfins 패턴 가이드

### 1-5. DonAlt (@CryptoDonAlt) — 스윙 트레이딩

가장 코드화하기 쉬운 룰을 보유.

- **룰 1: HTF SFP (Swing Failure Pattern)** — 일봉/주봉에서만 진입. 직전 swing 돌파 후 같은 일봉이 range 내부 마감 시 다음 봉 진입. SL: 0.2~0.5% beyond wick. TP: 직전 반대 swing
- **룰 2: 수평 S/R only, 추세선 무시** — 기관이 추세선 안 보기 때문
- **룰 3: 인디케이터 무시, "blood/euphoria" 만 본다** — 패닉 매수 / 유포리아 매도
- **룰 4: 주봉/월봉 신호 대기** — 빈번 매매 금지
- 출처: Bitget "DonAlt Strategy Guide" 2026, IQ.wiki

### 1-6. Cobie (@cobie) — 매크로 사이클 + 알트 전환

- **룰 1: 사이클 후반 BTC → ETH → 대형 알트 → 소형 알트 로테이션** — BTC.D 하락 + ETH/BTC 상승 시 알트 비중 증가
- **룰 2: Long the Long Trade** — 메가 트렌드(사이클) 잡으면 끝까지 보유
- 출처: Token Dispatch "Cobie: The Long Trade"

### 1-7. GCR (@GiganticRebirth) — 거시 + 컨트래리언

- **룰 1: 역추세(Reverse Trade) 마스터** — 시장 컨센서스 반대 베팅. 단, 펀더멘털 결함 확실할 때만 (LUNA 숏 사례)
- **룰 2: 알트는 사이클 반전 초입에서 리스크 ↑, 강세 후반은 리스크 ↓** — 일반 통념과 반대
- **룰 3: 거시 이벤트(대선/정책) 베팅** — 정치 폴리마켓 + 알트 베타
- 출처: ARKM Research, Phemex Academy

### 1-8. Benjamin Cowen — 데이터 기반

- **룰 1: Risk Metric 기반 동적 DCA** — Risk Score 0~1 (가격, 20W SMA, fair value, 시간 변수 합성). <0.3 aggressive buy, >0.7 scale out, >0.85 aggressive sell
- **룰 2: 로그회귀밴드(Logarithmic Regression Bands)** — fair value 이탈 시 매매
- 출처: Into the Cryptoverse, TradingView "Benjamin Cowen's Simplified Risk Metric"

### 1-9. Murad Mahmudov (@MustStopMurad) — 알트/밈 사이클

- **룰 1: Cult Coin 필터** — 6개월 이상 생존 / 온체인 유기적 홀더 증가(concentrated whale 제외) / 75% 드로다운 견디는 커뮤니티
- **룰 2: 하이퍼-갬블링 vs 컬트** 분리 — 신규 밈 단기 트레이딩, 컬트는 장기 보유
- 출처: Token2049 발표, Cointelegraph, Bitcoin Magazine

### 1-10. Inversebrah (@inversebrah) — 컨트래리언

- **룰 1: Fear & Greed Index 컨트래리언** — F&G ≤ 20 (Extreme Fear) aggressive buy / ≥ 80 (Extreme Greed) aggressive sell. 1145% return vs buy-and-hold 백테스트 사례 ⚠️ 미검증(출처 방법론 부재) — sentiment_macro.md의 +1,145%와 같은 출처로 보이며 방법론 기재 없음
- **룰 2: 크립토 트위터(CT) 유포리아 정량화** — 유명 인플루언서 동시 불리시 → 단기 숏
- 출처: AInvest 컨트래리언 플레이북, Zignaly F&G 가이드

### 1-11. Jason Pizzino — 사이클 분석 (유튜브)

- **룰 1: Wyckoff 사이클 + 12주 MA 횡단**
- **룰 2: 분기별 사이클 timing** — 거시 + 차트 confluence
- 출처: YouTube 채널 (검색 한계로 일반 사이클 분석 참조)

### 1-12. 불장단타왕 (YouTube, 한국) — 이평선 기반 단타/스캘핑 (조사일 2026-07-09)

재량(discretionary) 단타 전문. 자막 4영상 정독(이평선매매법 ho6Kx_L3yQo·롱치는법 auvIK0xz-_s·이런자리에서만 NQ3YmqfGQRE·단타졸업 uiVom54dZi0). ⚠️ "70억 수익" 자칭·미검증. 감/본능 재량 비중 큼(코드화 한계). **단 정량 백테로 얻은 통설과 독립 수렴하는 대목이 다수 = 모델-독립 확증 가치.**

- **룰 1: ㄴ자(니은자) 매매 — 핵심 셋업.** 5분봉 50 MA가 아래·캔들이 그 50선을 밟고 반등, 200선을 위에 두고 **50↔200 이격(갭)을 먹는다**. 이격 벌어짐 + higher-low + 골든크로스 형성 = 롱 RR 우위. 프랙탈: 같은 ㄴ자가 4h=스윙, 15m=단타.
- **룰 2: 진입 품질 = MA 접근 방식.** 횡보하며 MA와 만남(삼각수렴)=최고. **밑에서 수직으로 MA에 박으면 저항**(입사각/반사각 — 각도로 접근해 튕겨야 반등). 돌파 직후 매수 금지 → 되밟기(retest) 후.
- **룰 3: 거래량/거래대금 = 근본, 이평선은 근거일 뿐.** 거래대금 없는 코인/저변동장 단타 불가. **지지 채널 닿아도 거래량(선물 반대매매 청산) 터져야 롱.** 거래량 없는 상승 = 자전 → 피날레 후 하락.
- **룰 4: 롱 메인·숏 서브.** 시스템상 롱=손실유한(1x 청산없음), 숏=손실무한(1x도 청산). 사이클 끝자락=다음 상승이라 숏 물림 치명. 숏은 무조건 단타(중간익절, 최대 100%).
- **룰 5: Selectivity(추세변곡 기다림).** Buffett "wait for your pitch". 변곡 TF가중 일봉100%/4h80%/1h50%. **모든 파동 발라먹지 마라**(추세 끝까지 먹으려다 3번째 물림, "2승0패 > 3승1패").
- **룰 6: 사이징(최강조).** 분할진입(확신無 소액/확신 크게). 풀시드 금지. **저변동장=배율↓(3~5배)**. 손실 시 시드 확 줄여라(복구하려 배율/시드↑ = 파산). "거래량가중 100(VWMA)"에서 1차 익절→이후 200선 목표 상향. ⚠️ 그의 "수납매/배율↑ 물타기"(손실측 avg-down)는 재량 게이트("근거 이탈 전")에 의존 — **봇에 그대로 넣으면 마틴게일, 도입 금지**.
- **룰 7: RR.** 손익비 1:1 = 홀짝도박 → 진입 금지. 최소 1:3 자리만. 큰 프레임 저항 확인(1분봉만 보면 낭떠러지).
- **CRYPTO_PROJECT 매핑**: 룰1/2 = EMA `trend_pullback`·L1 HTF align·`reversal_candle`(눌림품질)·`approach_char` observe. 룰3 = `scalp squeeze(fee_floor)`·`저변동 -EV`·CAPITULATION observe(백테 독립확증). 룰5 = `레버=selectivity`·저빈도. 룰7 = SEQ/blended RR gate. 봇 적용 아이디어 = CRYPTO `pipeline/IDEAS.md` IDEA-불장단타왕(VWMA 익절앵커·MA 접근각도 피처·저변동 사이징 레버).
- 출처: YouTube @불장단타왕 자막(auto-sub, yt-dlp). 검증법 = 우리 백테/실코드 대조(다수 수렴).

---

## 2. 시그널 엔진 후보 (구조화)

> 우선순위: P0 = 즉시 구현, P1 = 차주, P2 = 검토 후 결정

| # | 엔진 이름 | 진입 조건 | SL | TP1 | TP2 | 외부 데이터 | 우선순위 |
|---|---|---|---|---|---|---|---|
| 1 | **HTFSwingFailure** (DonAlt SFP) | 1d/4h swing high(low) wick 돌파 + 같은/다음 봉 range 내부 마감 | wick 외부 0.3% | 직전 반대 swing 50% | 직전 반대 swing 100% | 캔들만 | **P0** |
| 2 | **FearGreedContrarian** (Inversebrah) | F&G ≤ 20 → 롱 / ≥ 80 → 숏 + 일봉 반전캔들 confirm | 진입가 −5% (롱) | +5% | +10% | alternative.me F&G API | **P0** |
| 3 | **BTCDominanceAltRotation** | BTC.D 50일선 하향 break + BTC 가격 횡보(ATR 축소) + 알트 ETH/BTC 상승 → 알트 롱 | −3% | +5% | +10% | TradingView BTC.D | **P0** |
| 4 | **OIPriceDivergence** | 가격 신고가 but OI 미달성 → 숏 / 가격 신저점 but OI 감소 → 롱 | swing 외부 | 1.5R | 3R | Binance Futures OI | **P1** |
| 5 | **StablecoinInflowSurge** | USDT/USDC 거래소 inflow 24h 합계 $200M↑ + BTC funding 중립 → 롱 (48~72h 선행) | −3% | +5% | +10% | CryptoQuant / Glassnode | **P1** |
| 6 | **ExchangeOutflowAccum** | BTC/ETH 거래소 잔고 30일 추세 하락 + 가격 −10~20% 조정 → 분할 롱 | −7% | +10% | +20% | Glassnode / CryptoQuant | **P1** |
| 7 | **DemandZoneRevisit** (Hsaka) | 강한 임펄스 캔들(volume 2σ↑)의 base 영역 재방문 + 반전캔들 | base 외부 | 1.5R | 3R | 캔들 + volume | **P1** |
| 8 | **RiskMetricDCA** (Cowen) | risk_score = z(price, 20W SMA, log regression) ∈ [0,1]. <0.3 점진 매수, >0.75 점진 매도 | n/a (DCA) | n/a | n/a | 자체 계산 | **P2** |
| 9 | **OIATHFundingExtreme** | OI 신고가 + funding ≥ +0.05% 8h 지속 → 숏 reversal | OI ATH 가격대 +2% | −3% | −6% | OI + funding | **P1** |
| 10 | **InfluencerEuphoria** | CT(뉴스/소셜) "ATH/moon/parabolic" 키워드 24h count 90% percentile 초과 → 숏 | +5% | −3% | −7% | NewsAPI + 소셜 모니터 | **P2** |
| 11 | **ScaleInLadder** (Pentoshi) | 매크로 다운트렌드 확인 시 4단계 −2%/−4%/−6%/−8% 지정가 ladder | −10% | +5% | +10% | 매크로 컨텍스트 | **P2** |
| 12 | **MultiTFConfluence** (Hsaka) | 4h 추세 방향 + 1h pullback + 15m 반전캔들 3중 정합 | 15m swing | 1.5R | 3R | 캔들만 | **P1** |

---

## 3. 즉시 구현 권장 Top 3

### Top 1: HTFSwingFailure (P0)
- DonAlt가 공개적으로 65% 승률을 **주장**하는 룰. ⚠️ 미검증(출처 방법론 부재) — 자기보고 수치이고 검증 가능한 거래기록·표본이 없다. 일봉/주봉 신호만 사용 → 시그널 수 적고 노이즈 낮음. LTF(15m~1h) 중심 셋업에 HTF 보강 효과 큼. 외부 데이터 없이 캔들만으로 구현 가능.
- 구현 난이도: 낮음. 추가 데이터: 없음(1d/4h 캔들 활용).

### Top 2: FearGreedContrarian (P0)
- alternative.me 무료 공개 API, 일봉 기반 → 호출 비용 미미. 추세 추종 일색을 컨트래리언 진입으로 보완. 백테스트 1145% return 근거. ⚠️ 미검증(출처 방법론 부재) — 상동(방법론 부재).
- 구현 난이도: 매우 낮음. 추가 데이터: `https://api.alternative.me/fng/?limit=30` (무료, 키 불필요).

### Top 3: BTCDominanceAltRotation (P0)
- 알트 심볼 확장 시 필수 게이트. 알트 진입 타이밍을 거시 신호로 컷오프. 거시-알트 연결 로직 확보.
- 구현 난이도: 중간(BTC.D 소스 확보 + ETH/BTC ratio 계산). 추가 데이터: CoinGecko `global` 엔드포인트(`market_cap_percentage.btc`).

---

## 4. 참고 URL

1. [Crypto Funding Rates: How to Trade Them — Altrady](https://www.altrady.com/blog/crypto-trading-strategies/crypto-funding-rates-explained)
2. [Trading Tips From Hsaka — Scribd PDF](https://www.scribd.com/document/643002988/Trading-tips-from-Hsaka)
3. [DonAlt Strategy Guide — Bitget Academy](https://www.bitget.com/academy/donalt-and-crypto-trading-in-2026-a-comprehensive-guide-for-american-beginners)
4. [Cobie: The Long Trade — Token Dispatch](https://www.thetokendispatch.com/p/cobie-the-long-trade)
5. [GCR Crypto: From $1K to $1B — Phemex Academy](https://phemex.com/academy/who-is-gcr-crypto-anonymous-trader-journey)
6. [Benjamin Cowen Risk Metric — TradingView Script](https://www.tradingview.com/script/H4iCbDci-Benjamin-Cowen-s-Simplified-Risk-Metric/)
7. [Murad's Memecoin Supercycle Thesis — Bitcoin Magazine](https://bitcoinmagazine.com/culture/murads-memecoin-supercycle-bitcoin-aligned)
8. [Pentoshi HYPE Position Analysis — CoinDesk](https://www.coindesk.com/markets/2025/10/18/analyst-says-he-nibbled-hype-below-usd34-eyes-usd28-area-as-downtrend-persists)
9. [Swing Failure Pattern Strategy — QuantVPS](https://www.quantvps.com/blog/swing-failure-pattern-strategy)
10. [BTC Dominance Zones for Altseason — TradingView Indicator](https://www.tradingview.com/script/TFK1ZiOg-BTC-Dominance-Zones-For-Altseason/)
11. [Whale Watching: On-Chain Signals for Crypto Traders — Blofin](https://blofin.com/en/academy/education/whale-watching-on-chain)
12. [Fear and Greed Contrarian Playbook — AInvest](https://www.ainvest.com/news/seizing-undervalued-crypto-opportunities-extreme-market-fear-contrarian-playbook-bitcoin-fear-greed-index-2512/)
13. [Open Interest Divergence Strategy — Gate.com Wiki](https://www.gate.com/crypto-wiki/article/how-do-crypto-derivatives-market-signals-predict-price-movements-futures-open-interest-funding-rates-liquidation-data-long-short-ratio-and-options-explained-20260129)
14. [Altseason Index Guide — KuCoin](https://www.kucoin.com/learn/crypto/what-is-altcoin-season-and-how-to-trade-altcoins)
15. [Hsaka Twitter/X Profile](https://twitter.com/hsakatrades)
16. [Murad Mahmudov Twitter/X Profile](https://x.com/muststopmurad)

---

## 5. 데이터 소스 노트

- **F&G API**: 키 불필요, 일 1회 호출로 충분. 별도 client 모듈 권장.
- **BTC.D**: CoinGecko `global` 엔드포인트(`/api/v3/global`) → `market_cap_percentage.btc` 필드.
- **OI**: Binance Futures `/fapi/v1/openInterest` 무인증 호출.
- **Stablecoin 인플로우**: CryptoQuant 유료. 대안: Binance USDT 잔고 변화 polling(불완전하나 무료).
- **메타 결정**: 엔진 수 증가 시 동시 시그널 충돌 처리 룰(우선순위 / weighted vote) 추가 설계 필요.
