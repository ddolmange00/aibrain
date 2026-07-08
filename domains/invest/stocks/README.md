---
type: domain
status: active
updated: 2026-07-07
tags: [aibrain, domain, stocks]
parent: invest
---
# stocks — 주식·트레이딩 (백과사전 표지)

> 주식·트레이딩 지식 — AI 투자시스템·퀀트/알고·전략·인디케이터·데이터. 부모 공통 = [../COMMON.md](../COMMON.md). 점수화→등급화 실행법 = [../../../main/skills/analyze/SKILL.md](../../../main/skills/analyze/SKILL.md).

> 🤖 **STOCKBOT V3 실전 구현 지도 = [auto-trading/](auto-trading/00_INDEX.md)** — 실가동 자동매매 시스템이 "어떻게 매매하는가"의 코드-근거 문서(시장분석·스캔·지지/저항 산출·시나리오·1/2차 진입가·사이징·등급·조기손절·불타기·안전 거버너·전략 카탈로그). 백과사전 항목(아래)이 "무엇을 아는가"라면, 이건 "우리 봇이 실제로 무엇을 하는가".

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 수출입 동향 = 주가 선행 데이터 (국내)
- **정의**: 산업통상자원부가 매달 무료 공개하는 '수출입 동향' 보도자료.
- **핵심**: 국내 주가와 높은 싱크 · 무료·공개 · 컨센 선행 신호로 활용.
- **근거**: @MONDS_JH
- **적용**: `미적용` (stocks PIPELINE Inputs 후보)

### daily_stock_analysis — 셀프호스팅 AI 주식 분석가
- **정의**: 미·홍콩·미장을 매일 멀티에이전트로 분석하는 오픈소스.
- **핵심**: 일일 대시보드 자동 생성 · 자선주 추적 · 로컬 실행.
- **근거**: github.com/ZhuLinsen/daily_stock_analysis
- **적용**: `미적용` (오픈소스 참고)

### TradingAgents / AutoHedge — 멀티에이전트 트레이딩 팀
- **정의**: 여러 AI가 분석·토론·실행·리스크를 분담하는 오픈소스 프레임워크.
- **핵심**: 4병렬 분석가(기본·감정·뉴스·기술) · ⚠️ 실거래 연결은 APPROVAL 경계(엔진 가드), 참고만.
- **근거**: @SgLittlesmart(TradingAgents) · github AutoHedge (실거래 금지)
- **적용**: `미적용` (검증 대상)

### 스윙 셋업 차트 아카이브 (Qullamaggie 계열)
- **정의**: Qullamaggie 해설 자료 + Hogtrades 셋업 1200장 + 수년치 차트 모음(공개 구글드라이브) — 셋업 눈 훈련용 아카이브.
- **핵심**: 패턴 반복 노출로 셋업 인식 훈련 · 'How to Make Money in Stocks'(오닐) 고전 차트 다수 포함.
- **근거**: @TheShortBear(2024-04 좋아요, 2026-07-07 pending 소진서 흡수) — drive.google.com/drive/mobile/folders/1BEOHVJvxHFLvHYoxEeR1v5WJNP5LAWaW · drive.google.com/file/d/1cymfgHXs4pozcfrdOcKxy34Q-Ood2C7g · drive.google.com/drive/folders/1bDTVvBi1Ur83xkFPfw3T2W5x9y9yUAy8
- **적용**: `미적용` (등급별 체크리스트 작업 시 참고 후보)

### 백테스트 과최적화 함정 (base-rate)
- **정의**: 리테일 89% 손실 · "12 규칙 중 10개는 가짜"라는 반복 경고.
- **핵심**: 백테스트를 예쁘게 만드는 규칙 ≠ 수익 · 생존편향 가정 · 수익주장은 검증 전 버린다(생존편향).
- **근거**: @antpalkin
- **적용**: analyze PIPELINE 등급 판정 원칙

## ideas (미적용)
- [PIPELINE.md](ideas/PIPELINE.md)(점수화→등급화 + 등급별 접근 §4) · [market-data-edges.md](ideas/market-data-edges.md)
