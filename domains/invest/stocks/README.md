---
type: domain
status: active
updated: 2026-09-13
tags: [aibrain, domain, stocks]
parent: invest
---
# stocks — 주식·트레이딩 (백과사전 표지)

> 주식·트레이딩 지식 — AI 투자시스템·퀀트/알고·전략·인디케이터·데이터. 부모 공통 = [../COMMON.md](../COMMON.md). 점수화→등급화 실행법 = [../../../main/skills/analyze/SKILL.md](../../../main/skills/analyze/SKILL.md).

> 🤖 **STOCKBOT V3 실전 구현 지도 = [auto-trading/](auto-trading/00_INDEX.md)** — 실가동 자동매매 시스템이 "어떻게 매매하는가"의 코드-근거 문서(시장분석·스캔·지지/저항 산출·시나리오·1/2차 진입가·사이징·등급·조기손절·불타기·안전 거버너·전략 카탈로그). 백과사전 항목(아래)이 "무엇을 아는가"라면, 이건 "우리 봇이 실제로 무엇을 하는가".
> 🗺️ **두 봇 공통 11층 화면 = [../atlas/index.html](../atlas/index.html)** — 명령·검수 전에 층을 고정하는 닫힌 목차. 장문 설명서는 이 폴더가 SSOT.

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 수출입 동향 = 주가 선행 데이터 (국내)
- **정의**: 산업통상자원부가 매달 무료 공개하는 '수출입 동향' 보도자료.
- **핵심**: 국내 주가와 높은 싱크 · 무료·공개 · 컨센 선행 신호로 활용.
- **근거**: @MONDS_JH
- **적용**: **데이터 공급 구현(STOCKBOT)** · 알파 검증 대기 — `trade/observe/providers/customs_trade.py`(관세청 순별 수출입, 2026-08-03 라이브 검증). 상관/선행성 백테스트 미실시라 PIPELINE Inputs 등재는 그 뒤. 2026-08-16 갱신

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
  - **2026-09-13 업그레이드 — "백테스트는 유죄 추정"의 4단 절차**(@0xkvro·@0xTatara 계열 3건 교차, 논문 서지는 트윗에 부재 `미확인` — 절차 자체는 다중검정 문헌[Bailey·López de Prado deflated Sharpe 계열]과 정합): ①**시장 공통 요인 제거 후 잔차만 본다**(30종목 포트폴리오도 하나의 상관 베팅일 수 있다) ②**아웃오브샘플 + 실비용 + 다중검정 보정 + 레짐 스트레스**를 전부 통과해야 후보 ③"무작위 전략 1만 개를 돌리면 순수 노이즈도 인상적 Sharpe가 나온다" — **시도 횟수가 많을수록 우연한 승자가 나온다**, 그러므로 탐색 횟수를 기록하고 보정 ④**생존 가능한 사이즈**(작게). 요약 = "가장 높은 Sharpe가 아니라 **모든 반증 시도에서 살아남는 것**을 고른다".
  - **평가 설계 벤치 = Jane Street Kaggle "Real-Time Market Data Forecasting"**(@Rossst_03 — 대회 실존, 세부 수치는 트윗 서술): 79 익명 피처·9 responder·**미래 6개월 실제 시장 데이터로 사후 채점**(제출 동결 후 존재하지 않던 데이터) · 가중 R² **0 기준선**(아무것도 예측 안 하면 0, 나쁜 모델은 음수) · **미지 종목 ID가 테스트에 등장** · 노트북 실행 시간 상한. 가져갈 것은 답이 아니라 **평가 설계** — 우리 strategy-reviewer 홀드아웃에 "제출 동결 후 전방 채점 + 미지 종목 + 0 기준선" 3요소를 넣는 근거.
- **근거**: @antpalkin · @quantscience_(efficient frontier·bias-free PDF·ML forecasting PDF, 2026-07-26) · @L1vsun · @0xkvro·@0xTatara·@Rossst_03(2026-09-13 배치)
- **적용**: analyze PIPELINE 등급 판정 원칙 · strategy-reviewer 입력

### 퀀트 인프라 오픈소스 4종 — vnpy · Qlib · OpenBB · ArcticDB (도구 지도, 미설치)
- **정의**: 리서치→백테스트→실행까지 커버하는 검증 가능한 오픈소스 퀀트 인프라 로스터.
- **핵심**:
  - **vnpy** — 중국 퀀트 표준 프레임워크: 백테스트→모의→실거래(CTP·XTP·IB), CTA/스프레드/옵션/집행 모듈 분리, 4.0에 AI 모듈. star 수치는 트윗 주장 미검증.
  - **Qlib** (Microsoft Research Asia) — 데이터 정제→팩터 마이닝→모델(LightGBM·LSTM·Transformer)→백테스트 전 체인 + **Point-in-Time 아키텍처**(룩어헤드 방지) + RD-Agent 자동 팩터 발굴. 학습 비용 = 커스텀 데이터셋·온라인 배포.
  - **OpenBB** — 주식·옵션·거시·크립토 데이터를 단일 Python/CLI로 통합(`pip install openbb`), 소스별 크롤러 불요. 로컬 API 서비스로 워크플로 결합.
  - **ArcticDB** (Man Group) — 서버리스 고성능 DataFrame DB, 시계열 수십억 행·Pandas 직결·S3/LMDB·버전 Time Travel. 퀀트 데이터 저장층 후보.
  - **2차 패스 추가(gh api 검증)**: `charliedream1/ai_quant_trade`(Apache-2.0 — 학습→모의→실전 일괄 중국 플랫폼, ⚠️ README에 유료 커뮤니티 유입 장치 내장) · `coding-kitties/investing-algorithm-framework`(Apache-2.0 — 30+ 지표·다윈도우 로버스트니스·원클릭 HTML 리포트, 클래스 기반 전략 DSL) · **finvizfinance**(`lit26/finvizfinance`, MIT — FinViz 스크리너·인사이더·뉴스 무료 Python 인터페이스).
  - **2026-09-13 배치 추가(전부 gh api 실존·별·라이선스 확인)**: **gs-quant**(`goldmansachs/gs-quant`, Apache-2.0, 12.9k★ — 골드만 공식 퀀트 툴킷: 변동성·상관 등 지표 함수·백테스트 프레임·포트폴리오 리스크/시나리오. "25년치 옵션데스크 인프라" 수사는 폐기, 라이브러리는 실물) · **vectorbt**(`polakowo/vectorbt`, 9.1k★, 라이선스 NOASSERTION — Apache-2.0+상용 제한 이중 라이선스이므로 상용 봇 내장 전 확인 — 전략 그리드를 바 루프가 아니라 **벡터화**해 수천 조합을 초 단위로: 파라미터 탐색 단계 전용, 실행 로직 이식 금지) · **tsfresh**(`blue-yonder/tsfresh`, MIT, 9.4k★ — 시계열에서 700+ 특징 자동 추출 + 통계 필터링; ML 팩터 후보 생성기, 위 과최적화 항목의 다중검정 보정 필수) · **Kronos**(`shiyu-coder/Kronos`, MIT, 38.7k★ — "금융시장 언어" 파운데이션 모델: 캔들 시퀀스 사전학습, 소형 4M 파라미터판, HF 가중치. AAAI 2026 채택·"93% 우수" 수치는 트윗 주장 `미검증` — 제로샷 예측 벤치 대상) · **QuantMind**(`LLMQuant/quant-mind`, MIT, 2.9k★, arXiv 2509.21507·NeurIPS 2025 GenAI-in-Finance 워크숍 채택 주장 — 논문·뉴스·SEC 파일링을 **타입·인용·타임스탬프가 붙은 구조화 지식**으로 수집(PaperFlow·collect_news·batch_run)하고 로컬 의미검색; `git clone` 후 `claude`로 에이전트 환경 기동 설계. "결론을 찾는 검색"이 aibrain sources 파이프와 동형 — 금융 리서치 인테이크 벤치 1순위) · **Vibe-Research**(`simonlin1212/Vibe-Research`, MIT, 2.5k★ — A/미/홍콩 투연 워크벤치: 일일 복기·자선주·다공 토론·보유 분석, Claude/Codex 연결, 매매 제안 없음. 트윗의 "@linsizhen 작" 귀속은 gh 검색상 **불일치** — 실소유자 simonlin1212) · **cinar/indicator**(Go, AGPL-3.0 — 80+ 지표·백테스트; Go 스택일 때만) · **awesome-stock-trading**(`shi-rudo/awesome-stock-trading`, 849★ — 13분류 140+ 리소스·서적 목록: 입문 지도) · **오픈소스 터미널 2종**: Gloomberb(데스크톱+TUI, 플러그인, 명령형 `DES AAPL`·`GP NVDA` — 리포 URL 트윗 부재 `미확인`) · Neuberg(`KoNananachan/Neuberg`, 205★ — 실시간 뉴스+AI 분석+예측시장 터미널, neuberg.ai).
- **근거**: @XAMTO_AI(vnpy·Qlib·OpenBB)·@_zheergen(ArcticDB)·@quantscience_ 계열(2차 패스 리포 확정) — 2026-08-16 X likes. star 수치는 gh api 확인분 외 미검증. · 2026-09-13 배치: @euphoria_707(gs-quant)·@RuujSs(vectorbt·tsfresh)·@alphacartell(Kronos)·@Ryrenz·@L_go_mrk·@tom_doerr(QuantMind)·@eastweb3eth(Vibe-Research)·@GitHub_Daily·@bkdgiffug·@nestedSegwit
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
  - **Minervini 20 체크리스트**(@hb_stocks 각색 — 2차 패스 이미지 판독): 5축 전원 합의 시만 매수 — ①Trend(150·200일선 위·200일선 1~5개월 상승·50일선 위) ②Leadership(52주 저점 +25%↑·고점 25% 이내·RS Rank 70+/이상 90+·RS 라인 6~13주 상승) ③Setup(깨끗한 베이스·돌파 거래량 +50~100%·강한 종가) ④Business(이익 가속 50~100%+·매출 20~50%·기관 증가·촉매) ⑤Quality/Risk(유통주식 3천만주↓·악화 없음·RR≈3:1+). "돌파는 방아쇠일 뿐, 한 칸 체크로 사지 말 것".
  - **2026-09-13 배치 추가(전부 미검증 경험칙)**: **5 Star Zone**(@ChartMantra_ WABAG 사례) = 월봉 RSI>60 · 주봉 RSI>60 · 일봉 RSI가 40 근처로 눌렸다 반등 · 21/50 EMA 우상향 — 이 조건이 유지되는 동안만 눌림·EMA 반등·타이트 조정 진입을 반복, 21 EMA 이탈+50 EMA 아래 종가+일봉 RSI<40이면 "존 이탈"로 중단(바닥을 사는 게 아니라 **강한 종목을 존 안에 있는 동안 반복해 사는** 구조) · **돌파 진입가 사양**(@onlybreakouts) = 전일 종가 ± 4.6×True Range를 롱/숏 진입 레벨로, **필터 대신 청산 엔진**(트레일링 스톱 또는 시간 청산)으로 안정화, 주말 보유 금지 — 아래 "필터 대신 스케일러" 항목과 같은 결론 · **Trinity SuperTrend 설계**(@Zabaroptik TradingView 스크립트 — 판정 로직만): 중심선을 임의 MA(VWMA 등)로, 밴드폭을 고정 ATR 배수 대신 **ADX 연동**, 저ADX 구간·상위 TF 불일치 시 **플립 차단**, 이진 색 대신 ATR 정규화 연속 강도 → Strong Bull~Strong Bear 5상태. "반응형 스톱"을 "구조적 추세 필터"로 바꾸는 발상 · **Bulkowski 캔들 상위 10 통계**(@borsaningenleri 각색 — 원저 *Encyclopedia of Candlestick Charts* 통계, 수치는 각색본 그대로라 `미확인`): 약세 삼선반격 84% 강세반전 · 삼봉까마귀 78% 약세반전 · 저녁별 72% · 버려진 아기 70% 등 — 단독 매매 근거 금지, 거래량·S/R·추세와 병용.
  - **차트패턴 4계열 분류**(@mybookmojo Trading Family Tree — 2차 판독): Breakout(Cup&Handle·Flat Base·VCP·HTF·IPO Base) · Continuation(Flag·Pennant·Rectangle·Triangle) · Reversal(Double Bottom·역H&S·Adam&Eve·Rounding) · Exhaustion(Blow-off·Climactic) — 셋업 어휘 사전으로.
- **근거**: 2026-08-16 X likes 6계정 병합 · 2026-09-13 배치 @ChartMantra_·@onlybreakouts·@Zabaroptik·@borsaningenleri. **전부 미검증 경험칙** — 등급화·백테스트 전 PIPELINE 입력 후보일 뿐.
- **적용**: `미적용` — [ideas/PIPELINE.md](ideas/PIPELINE.md) 점수화 대상 · 기존 "스윙 셋업 차트 아카이브" 항목과 상보.

### SMC/ICT 계열 진입 절차 (미검증 경험칙)
- **정의**: 유동성·구조 기반(Smart Money Concepts) 진입 절차의 완결 서술 모음.
- **핵심**:
  - **4H 절차**(@iAbods2): 4H로 컨텍스트·유동성 저점 식별 → Liquidity Sweep(저점 하향 청소) → 구조 상향 돌파 → FVG 형성 → FVG 리테스트에서 진입, 손절은 구역/저점 아래. 원칙 = "4H는 컨텍스트, FVG는 진입 구역".
  - **확인(teyit) 3요소**(@shillcoin58): 구조(Yapı)·구역(Bölge)·확인(Teyit) 전부 있어야 진입 — Order Block=재테스트+구조 확인, Trend Shift=MSS+FVG+후속 구조, Double Bottom=넥라인 돌파+리테스트, 추세선=3번째 접촉.
  - **MTF 역할 분리**(@ChartMantra_): HTF=방향(예: 75분 21 EMA 대량 이탈), LTF=진입·리스크(예: 5분 저항 재테스트+RSI 60 거절). LTF로 추세 판단 금지.
  - **공급/수요 4베이스**(@MarketPulze): Drop-Base-Drop/Rally-Base-Rally(지속) · Rally-Base-Drop/Drop-Base-Rally(반전) — 존 성격은 베이스 **직전** 방향이 결정.
  - **피보나치 작도**(@JasonL_Capital): 상승추세 = 스윙 저점→고점, 앵커는 wick 아닌 명백한 극단값. 레벨 23.6/38.2/50/61.8/78.6%.
  - **ICT 2022 Entry Model**(@IamMavion — 2차 이미지 판독, 순서 강제): ①SSL/BSL Liquidity Grab(없으면 무진입) ②Break of Structure + displacement ③그 leg 안의 FVG ④관리. Entry=FVG 상단 · SL=Swing Low · TP=가장 가까운 반대편 유동성.
  - **Dealing Range 상세**(@Ed_tradess 스레드 14장 — 2차 전문 판독): range = 유의미한 delivery를 규정하는 high~low(Premium/EQ 50%/Discount — 유일한 수치 임계 50%) · **stop run 극점은 range 극점으로 쓰지 않음**(체크 4문항: delivery 시작점·현재 움직임의 주체·선행 유동성 스윕·실제 규정 고저) · Premium/Discount는 range 상대값(LTF premium=HTF discount 가능 — "어느 range 기준인가" 선행) · 시퀀스 = External Liquidity→Internal Repricing→반대편 External · ERL 습격은 사건일 뿐, 뒤따르는 delivery가 본질 · LTF 5스텝(raid→displacement→LTF range→premium+FVG 리트레이스 대기→확인 후 진입) — HTF=방향, LTF=정밀도. ⚠️ "meaningful delivery" 기계적 정의 부재(저자 자인) — 코드화 시 애매성 잔존.
- **근거**: 2026-08-16 X likes 병합(1차 5계정 + 2차 이미지·스레드 판독) · **전부 미검증 경험칙** — crypto chart_analysis와 교차 참조.
- **적용**: `미적용` — STOCKBOT/CRYPTO 진입 로직 벤치용 어휘·절차 사전.

### 파라미터 치트시트 (출발점 수치 — 근거 미제시)
- **정의**: 작성자 선호 파라미터 모음 — 백테스트 출발점으로만.
- **핵심**: MA 세트(@Agah_Hoca): 주봉 20-50-144 · 일봉 9-21-50(골든크로스 50×200) · 4H 13-21-34 · 1H 5-9-13(신호 과다 주의) · ATR Supertrend(@Zabaroptik): 보수 20/2.5, 공격 20/1 또는 14/1.5 · VIX 구간(@GEXEdgeIO): >40 매수 시작·30-40 축적·20-30 보유·<20 축소.
- **근거**: 2026-08-16 X likes — 전부 개인 선호값, 검증 0.
- **적용**: `미적용` — 파라미터 탐색 그리드 시드로만.

### 1차 문헌 앵커 — 서지 확정 논문·자료 (2026-08-16 2차 패스 — 전부 원문/서지 실확인)
- **정의**: 트윗 티저에서 역추적해 서지를 확정한 1차 문헌 묶음 — 이후 "그 논문 뭐였지"의 재조사 방지.
- **핵심**:
  - **TSMOM**: Moskowitz·Ooi·Pedersen, "Time series momentum", *JFE* 104(2012) 228–250, doi:10.1016/j.jfineco.2011.11.003 — 58개 유동 선물 전부에서 1~12개월 수익 지속·장기 부분 반전, 전 자산군 TSMOM 분산 포트폴리오는 표준 팩터 노출 거의 없이 극단 국면에서 최고 성과. (트윗의 "3500% 백테스트"는 계정 주장 — 논문 결과 아님.)
  - **LLM 소형주 트레이딩**: arXiv:2608.12283(2026-08) — 수익률 점추정이 아니라 **조건부 분포**(μ̂·Σ̂)를 예측해 리스크를 공분산에 직접 주입 · 종목선별 3체제 중 pure 레그 우위 · 최강 보수 조합 Sharpe 2.33(100bps 비용). z-score 필터는 §3.1 종목 선별용 — "헤지펀드 배분 기준" 서술은 트윗 각색.
  - **HFT 평균회귀**: Stanford MS&E 448 수업 리포트(2020, web.stanford.edu/class/msande448) — z-score 평균회귀 파라미터 전형값 = interval 1초·window 300구간·threshold 2σ. ⚠️ 저널 논문 아님(수업 프로젝트) — "Stanford paper" 승격 금지.
  - **변동성 트레이딩**: Bloch, "A Practical Guide to Quantitative Volatility Trading"(2016), SSRN 2715517 — multifractality 반영 무차익 내재변동성 곡면. (트윗의 "just released"는 거짓·링크 404 — SSRN ID로 접근.)
  - **2026-09-13 배치 — 서지 미확정(제목 서술만, 링크 부재)**: ①"Deep Learning Statistical Arbitrage in Polish Equities"(80p — PCA vs 적층 LSTM 잔차 복제, OU 파라미터 추정, 평균회귀 포트폴리오 Sharpe 2.63 주장, @RitOnchain) ②Stanford HFT 평균회귀는 위 수업 리포트와 동일물(@RuujSs 재유통 — 승격 금지 유지) ③"수익률 곡선 인지 모멘텀"(SSRN, 주식·채권·현금 회전, 1.87 Sharpe 주장, @L1vsun) — 셋 다 **서지 확정 전 인용 금지**, 재조사 시 제목으로 검색.
  - **J.P. Morgan "Big Data and AI Strategies"(2017, 280p)** — 위 마켓데이터 로스터의 "JPM 공개 퀀트 트레이닝 자료" 실물 URL 확정: cpb-us-e2.wpmucdn.com/faculty.sites.uci.edu/dist/2/51/files/2018/05/JPM-2017-MachineLearningInvestments.pdf (@KirkDBorne) — 대체데이터 유형 분류 + ML 방법 튜토리얼, 교육용.
  - **Quantpedia 무료 전략**: Only-Free 필터로 82건 접근 가능 · 대표 5+3(Asset Class Trend 11.27%·Momentum Allocation 14.49%·Sector Momentum 13.94%·FX Carry 7.27%·Low Vol 11.3% 등) — indicative performance, 비용·슬리피지 미확인.
- **근거**: 2026-08-16 2차 패스 — 서지·URL·gh api 실확인(반증 4건 포함: just-released 거짓·배분기준 각색·수업 리포트·스크리너 화면).
- **적용**: STOCKBOT 전략 연구 1차 참조 · [ideas/market-data-edges.md](ideas/market-data-edges.md)와 상보.

### 트레이딩 심리 — Mark Douglas 3유형 (참고)
- **정의**: 차이는 전략이 아니라 심리라는 분류 — 수익 시스템 보유자는 많지만 일관 승자만 규율·거리두기의 정신적 틀을 가진다.
- **핵심**: ①Consistent Winners = 확률적 사고·진입 전 리스크 정의/수용·과정 중심 ②Consistent Losers = 이익 빨리 자르고 손실 방치·결과 중심("이 매매는 성공해야만") ③Boom & Bust = 벌지만 못 지킴 — 연승 후 과신→무모 리스크→드로다운 반납 순환.
- **근거**: @Hirengabani23(Mark Douglas 정리, 2026-08-16 2차 이미지 판독 — 원저 직접 인용 아님)
- **적용**: 참고 — 시스템 트레이딩에선 규율을 심리 아닌 코드로 강제(§7-3 안전 불변식)하는 근거 서사.

### 엔트로피 압축 확률표 (검증 가능한 퀀트 아이디어)
- **정의**: 가격 압축을 엔트로피로 정량화해 확장 확률표로 매매한다는 기법(@L1vsun).
- **핵심**: 최근 40캔들 엔트로피 측정 → 저엔트로피 압축 플래그 → 3년 실데이터 전이표 구축 → (주장) 저엔트로피의 68%가 5캔들 내 2 ATR 초과 확장 → Kelly 사이징. "$2.4m·68%" 수치는 자기보고 미검증이나 **절차 자체는 자체 백테스트로 재현 가능**.
- **근거**: @L1vsun (2026-08-16 X likes)
- **적용**: `미적용` — [ideas/market-data-edges.md](ideas/market-data-edges.md) 승격 백테스트 후보.

### 필터 대신 스케일러 — 레짐 필터의 √n 함정 + 변동성 타깃팅 (2026-09-13)
- **정의**: "VIX>20이면 매매 금지·200일선 아래면 금지" 같은 **이진 레짐 필터**를 **연속 포지션 스케일러**로 바꾸는 사이징 설계 원칙(@buildalpha 논증 + 변동성 타깃팅 공식 + Qullamaggie 838건 브레드스 실험).
- **핵심**:
  - **필터의 두 결함**(@buildalpha): ①임계값 과적합 — "20"은 몇 개 숫자를 시도해 곡선이 예쁜 것을 고른 값이고, 19.9에서는 완전 진입·20.1에서는 완전 정지라는 절벽은 어떤 시장도 갖지 않는다 ②**표본 축소 → 통계적 확신 손실** — 신뢰도는 √n(거래 수)에 비례하므로 거래를 80%만 남기면 t-stat 유지에 엣지 +12%, 60%→+29%, 40%→+58%, 20%→+124%가 필요. 40%로 걸러내면 t 2.50이 1.58로 떨어진다 — 대부분의 필터는 이 문턱을 못 넘는다.
  - **스케일러 = 매 바 다시 계산하는 사이즈 곱수**: (Close−SMA)/ATR · ATR252/ATR20 · Volume/평균 · AAII bull/bear · COT 상업/비보고 등 **계산 가능한 무엇이든**(비가격 대체데이터 포함). 필터는 "끄기" 한 방향만 있지만 스케일러는 **양방향**(유리하면 더 걸고 불리하면 덜 걸기) · 절벽 없음 · **거래를 하나도 버리지 않아 표본 유지**. "필터는 어떤 거래를 허용할지, 스케일러는 각 거래를 얼마나 믿을지 — 두 번째 질문이 보통 더 낫다".
  - **변동성 타깃팅 공식**(@RitOnchain 소개, 원저 미표기): `R_t = R_0 × (σ_t / σ̄)^γ` — 실현 변동성이 평균 대비 높을수록 노출을 줄이는 지수 스케일러(γ<0이면 역비례). 위 스케일러의 대표 사례이자 COMMON §2 "변동성 기준 사이즈 정규화"의 수식화.
  - **브레드스 필터 실험**(@Muninn, Qullamaggie 838 돌파): 온갖 브레드스 지표를 다 돌려도 결론은 **"단순하게" — 굳이 시장 필터를 쓰려면 10일 SMA > 20일 SMA 하나로 충분**. 복잡한 레짐 지표가 단순 이평 관계를 못 이겼다는 실험적 관찰(원 데이터 미공개).
  - **우리 실사고와 동형**: PRINCIPLES §3-O④ — 레거시의 **소프트 사이징 다이얼(4-state 연속)을 이진 차단 게이트로 이식해 봇이 정지**한 사고. 이 항목이 그 사고의 이론적 근거다: **게이트는 안전 불변식(kill switch·리스크 캡)에만, 품질·방향 판단은 스케일러로**(§7-3 via-negativa 예외 규정과 정합).
- **근거**: @buildalpha(2026-08-11, 논증 전문) · @RitOnchain(2026-08-04, 공식만) · @Muninn(2026-07-29, 실험 요약) — 실측 표본은 미공개, 논증은 통계 원리(√n)로 자체 검증 가능.
- **적용**: `미적용` — STOCKBOT/CRYPTO 진입 필터 인벤토리 → "이 필터가 버리는 거래 비율과 필요 엣지 증가분" 표로 환산 후 스케일러 전환 판정(실행 계획 §F).

### 자동 전략 탐색 루프 + 직무 분리 백테스트 워크플로 (2026-09-13)
- **정의**: LLM으로 전략 후보를 만들고 검증·기각을 자동화하되, **작성자와 검수자를 분리**하는 두 가지 실무 절차.
- **핵심**:
  - **AutoTune 패턴**(@buildalpha 제품 서술 — 도구가 아니라 루프 구조만): 심볼·기간·시그널 유니버스 지정 → LLM이 전략 아이디어 생성 → 성과 정체(plateau) 감지 시 설정 변경·규칙 신설·재시작 → 수익 후보만 자동 검증(스트레스 테스트) → 실패는 자동 기각 → 코드 내보내기 → **로컬 메모리 갱신으로 다음 탐색이 처음부터 시작하지 않음**. ⚠️ 이 루프는 정확히 위 과최적화 항목 ③"시도 횟수↑ = 우연한 승자↑"를 대량 생산하므로 **탐색 횟수 로그 + 다중검정 보정 + 전방 홀드아웃이 없으면 돌리지 않는다**.
  - **Claude↔Codex 직무 분리**(@SystematicPeter — 논문/블로그를 백테스트로 옮기는 실제 절차): Claude Code가 구현 계획 → **Codex가 계획 감사** → Claude가 차단 이슈 수정 → Claude 구현 → **Codex가 완성 코드 감사** → 그 뒤에만 백테스트 실행. 실사고: Claude가 **월별 리밸런스를 일별로 구현**했는데 코드는 멀쩡히 돌았고 결과도 그럴듯했음 — Codex 감사가 잡음. 교훈 = "AI 코드는 완벽히 실행되면서 **틀린 전략**을 구현할 수 있다" → 산출은 "바로 거래 가능한 시스템"이 아니라 **감사 기록이 붙은 빠른 1차 프로토타입**. PRINCIPLES §7-0 모델독립 검수(codex·grok)의 트레이딩 실증 사례.
- **근거**: @buildalpha(2026-09-09) · @SystematicPeter(2026-07-30, 워크플로 전문 — 링크는 트윗 부재)
- **적용**: STOCKBOT 전략 연구 표준 절차 후보(실행 계획 §F) — 계획·코드 각각 codex 감사 1회를 게이트로.

### 데이터 소스 로스터 — 한국 공공·미국 무료·MCP (2026-09-13)
- **정의**: 봇·리서치가 합법·무료로 끌어올 수 있는 데이터 출처 지도(기존 "무료 마켓데이터 로스터"의 출처 축 보강).
- **핵심**:
  - **한국 공공/통계**(@hmmmmmm1458 15선 요약): 통계청·**공공데이터포털**(오픈 API)·**KOSIS**(엑셀)·NKIS·정책연구관리 / 학술: 국립중앙도서관·Google Scholar·RISS·국회전자도서관·네이버 아카데믹 / 경제·산업: POSRI·**KDI**·갤럽·KOTRA. + **public-apis-4Kr**(`yybmion/public-apis-4Kr`, MIT, 3.2k★ — 정부·통신·쇼핑·물류·에너지·블록체인 등 한국 공개 API 목록). STOCKBOT 수출입 동향(위 항목)과 같은 "공공 선행 데이터" 후보군.
  - **미국 무료 7선**(@juhyeon6749): TradingView(차트) · **Finviz**(섹터 히트맵 — finvizfinance 라이브러리로 코드 접근) · TipRanks(애널리스트 목표가·승률) · **WhaleWisdom**(13F 대형 펀드 보유) · **OpenInsider**(내부자 매매 실시간) · Investing.com(경제 캘린더) · CompaniesMarketCap. 저자 요지 = 차트·돈 흐름·내부자·기관 4개만 매일.
  - **Quiver Quant MCP**(quiverquant.com/chatgpt-mcp-setup — 의회 거래·내부자·정부 계약 등 대체데이터를 MCP로) — 설정 가이드 실존, 데이터 범위·요금은 `미확인`.
- **근거**: @hmmmmmm1458·@GOGi_Da·@juhyeon6749·@QuiverQuant (2026-08~09 배치, 리포는 gh api 확인)
- **적용**: `미적용` — PIPELINE Inputs 후보. 데이터 라이선스·딜레이 게이트 후 화이트리스트 등재.

### 주식 고유 검증 게이트 — KRX 제도·복수시장·PIT 재무 (2026-09-15)
- **정의**: 두 시장 공통 판정 기준은 [../COMMON.md §6~§12](../COMMON.md)에 있다(다중검정·교차검증·데이터품질·거래비용·사이징·킬스위치·보고 기만). 여기는 **한국 주식에만 걸리는 게이트**만 둔다.
- **핵심**:
  - **VI(변동성완화장치) — 체결 가정 파괴 조건**: 발동 시 해당 종목은 **2분간 단일가매매**로 전환된다. 발동가격 = 참조가격 ± (참조가격 × 발동가격율). 참조가격은 동적 VI = 호가제출 직전 체결가격, 정적 VI = 호가제출 직전 단일가격. 발동가격율 표(접속매매 09:00~15:20 / 종가단일가 15:20~15:30 / 애프터마켓 16:00~20:00): 동적 VI **KOSPI200 구성종목 3% / 2% / 3%**, **유가 일반종목·코스닥 6% / 4% / 6%** · 정적 VI는 정규시장 전 세션·애프터마켓 **10%**. → **결정**: 백테스트가 "지정가 즉시 체결"을 가정하면 급변 구간에서 실체결과 갈린다. 급등·급락 캔들의 체결 가정은 VI 구간을 제외하거나 단일가 체결로 모형화한다. **근거**: 한국거래소 규정 포털 [regulation.krx.co.kr — 종목별 변동성완화장치](https://regulation.krx.co.kr/contents/RGL/03/03020407/RGL03020407.jsp) (2026-09-15 확인, 코스닥시장 매매거래제도 페이지).
  - **가격제한폭 ±30%**(2015-06-15 확대) · 서킷브레이커 3단계 · 사이드카 — **결정**: 상·하한가 부근에서는 호가가 있어도 체결되지 않을 수 있으므로 백테스트의 상한가 진입·하한가 청산 체결을 그대로 신뢰하지 않는다. **근거**: 2차 출처(블로그) 다수 일치, **1차 규정 원문 미확보 `미확인`** — 인용 전 KRX 업무규정 조문 확보 필요.
  - **복수시장(KRX + NXT) — 시세·거래량의 분모가 바뀌었다**: 2025-03-04 국내 첫 대체거래소 넥스트레이드(NXT) 출범으로 같은 종목이 두 시장에서 거래된다(프리마켓·애프터마켓 포함 확장 시간). → **결정**: ①거래량·체결강도 피처는 **어느 시장의 거래량인가**를 명시하지 않으면 시계열이 2025-03-04에서 끊긴다(구조적 단절 = §7 데이터 품질 실패) ②주문 라우팅 값(KRX/NXT/SOR)이 체결가·수수료를 바꾸므로 백테 비용 가정과 라이브 라우팅을 대조한다 ③2025-03-04 이전/이후를 한 표본으로 묶은 백테스트는 **레짐 단절**을 포함한다. **근거**: 2026-09-15 수집 — 2차 출처 4건 일치(k-stock-simulator.com, algolab.co.kr, moneymaking-info.com, honeyjuny.tistory.com). **넥스트레이드 공식 명세 미확보 `미확인`** — 거래시간·수수료율 수치는 인용 금지, 구조(복수시장 존재)만 사용.
  - **PIT(Point-in-Time) 재무데이터**: 재무제표는 **정정·재작성**되므로 현재 스냅샷으로 과거를 채점하면 룩어헤드다. → **결정**: 공시 시점 기준으로만 조인하고, OOS 분석에 **데이터 리비전을 반영**한다([COMMON §6-4 AHM 4-c](../COMMON.md)). Qlib의 Point-in-Time 아키텍처(위 "퀀트 인프라 4종" 항목)가 이 문제의 기성 구현이다.
  - **코퍼릿액션**: 액면분할·무상증자·배당락·합병 — 조정 방식(가격수익/총수익)을 백테와 라이브가 같게 쓰는지 대조. 이중조정(데이터 제공자가 이미 조정한 시계열을 다시 조정)은 조용한 수익 왜곡이다.
  - **마이크로캡 경고**: 이상현상 초과수익의 대부분이 마이크로캡 제외 시 소멸한다(Hou·Xue·Zhang 2017). → **결정**: 유동성 하위 구간이 수익의 주원천이면 §8 용량 게이트를 먼저 통과시킨다.
- **근거**: [../COMMON.md §12 1차 문헌 앵커](../COMMON.md) · regulation.krx.co.kr(2026-09-15)
- **적용**: strategy-reviewer 반증 시 필수 대조 · PIPELINE Inputs 데이터 게이트

## ideas (미적용)
- [PIPELINE.md](ideas/PIPELINE.md)(점수화→등급화 + 등급별 접근 §4) · [market-data-edges.md](ideas/market-data-edges.md)

> **2026-07-26 X likes 졸업**: 차트 인디케이터 튜토리얼·미검증 수익 쓰레드는 백과 미등재(inbox 폐기 섹션). 도구·방법·구조만 ⬆️.
> **2026-09-13 X likes 졸업**: 225건(2026-07-25~09-12 좋아요, 신규 동기화 112건 포함) 전수 검수 — 주식 관련은 위 항목에 병합·업그레이드(스케일러·자동탐색·데이터 로스터 3항목 신설, 과최적화·인프라·모멘텀·문헌 4항목 보강). 폐기 = "$→$" 수익 스토리(옵션플로 봇·GPT-6 인턴·6에이전트 $5,110)·티저("bookmark before deleted")·인디케이터 튜토리얼·프로모. 실행 계획 = [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §F.
> **2026-08-16 X likes 졸업**: 81건 전수 검수(1차) + 보류 22건 원문 확보 2차 패스 — 최종 승격 48·폐기 33·보류 0. 승격분은 위 병합 항목으로, 광고·리드마그넷·일회성 시황은 rejected(inbox status 필드 기록). 기법 수치는 "미검증 주장" 표기, 서지·리포는 gh api/원문 실확인분만 사실로 등재.
