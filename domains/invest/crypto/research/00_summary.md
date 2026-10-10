---
type: research
status: active
updated: 2026-08-16
tags: [aibrain, crypto, research, signals, index]
parent: crypto
title: 크립토 시그널 후보 조사 — 통합 인덱스
summary: 5개 분야 병렬 조사(원 조사일 2026-05-16)를 aibrain 백과사전으로 이관한 통합 인덱스.
---
# 크립토 시그널 후보 조사 — 통합 인덱스

> 5개 분야 병렬 조사(원 조사일 2026-05-16)를 aibrain 백과사전으로 이관한 통합 인덱스.
> 코인선물 방향성 매매에 쓸 수 있는 시그널·필터 후보 카탈로그. 지식·출처는 무손실 보존, 구현 상태는 일반화.
> 상세본 = 같은 폴더의 5개 파일. 부모 공통 = [../README.md](../README.md).

## 0. 조사 분야 5개

| # | 분야 | 후보 수 | 대표 Top 3 | 상세 |
|---|---|---|---|---|
| 01 | 클래식 트레이더 | 12 | WyckoffSpring+UTAD / AlBrooksSecondEntry / TDSequential13 | [traders_classic.md](traders_classic.md) |
| 02 | 코인 유명 트레이더 | 12 | HTFSwingFailure / FearGreedContrarian / BTCDominanceAltRotation | [traders_crypto.md](traders_crypto.md) |
| 03 | 온체인 지표 | 12 | LongShortRatioExtreme / MVRVRegimeGate / FearGreedContrarian | [onchain_signals.md](onchain_signals.md) |
| 04 | Order Flow / Microstructure | 11 | StopHuntReversal / LiquidationCascadeFade / OISqueezeBreakout | [orderflow_microstructure.md](orderflow_microstructure.md) |
| 05 | Sentiment / Macro / Options | 18 | FearGreedExtreme / FOMC·CPI Blackout / DVOLContraction | [sentiment_macro.md](sentiment_macro.md) |

총 후보 약 65개(중복 정리 후 ~58개). 5개 분야 Top 3 합산 → FearGreed 계열 중복 1개 제거 → **14개 핵심 후보**.

> 2026-08-16 보정 — 아래 표가 **13행**이라 이 "14개"와 어긋나 있었다. 누락 = **DVOLContraction**(분야 05 Top 3의 세 번째, `sentiment_macro.md` §Top 3) → 14행으로 추가해 정합.

## 1. 통합 우선순위 후보 (P0급 12개 + 안전망)

| # | 후보 이름 | 분야 | 진입 컨셉 (요약) | 외부 데이터 | 근거 |
|---|---|---|---|---|---|
| 1 | **WyckoffSpring** | 클래식 | swing low 거짓 이탈 + 회복 + 거래량 폭증 | 없음(캔들) | 01 |
| 2 | **WyckoffUTAD** | 클래식 | swing high 거짓 돌파 + 반락 (Spring 미러) | 없음(캔들) | 01 |
| 3 | **AlBrooksSecondEntry** | 클래식(메타) | 1차 진입 실패 후 같은 방향 2차 진입 | 없음(캔들) | 01 |
| 4 | **TDSequential13** | 클래식 | TD Setup 9 + Countdown 13 카운팅 | 없음(캔들) | 01 |
| 5 | **HTFSwingFailure** | 코인(DonAlt) | 1d/4h swing 거짓 wick + 같은 봉 회복 | 없음(캔들) | 02 |
| 6 | **BTCDominanceAltRotation** | 코인 | BTC.D 하향 break + 알트 ETH/BTC 상승 | CoinGecko(무료) | 02 |
| 7 | **LongShortRatioExtreme** | 온체인 | Binance L/S Ratio ≤0.5 또는 ≥4.0 | Binance Futures(무료) | 03 |
| 8 | **MVRVRegimeGate** | 온체인 | MVRV Z 사이클 단계 → 엔진 가중 게이트 | LookIntoBitcoin(무료 스크래핑) | 03 |
| 9 | **FearGreedExtreme** | Sentiment | F&G ≤20 → long / ≥80 → short + 반전 캔들 | Alternative.me(무료) | 02·03·05 |
| 10 | **StopHuntReversal** | Order Flow | swing 거짓 이탈 + aggTrade 흡수 | aggTrade WS | 04 |
| 11 | **LiquidationCascadeFade** | Order Flow | 1분 청산 ≥5M USDT + 반전 캔들 | forceOrder WS | 04 |
| 12 | **OISqueezeBreakout** | Order Flow | OI 4h +8% + 가격 횡보 + 박스 돌파 | Binance OI REST | 04 |
| 13 | **FOMC/CPI Blackout** | Sentiment(안전망) | 발표 ±N분 진입 차단 | FRED(무료) | 05 |
| 14 | **DVOLContraction** | Sentiment(옵션) | DVOL < 40(z < −1) + 15m BB 스퀴즈 + 1h EMA20 break → 방향 추종 | Deribit public(무료·인증 불필요) | 05 |

## 2. 즉시 우선 권장 Top 7

방향성 매매에 부합 + 외부 데이터 무료/기흡수 + 임팩트 큰 순:

| 순위 | 후보 | 사유 |
|---|---|---|
| 1 | **WyckoffSpring + UTAD** (페어) | 외부 데이터 없음, 양방향 커버, 즉시 구현 |
| 2 | **StopHuntReversal** | aggTrade WS 기반. swing 거짓 이탈 + 흡수 강한 패턴 |
| 3 | **LiquidationCascadeFade** | 청산 cascade 직후 reversal — 실전 검증 패턴 |
| 4 | **HTFSwingFailure** | DonAlt 검증 패턴, 외부 데이터 없음 |
| 5 | **AlBrooksSecondEntry** (메타) | 기존 엔진 위에 얹어 승률 향상 |
| 6 | **FearGreedExtreme** | 무료 API, 3개 분야 모두 Top 3 추천 |
| 7 | **LongShortRatioExtreme** | Binance 무료 API, contrarian |

## 3. 구현 워크플로 (분류형)

- **단계 A**: WyckoffSpring + UTAD + AlBrooksSecondEntry — 외부 데이터 0, 캔들 패턴만.
- **단계 B**: StopHuntReversal + LiquidationCascadeFade — aggTrade/forceOrder WS. 청산 시계열은 백테스트 부재 → 운영 검증.
- **단계 C**: HTFSwingFailure + FearGreedExtreme + LongShortRatioExtreme — 무료 REST API 신규 통합.
- **단계 D**: 백테스트 매트릭스 재실행 + 무기 세트 재정렬(TF×preset).

## 4. 후보 공통 부합 조건 (설계 원칙)

- 페이퍼/데모 실행 모드 부합 — 실거래 발주 코드 추가 금지(엔진 안전 가드).
- 외부 API 무료 또는 기흡수.
- 기존 시그널과 진입 패턴 중복 회피(보완 관계는 명시).
- 추정 금지·책임 회피 금지·잔여 TODO 금지.
- kill switch / 일손실 한도 / 승인 심볼 제한 준수(우회 금지).
