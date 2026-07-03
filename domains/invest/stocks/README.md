---
type: domain
status: active
updated: 2026-07-03
tags: [aibrain, domain, stocks]
parent: invest
---
# stocks — 주식·트레이딩 (백과사전 표지)

> 주식·트레이딩 지식 — AI 투자시스템·퀀트/알고·전략·인디케이터·데이터. 부모 공통 = [../COMMON.md](../COMMON.md). 점수화→등급화 실행법 = [../../../main/skills/analyze/PIPELINE.md](../../../main/skills/analyze/PIPELINE.md).

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 수출입 동향 = 주가 선행 데이터 (국내)
- **정의**: 산업통상자원부가 매달 무료 공개하는 '수출입 동향' 보도자료.
- **핵심**: 국내 주가와 높은 싱크 · 무료·공개 · 컨센 선행 신호로 활용.
- **근거**: @MONDS_JH (B)
- **적용**: `미적용` (stocks PIPELINE Inputs 후보)

### daily_stock_analysis — 셀프호스팅 AI 주식 분석가
- **정의**: 미·홍콩·미장을 매일 멀티에이전트로 분석하는 오픈소스.
- **핵심**: 일일 대시보드 자동 생성 · 자선주 추적 · 로컬 실행.
- **근거**: github.com/ZhuLinsen/daily_stock_analysis (A)
- **적용**: material/daily_stock_analysis.md 카드

### TradingAgents / AutoHedge — 멀티에이전트 트레이딩 팀
- **정의**: 여러 AI가 분석·토론·실행·리스크를 분담하는 오픈소스 프레임워크.
- **핵심**: 4병렬 분석가(기본·감정·뉴스·기술) · ⚠️ 실거래 연결은 APPROVAL 경계(엔진 가드), 참고만.
- **근거**: @SgLittlesmart(TradingAgents) · github AutoHedge (A, 실거래 금지)
- **적용**: `미적용` (검증 대상)

### 백테스트 과최적화 함정 (base-rate)
- **정의**: 리테일 89% 손실 · "12 규칙 중 10개는 가짜"라는 반복 경고.
- **핵심**: 백테스트를 예쁘게 만드는 규칙 ≠ 수익 · 생존편향 가정 · 수익주장은 검증 전 C급.
- **근거**: @antpalkin (B)
- **적용**: analyze PIPELINE 등급 판정 원칙

## 3축
- `material/` — 원천 착지 + 큐레이션 로그: [from-likes.md](material/from-likes.md)(A/B/C 등급) · 벤더 카드([Finance](material/Finance.md)·[UZI-Skill](material/UZI-Skill.md)·[daily_stock_analysis](material/daily_stock_analysis.md)) · [5min-btc-polymarket](material/5min-btc-polymarket/)(소형 봇, live).
- `ideas/` — 미적용 아이디어: [PIPELINE.md](ideas/PIPELINE.md)(점수화→등급화) · [market-data-edges.md](ideas/market-data-edges.md).
- `projects/` — 적용사례(case): 아직 없음(적용 시 생성).
- `README.md`(이 파일) — 핵심 표지.

## 분류기 키
classifier_key=`stocks` → 이 폴더 material. (원천 분류 파이프 `sources/`는 2026-07-03 제거 — 재구축 대기.)
