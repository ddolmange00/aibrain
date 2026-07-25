---
type: domain
status: active
updated: 2026-07-26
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
- **핵심**: 일일 대시보드 자동 생성 · 자선주 추적 · 로컬 실행 · 동형 구조 후보로 FinceptTerminal(멀티에이전트+다데이터소스 터미널)·Vibe-Trading(자연어→멀티에이전트 파이프)이 2026-07 좋아요 배치에서 재등장 — **설치 전 repo 실사·실거래 배선 금지**.
- **근거**: github.com/ZhuLinsen/daily_stock_analysis · @XAMTO_AI·@BTCqzy1·@quantscience_(2026-07-26 X likes)
- **적용**: `미적용` (오픈소스 참고 · STOCKBOT 분석층 벤치)

### TradingAgents / AutoHedge / 동형 멀티에이전트 스택
- **정의**: 여러 AI가 분석·토론·(옵션)실행·리스크를 분담하는 오픈소스 프레임워크 군.
- **핵심**:
  - **TradingAgents**: 4병렬 분석가(기본·감정·뉴스·기술) → bull/bear 논쟁 → 트레이더 → 리스크. CRYPTO/STOCKBOT 단일경로의 **분석층 벤치마크**.
  - **AutoHedge**: 멀티에이전트 헤지 구조 참고 가능 · ⚠️ **실거래·지갑키 연결 = red line**(LEDGER C · 설치 참고만).
  - **2026-07-26 재등장 동형**: FinceptTerminal(오픈 터미널·DCF/VaR·에이전트 다수 주장 — star/기능은 설치 전 실측) · Vibe-Trading(HKU 계열 자연어 투연 주장) · virattt/ai-hedge-fund 류 리스트클. **구조 패턴만 차용**, 수익·"월가 대체" 수사는 폐기.
  - 공통 불변식: 페이퍼/구조 참고 · 실행 게이트·kill_switch는 우리 엔진이 SSOT.
- **근거**: @SgLittlesmart·@robiartec·@XAMTO_AI·@0x404page·@gemchange_ltd (2026-07-02~07-26 좋아요 교차) · LEDGER AutoHedge 행
- **적용**: `미적용` (구조 벤치 · 실거래 금지) · [ideas/market-data-edges.md](ideas/market-data-edges.md) ②와 동기

### 무료 마켓데이터·퀀트 스크립트 로스터 (도구 지도, 미설치)
- **정의**: 개인이 합법·무료로 시세/팩터/옵션 데이터를 끌어올 때 쓰는 오픈 파이썬 도구 지도.
- **핵심**: @quantscience_ "12 free market data libraries" · @tom_doerr 150+ quant finance scripts · pyquantnews 옵션 프라이싱 라이브러리 · J.P. Morgan 공개 퀀트 트레이닝 자료(교육용). **수익 보장 아님** · 데이터 라이선스·딜레이·생존편향을 게이트로 둔 뒤 PIPELINE Inputs 후보만 승격.
- **근거**: @quantscience_·@tom_doerr·@pyquantnews (2026-07-26 X likes)
- **적용**: `미적용` — 필요 시 프로젝트 SSOT에 화이트리스트 등재 후 사용

### TensorTrade 등 RL/알고 프레임워크 (참고)
- **정의**: TensorTrade — 강화학습 기반 트레이딩 실험용 오픈소스 파이썬 프레임워크(및 동형 "새 quant framework" 리스트클).
- **핵심**: 연구·시뮬 레이어 후보 · ⚠️ RL 매매 = 과적합·레짐 붕괴 base-rate 극심 → strategy-reviewer OOS·홀드아웃 예산 없이 라이브 금지 · 우리 backtester와 병행 시 엔진 룩어헤드 감사 필수.
- **근거**: @quantscience_(TensorTrade 소개, 2026-07-26)
- **적용**: `미적용` (연구 참고)

### AI 투연 스킬 설계 패턴 (UZI-Skill 류)
- **정의**: 종목 코드를 LLM에 "맹투"하지 않고, **다차원 분석 프레임(대가 프레임·재무·리스크 체크리스트)을 스킬로 고정**해 에이전트에 주입하는 설계.
- **핵심**: 프레임 카탈로그 + 근거 필드 강제 + 미확인 수치 금지 — aibrain ITEM 양식·quant-analyst 규율과 동형 · 트윗의 "66 대가" 수치는 미검증 → **설계 패턴만** 흡수 · 외부 스킬 바이너리/원격 설치 금지(Vetting Gate).
- **근거**: @XAMTO_AI·@AYi_AInotes (2026-07-26 X likes) · 기존 LEDGER UZI 중복 확인 행
- **적용**: 후보 — invest agents 프롬프트/스킬에 "프레임 강제" 체크리스트로 자급 이식(외부 설치 0)

### 스윙 셋업 차트 아카이브 (Qullamaggie 계열)
- **정의**: Qullamaggie 해설 자료 + Hogtrades 셋업 1200장 + 수년치 차트 모음(공개 구글드라이브) — 셋업 눈 훈련용 아카이브.
- **핵심**: 패턴 반복 노출로 셋업 인식 훈련 · 'How to Make Money in Stocks'(오닐) 고전 차트 다수 포함 · 2026-07-26 좋아요 대량 차트 교육(MACD·FVG·더블탑 등)은 **신규 항목 안 만들고** 이 아카이브·crypto chart_analysis에 흡수(패턴 스팸 sprawl 금지).
- **근거**: @TheShortBear(2024-04 좋아요, 2026-07-07 pending 소진서 흡수) — drive.google.com/drive/mobile/folders/1BEOHVJvxHFLvHYoxEeR1v5WJNP5LAWaW · drive.google.com/file/d/1cymfgHXs4pozcfrdOcKxy34Q-Ood2C7g · drive.google.com/drive/folders/1bDTVvBi1Ur83xkFPfw3T2W5x9y9yUAy8
- **적용**: `미적용` (등급별 체크리스트 작업 시 참고 후보)

### 백테스트 과최적화 함정 (base-rate) + 편향 없는 시그널
- **정의**: 리테일 대다수 손실 · "규칙 대부분 가짜" · 헤지펀드식 bias-free signal 설계 경고가 반복되는 base-rate 묶음.
- **핵심**: 백테스트 예쁜 규칙 ≠ 수익 · 생존편향 가정 · 수익주장은 검증 전 버림 · Markowitz efficient frontier 오해(리스크-수익 곡선 자체 ≠ 알파) · "bias-free signal" PDF·LSTM 퀀트 프레임 공개물 = **교육 참고**, Citadel 내부 동급 주장 수사는 폐기 · autocorrelation 사전 검사(@L1vsun)는 시그널 위생 체크리스트 후보.
- **근거**: @antpalkin · @quantscience_(efficient frontier·bias-free PDF·ML forecasting PDF, 2026-07-26) · @L1vsun
- **적용**: analyze PIPELINE 등급 판정 원칙 · strategy-reviewer 입력

## ideas (미적용)
- [PIPELINE.md](ideas/PIPELINE.md)(점수화→등급화 + 등급별 접근 §4) · [market-data-edges.md](ideas/market-data-edges.md)

> **2026-07-26 X likes 졸업**: 차트 인디케이터 튜토리얼·미검증 수익 쓰레드는 백과 미등재(inbox 폐기 섹션). 도구·방법·구조만 ⬆️.
