---
type: idea
status: active
maturity: B
title: 시장 데이터 엣지 3종 — from-likes 승격 (2026-07-02)
summary: "좋아요 69건 중 A급 판정분. 공통점: 의견이 아니라 데이터/구조 — 무료·합법·검증 가능."
tags: [invest/stocks]
updated: 2026-08-17
---

# 시장 데이터 엣지 3종 — from-likes 승격 (2026-07-02)

> 좋아요 69건 중 A급 판정분. 공통점: **의견이 아니라 데이터/구조** — 무료·합법·검증 가능.

## ① 산업부 '수출입 동향' 보도자료 (국내, 매월 1일)
- **무엇**: 산업통상자원부 월간 수출입 통계 — 품목별(반도체·자동차·이차전지 등) 수출액 선행 발표.
- **왜 엣지**: 수출주 실적의 공식 선행 지표인데 개인 투자자 활용률이 낮음. 무료·공식·매월.
- **✅ 데이터 공급은 구현됨 (2026-08-16 갱신)**: STOCKBOT V3에 **관세청 순별(10일 단위) 수출입 실적 provider**가 실장돼 있다 — `trade/observe/providers/customs_trade.py`(관세청 OpenAPI 4종 = 수출/수입 × 품목/국가 조립, 반도체 수출 YoY·품목/국가 축·설비투자 프록시). **2026-08-03 첫 라이브 콜에서 `CUSTOMS_API_KEY` 실검증 완료**(4종 전부 `resultCode=00`·봉투/필드/누적구간 의미까지 실측 확정). 산업부 월간 보도자료보다 **월 3회(순별)로 더 빠른** 축을 쓴다.
- **남은 것 = 알파 검증뿐**: 상관·선행성 백테스트는 **미실시**. 최근 24개월 순별 수출 ↔ 관련 섹터 지수 상관 검증 → 유의하면 stocks PIPELINE Inputs 등재.
- 출처: @MONDS_JH (from-likes 07-02)

## ② TradingAgents — 멀티에이전트 분석 구조 벤치마크 (좋아요 반복 교차)
- **무엇**: 분석가 병렬(기본면·정서·뉴스·기술) → bull/bear 상호 논쟁 → 트레이더 결정 → 리스크 게이트.
- **왜 참고**: CRYPTO_PROJECT/STOCKBOT의 `결정 → 리스크/안전 게이트 → 실행` 단일 경로와 동형 — 분석층 구조(논쟁 단계) 벤치마크 가치.
- **경계**: 구조 참고·페이퍼 전용. 실거래 연결은 red line(엔진 가드). AutoHedge·FinceptTerminal·Vibe-Trading 동형 리스트클은 **2026-07-26 likes**에서 재등장 — star 수·"월가 대체" 수사는 신뢰하지 말고 구조만.
- **업그레이드(2026-07-26)**: 무료 마켓데이터 라이브러리 로스터·TensorTrade(RL 연구) 참고를 stocks ⭐에 접붙임. 수익 PDF/차트 스팸은 기각.
- 출처: @SgLittlesmart·@robiartec·@XAMTO_AI (from-likes 07-02) · @quantscience_·@BTCqzy1·@0x404page (07-26)

## ③ CBOE 딜러 감마 레벨 (마켓메이커 강제 매매 구간)
- **무엇**: 옵션 딜러 포지셔닝(GEX)에서 도출되는 기계적 매수/매도 레벨 — 공개 데이터.
- **왜 엣지**: crypto 청산 히트맵과 동일 원리(강제 주문흐름)의 주식판. 이미 흡수한 청산클러스터 방법론(LEDGER §1-b)과 교차 검증 가능.
- **다음 단계**: 무료 GEX 데이터 소스 확인 → SPY 기준 레벨 반응 백테스트.
- 출처: @L1vsun (from-likes 07-02)

## B급 병기 (검증 후)
- Anthropic 공식 월가 워크플로 스킬(DCF·LBO·리서치) — @kingwilliam_
- Qullamaggie/Hogtrades 1200 스윙 셋업 + 수년치 차트 — @TheShortBear (패턴 학습 데이터)
