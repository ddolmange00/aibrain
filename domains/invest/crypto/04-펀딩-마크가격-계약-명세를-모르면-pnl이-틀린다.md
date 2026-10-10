---
title: 펀딩·마크가격 — 계약 명세를 모르면 PnL이 틀린다
summary: 펀딩요율 공식·정산 간격·프리미엄 인덱스·마크가격 청산 기준 — 백테스트 PnL이 틀어지는 계약 명세.
tags: [crypto]
status: active
updated: 2026-09-15
related: [README.md]
---

# 펀딩·마크가격 — 계약 명세를 모르면 PnL이 틀린다

> 장: [crypto — 코인·크립토 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

> 소속 절: 코인 고유 검증 게이트 — 퍼페추얼 명세·24/7 데이터 (2026-09-15)

> 두 시장 공통 판정 기준(다중검정·교차검증·데이터품질·거래비용·사이징·킬스위치·보고 기만)은 **[../COMMON.md §6~§12](../COMMON.md)** 가 SSOT다. 여기는 코인에만 걸리는 게이트만 둔다.

| 항목 | 명세 | 백테스트 결정 |
|---|---|---|
| 펀딩요율 공식 | `F = [Average Premium Index(P) + clamp(interest rate − P, 0.05%, −0.05%)] / (8 / N)` (N = 시간당 정산 간격) | 펀딩을 상수·평균으로 근사하면 캐리 전략 PnL이 틀린다. 실제 요율 시계열을 쓰고, 클램프 한계(±0.05%)에 붙는 구간을 따로 본다 |
| 기본 정산 간격 | **8시간** — 00:00 / 08:00 / 16:00 UTC | 보유가 정산 시각을 넘는지로 펀딩 부과 여부가 갈린다. 봉 단위 근사 금지 |
| 기본 이자율 | 일 **0.03%**(8시간 정산 기준 간격당 0.01%) — 심볼별 예외 존재 | 심볼마다 다르므로 하드코딩 금지 |
| 프리미엄 인덱스 | `P = [Max(0, Impact Bid − Price Index) − Max(0, Price Index − Impact Ask)] / Price Index` (Impact Bid/Ask = Impact Margin Notional 체결 평균가) | 펀딩은 **호가 깊이 기반**이지 체결가 기반이 아니다. CVD·체결 기반 피처로 펀딩을 설명하려면 이 차이를 전제에 넣는다 |
| 청산 기준가 | **마크가격**(Last Price 아님) | 백테스트가 Last Price로 청산·스톱을 계산하면 실제와 다른 청산이 나온다. 스톱·청산 시뮬레이션은 마크가격으로 |

**근거**: Binance 공식 FAQ [Introduction to Binance Futures Funding Rates](https://www.binance.com/en/support/faq/detail/360033525031) 및 [Liquidation Protocols](https://www.binance.com/en/support/faq/detail/360033525271) — 2026-09-15 실확인. ⚠️ **거래소·심볼마다 다르고 공지로 바뀐다**(2025-09-18 공식 공지로 공식 자체가 개정됨). 다른 거래소(Bybit·OKX 등) 명세는 **미확인** — 배선 전 각 거래소 문서 직접 확인.

> 기존 ⭐2 "funding-arb 95% 청산 함정"(`미검증` — 원 수치는 펀딩비가 아니라 CEX 롱숏 **계정 비율**) → **이번 근거**: 펀딩 자체의 정의·한계는 위 표로 확정. 95% 수치는 여전히 `미검증`이며 별개 주장이다.
