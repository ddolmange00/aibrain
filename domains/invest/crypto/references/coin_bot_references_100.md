---
type: reference
status: active
updated: 2026-08-16
tags: [crypto, references, futures, bibliography]
parent: crypto
title: 코인선물 봇 참고자료 100선 (백과사전 서지)
summary: 코인선물 자동매매 시스템 구축용 참고문헌 큐레이션 (12카테고리 A~M). 부모 도메인 = ../README.md.
---
# 코인선물 봇 참고자료 100선 (백과사전 서지)

> 코인선물 자동매매 시스템 구축용 참고문헌 큐레이션 (12카테고리 A~M). 부모 도메인 = [../README.md](../README.md).
> 순수 서지 목록 — 특정 구현체의 진행상태 매핑은 제거하고 참고문헌 자체(**제목·주제**)만 보존.
> ⚠️ **2026-08-16 정정 — URL 미수록.** 구 헤더는 "제목·주제·**URL**만 보존"이라 약속했으나 **100항목 전체에 URL이 0건**이다(실측 `grep -c http` = 0). 각 항목은 제목·주제만 있으므로 **원본은 제목으로 검색해 직접 찾아야 한다.**

## A. Binance / 실행 API / Testnet

| # | 자료 |
|---|---|
| 1 | Binance USD-M Futures WebSocket API — 실시간 주문/연결 구조 |
| 2 | Binance Open Interest API — OI 수집용 |
| 3 | Binance Futures Demo Trading 가이드 — 모의투자/testnet |
| 4 | Binance API 메인 문서 — API 키/거래 연결 개요 |
| 5 | Binance Futures Change Log — API 변경 추적 |
| 6 | Binance Futures WebSocket 업그레이드 공지 |
| 7 | CCXT Binance 문서 — 멀티거래소 라우터 후보 |
| 8 | CCXT Manual — exchange abstraction 설계 참고 |
| 9 | python-binance Futures 기능 목록 |
| 10 | Binance Delivery Testnet Signed Endpoint 예시 |

## B. 데이터 / 리서치 인프라

| # | 자료 |
|---|---|
| 11 | Tardis Binance USDS-M Futures 데이터 (2019~) |
| 12 | Kaiko — 기관용 크립토 데이터/인덱스 |
| 13 | CoinMarketCap — 코인 가격/시총 |
| 14 | Crypto.com Price Data — 보조 시장 데이터 |

## C. 백테스트 / 봇 프레임워크

| # | 자료 |
|---|---|
| 15 | vectorbt 공식 문서 — 대량 시그널 테스트 |
| 16 | vectorbt GitHub — 병렬 백테스트 |
| 17 | vectorbt fundamentals — 벡터화 백테스트 |
| 18 | Freqtrade 공식 문서 — 코인봇 구조 |
| 19 | Freqtrade GitHub |
| 20 | Freqtrade Backtesting |
| 21 | Freqtrade Exchange-specific Notes |
| 22 | Freqtrade Bot Basics |
| 23 | Backtrader 공식 문서 |
| 24 | Backtrader Introduction |
| 25 | Backtrader Quickstart |

## D. Perpetual Futures / Funding / Basis

| # | 자료 |
|---|---|
| 26 | Perpetual Futures Pricing 논문 |
| 27 | Fundamentals of Perpetual Futures |
| 28 | Fundamentals of Cryptocurrency Perpetual Futures and Swaps |
| 29 | Funding Rate Mechanism in Perpetual Futures |
| 30 | Cryptocurrency Perpetual Futures and Swaps review |
| 31 | Interest Rate Components in Perpetual Futures Funding |
| 32 | Temporal Dynamics of Microstructure in Funding Rates |

## E. Microstructure / Order Flow / Orderbook

| # | 자료 |
|---|---|
| 33 | Microstructure and Market Dynamics in Crypto Markets |
| 34 | Microstructure (peer-reviewed) |
| 35 | Explainable Patterns in Crypto Microstructure (OFI, spread, depth) |
| 36 | Order Flow and Crypto Returns |
| 37 | Order Flow and Crypto Returns PDF |
| 38 | Modelling Crypto Asset Order-Flow Imbalance |
| 39 | Nowcasting Bitcoin Crash Risk with Order Imbalance |
| 40 | Hawkes-based Cryptocurrency Forecasting via LOB |
| 41 | Order Book Asymmetry on Crypto Prices (Binance futures) |
| 42 | Bitcoin Multivariate Orderbook Features |

## F. Momentum / Reversal / Intraday

| # | 자료 |
|---|---|
| 43 | Intraday Return Predictability in Crypto Markets |
| 44 | Intraday Return Predictability PDF |
| 45 | Bitcoin Intraday Time Series Momentum |
| 46 | Bitcoin Intraday Time-Series Momentum PDF |
| 47 | High Frequency Momentum Trading with Crypto |
| 48 | Cryptocurrency Momentum and Reversal |
| 49 | Impact of Size and Volume on Crypto Momentum and Reversal |
| 50 | Intraday Return Curves of Bitcoin |
| 51 | Practical Applications of Crypto Momentum and Reversal |

## G. Volatility / Futures Dynamics / Liquidation

| # | 자료 |
|---|---|
| 52 | High-frequency Dynamics of Bitcoin Futures |
| 53 | Stylized Facts of High-Frequency BTC Time Series |
| 54 | Anatomy of a Crypto Cascade |
| 55 | Anatomy of Oct 10–11 2025 Liquidation Cascade |
| 56 | Liquidation Mechanisms in DeFi |
| 57 | FalconX Liquidation Cascade 분석 |

## H. Macro / Risk-on Risk-off / 시장 환경

| # | 자료 |
|---|---|
| 58 | Cryptocurrency Markets Microstructure (BTC vs 미국장 시간) |
| 59 | Intraday Return Predictability (FOMC, liquidity, jump) |
| 60 | Hong Kong Inverse Bitcoin ETF 기사 |
| 61 | Understanding Cryptocurrency Futures |
| 62 | MicroStrategy's Secret Sauce Is Volatility, Not Bitcoin |

## I. 리스크 관리 / 포지션 사이징

| # | 자료 |
|---|---|
| 63 | Gainium Position Sizing Calculator |
| 64 | Position Sizing Strategies (fixed %, Kelly) |
| 65 | Crypto Trading Risk Management Basics |
| 66 | Crypto Bot Risk Management 2026 (circuit breaker) |
| 67 | Essential Risk Management Tips |
| 68 | Risk Management Rules |

## J. 자동매매 시스템 설계 참고

| # | 자료 |
|---|---|
| 69 | Development of Crypto Bot Report (dry-run, Telegram) |
| 70 | Trading Bot Based on Smart Price Action |
| 71 | Adaptive Trading Strategies for Crypto |
| 72 | Freqtrade Strategies Repository |
| 73 | Backtrader Guide |
| 74 | CryptoDataDownload + Backtrader |
| 75 | Alpaca VectorBT Introduction |

## K. 기술적 분석 / 시그널 보조

| # | 자료 |
|---|---|
| 76 | Doji Candle Pattern (보조 신호로만) |
| 77 | Bollinger Band Squeeze 자료 |
| 78 | ATR Position Sizing 자료 |
| 79 | VWAP Reclaim 자료 |
| 80 | RSI Regime Filter (단순 과매수/과매도 X) |
| 81 | ADX Trend Strength |
| 82 | Volume Profile (지지/저항 zone) |
| 83 | Market Profile (value area) |
| 84 | Donchian Channel (breakout/retest) |
| 85 | SuperTrend (trailing stop) |

## L. 이벤트 / 뉴스 / 소셜

| # | 자료 |
|---|---|
| 86 | Consensus Miami 2026 기사 (stablecoin/security) |
| 87 | Crypto Stocks + Clarity Act 기사 |
| 88 | Coinbase/Hyperliquid CEX/DEX 유동성 |
| 89 | SEC/CFTC 규제 뉴스 모니터링 |
| 90 | Fed speech calendar (stand-down window) |
| 91 | Economic calendar (CPI/FOMC/NFP/PPI) |
| 92 | Earnings calendar (NVDA/TSLA/COIN/MSTR) |
| 93 | Stablecoin depeg monitoring |
| 94 | Exchange incident monitoring |

## M. 추가로 찾아볼 고급 주제

| # | 자료 |
|---|---|
| 95 | CVD / Cumulative Volume Delta |
| 96 | Footprint chart / cluster volume |
| 97 | Liquidation heatmap |
| 98 | Basis trade / cash-and-carry |
| 99 | Cross-exchange premium (Binance vs Coinbase/Kraken) |
| 100 | Regime-aware signal weighting |
