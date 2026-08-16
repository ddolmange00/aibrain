---
type: domain
status: active
updated: 2026-08-16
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

### 퀀트 인프라 오픈소스 4종 — vnpy · Qlib · OpenBB · ArcticDB (도구 지도, 미설치)
- **정의**: 리서치→백테스트→실행까지 커버하는 검증 가능한 오픈소스 퀀트 인프라 로스터.
- **핵심**:
  - **vnpy** — 중국 퀀트 표준 프레임워크: 백테스트→모의→실거래(CTP·XTP·IB), CTA/스프레드/옵션/집행 모듈 분리, 4.0에 AI 모듈. star 수치는 트윗 주장 미검증.
  - **Qlib** (Microsoft Research Asia) — 데이터 정제→팩터 마이닝→모델(LightGBM·LSTM·Transformer)→백테스트 전 체인 + **Point-in-Time 아키텍처**(룩어헤드 방지) + RD-Agent 자동 팩터 발굴. 학습 비용 = 커스텀 데이터셋·온라인 배포.
  - **OpenBB** — 주식·옵션·거시·크립토 데이터를 단일 Python/CLI로 통합(`pip install openbb`), 소스별 크롤러 불요. 로컬 API 서비스로 워크플로 결합.
  - **ArcticDB** (Man Group) — 서버리스 고성능 DataFrame DB, 시계열 수십억 행·Pandas 직결·S3/LMDB·버전 Time Travel. 퀀트 데이터 저장층 후보.
- **근거**: @XAMTO_AI(vnpy·Qlib·OpenBB)·@_zheergen(ArcticDB) — 2026-08-16 X likes. star 수치 전부 미검증.
- **적용**: `미적용` — STOCKBOT 데이터/백테스트 인프라 후보. 설치 전 Vetting Gate.

### 포트폴리오 리스크 배분 — 이질 전략·family 예산 (미검증 방법론)
- **정의**: 멀티전략 계좌에서 균등가중 대신 리스크 기여도를 배분하는 실무 방법론 2건.
- **핵심**:
  - 배분 전 각 시스템을 **비교 가능한 드로다운 수준으로 정규화** 후 배분. 축 6개 = Edge family·Correlation·Shared loss drivers·Sample quality·Robustness·Market overlap.
  - 같은 edge가 여러 시장(NAS100·SP500·GER40)에서 작동하면 **하나의 family 리스크 예산**으로 묶고, 같은 자산이라도 무상관 효과면 별도 예산 — 목표는 "진짜 다른 알파 원천 간 리스크 균형".
  - 이질 로직 20개 결합론(@SystematicPeter): Intraday breakout·장기추세·상대모멘텀·평균회귀·계절성 등 **로직이 다른** 전략을 연변동성 사이징+상관 고려로 천천히 추가 — 개별 Sharpe 낮아도 결합이 유용("Sharpe 2.8" 수치는 자기보고 미검증).
- **근거**: @TheWolf534·@SystematicPeter (2026-08-16 X likes)
- **적용**: `미적용` — STOCKBOT 멀티전략 확장 시 배분 설계 입력.

### 모멘텀·돌파 셋업 클러스터 (VCP 계열 — 전부 작성자 경험칙·백테스트 근거 없음)
- **정의**: Minervini/Qullamaggie 계열 스윙 돌파 셋업의 판정 조건 모음(2026-08-16 배치 병합).
- **핵심**:
  - **VCP 골격**(@deepakdgy): 조정폭 순차 축소(예 20%→12%→7%→4%, 3~5회 수축) + 조건 6 = 선행 강세추세·다중 수축·거래량 고갈·피벗 타이트·돌파 시 거래량 확대·시장/섹터 정렬. 사이징은 손절 확정 후 리스크로 산출 · 전제 = 50% 실패(-1R)를 2~4R 성공이 상쇄.
  - **돌파 셋업 7특징**(@pheonix_trader): tight structure·선행 +50~100%·MA10/20 지지·거래량 수축+매집 스파이크·상대강도·촉매·clean pivot.
  - **급등주 5징후**(@AnkurPatel59): young trend·10/20 EMA 무훼손 지지·상승 대량/눌림 고갈 거래량·돌파 후 1~2차 눌림 진입·3~5일 follow-through.
  - **Qullamaggie 1개월 스캔**(@gbstocks): 1개월 상승률 상위 2% + ADR≥5% + 달러 거래량 정렬 — 스크리너 재현 가능.
  - **진입 행태**(@ChartMantra_): 돌파 추격 대신 Base→Pullback→Confirmation→Entry→Expansion · 물타기 금지, 구조 확인 후 불타기(Base→Breakout→추세 지속→MA 풀백→Add-on).
  - **돌파+리테스트**(@AndasonF85945): 진입은 돌파 순간이 아니라 지지 전환 리테스트에서(FVG·order block·추세선 컨플루언스 확인, 1:2~1:3 RR).
- **근거**: 2026-08-16 X likes 6계정 병합. **전부 미검증 경험칙** — 등급화·백테스트 전 PIPELINE 입력 후보일 뿐.
- **적용**: `미적용` — [ideas/PIPELINE.md](ideas/PIPELINE.md) 점수화 대상 · 기존 "스윙 셋업 차트 아카이브" 항목과 상보.

### SMC/ICT 계열 진입 절차 (미검증 경험칙)
- **정의**: 유동성·구조 기반(Smart Money Concepts) 진입 절차의 완결 서술 모음.
- **핵심**:
  - **4H 절차**(@iAbods2): 4H로 컨텍스트·유동성 저점 식별 → Liquidity Sweep(저점 하향 청소) → 구조 상향 돌파 → FVG 형성 → FVG 리테스트에서 진입, 손절은 구역/저점 아래. 원칙 = "4H는 컨텍스트, FVG는 진입 구역".
  - **확인(teyit) 3요소**(@shillcoin58): 구조(Yapı)·구역(Bölge)·확인(Teyit) 전부 있어야 진입 — Order Block=재테스트+구조 확인, Trend Shift=MSS+FVG+후속 구조, Double Bottom=넥라인 돌파+리테스트, 추세선=3번째 접촉.
  - **MTF 역할 분리**(@ChartMantra_): HTF=방향(예: 75분 21 EMA 대량 이탈), LTF=진입·리스크(예: 5분 저항 재테스트+RSI 60 거절). LTF로 추세 판단 금지.
  - **공급/수요 4베이스**(@MarketPulze): Drop-Base-Drop/Rally-Base-Rally(지속) · Rally-Base-Drop/Drop-Base-Rally(반전) — 존 성격은 베이스 **직전** 방향이 결정.
  - **피보나치 작도**(@JasonL_Capital): 상승추세 = 스윙 저점→고점, 앵커는 wick 아닌 명백한 극단값. 레벨 23.6/38.2/50/61.8/78.6%.
- **근거**: 2026-08-16 X likes 5계정 병합 · **전부 미검증** — crypto chart_analysis와 교차 참조.
- **적용**: `미적용` — STOCKBOT/CRYPTO 진입 로직 벤치용 어휘·절차 사전.

### 파라미터 치트시트 (출발점 수치 — 근거 미제시)
- **정의**: 작성자 선호 파라미터 모음 — 백테스트 출발점으로만.
- **핵심**: MA 세트(@Agah_Hoca): 주봉 20-50-144 · 일봉 9-21-50(골든크로스 50×200) · 4H 13-21-34 · 1H 5-9-13(신호 과다 주의) · ATR Supertrend(@Zabaroptik): 보수 20/2.5, 공격 20/1 또는 14/1.5 · VIX 구간(@GEXEdgeIO): >40 매수 시작·30-40 축적·20-30 보유·<20 축소.
- **근거**: 2026-08-16 X likes — 전부 개인 선호값, 검증 0.
- **적용**: `미적용` — 파라미터 탐색 그리드 시드로만.

### 엔트로피 압축 확률표 (검증 가능한 퀀트 아이디어)
- **정의**: 가격 압축을 엔트로피로 정량화해 확장 확률표로 매매한다는 기법(@L1vsun).
- **핵심**: 최근 40캔들 엔트로피 측정 → 저엔트로피 압축 플래그 → 3년 실데이터 전이표 구축 → (주장) 저엔트로피의 68%가 5캔들 내 2 ATR 초과 확장 → Kelly 사이징. "$2.4m·68%" 수치는 자기보고 미검증이나 **절차 자체는 자체 백테스트로 재현 가능**.
- **근거**: @L1vsun (2026-08-16 X likes)
- **적용**: `미적용` — [ideas/market-data-edges.md](ideas/market-data-edges.md) 승격 백테스트 후보.

## ideas (미적용)
- [PIPELINE.md](ideas/PIPELINE.md)(점수화→등급화 + 등급별 접근 §4) · [market-data-edges.md](ideas/market-data-edges.md)

> **2026-07-26 X likes 졸업**: 차트 인디케이터 튜토리얼·미검증 수익 쓰레드는 백과 미등재(inbox 폐기 섹션). 도구·방법·구조만 ⬆️.
> **2026-08-16 X likes 졸업**: 81건 전수 검수 — 승격분은 위 병합 항목으로, 광고·리드마그넷·일회성 시황·잘린 스레드는 rejected/hold(inbox status 필드 기록). 기법 수치는 전부 "미검증 주장"으로만 등재.
