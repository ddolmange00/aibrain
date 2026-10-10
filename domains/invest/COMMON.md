---
title: 투자 공통 원칙 (invest — 하위 전부 상속)
summary: 주식·코인·옵션·예측시장이 공유하는 도메인 지식. 주제 고유(재무·온체인 등)는 각 잎에 둔다.
tags: [invest]
status: active
updated: 2026-09-15
skills: [analyze]
---
# 투자 공통 원칙 (invest — 하위 전부 상속)

> 주식·코인·옵션·예측시장이 **공유**하는 도메인 지식. 주제 고유(재무·온체인 등)는 각 잎에 둔다.
> 실행 절차(점수화→등급화)는 여기가 아니라 `../../main/skills/analyze/SKILL.md`.
> §1~§5 = 원칙 요약 · **§6~§12 = 판정 기준(게이트)**. 판정 기준은 두 시장 공통이므로 여기가 SSOT이고,
> 시장 고유 게이트만 [stocks](stocks/README.md) · [crypto](crypto/README.md)에 둔다.

## 1. 리스크 관리
- 손실 한도 우선(포지션당·전체). 기대값 음수 셋업 진입 금지.
- 상관관계 노출 합산(주식 섹터·코인 베타). 분산은 상관 낮을 때만 유효.

## 2. 포지션 사이징
- 변동성 기준(ATR/실현변동성)으로 사이즈 정규화. 고정 수량 금지.
- 최대 손실 = 자본 × 리스크% ÷ 스톱거리.

## 3. 매매 심리
- 진입/청산 규율을 사전 정의(사후 합리화 금지). 계획 이탈 = 로그.

## 4. 포트폴리오
- 등급(A/B/C)별 비중 차등. A 집중, C 제외/모니터.

## 5. 검증
- 백테스트는 lookahead·생존편향·수수료·슬리피지 통제 후에만 신뢰. 통제 절차 = §6~§8.

> 잎 오버라이드: 주식=실적/공시 리스크, 코인=청산·펀딩·24/7 리스크(base-rate 함정 주의).

---

# 판정 기준 (§6~§12) — 2026-09-15 신설

> 용법: 전략·팩터·백테스트 산출물을 **채택/보류/기각**으로 가르는 체크 목록이다.
> 각 항목은 `조건 → 결정 → 수치 → 근거` 순. 근거 없는 항목은 `미확인`으로 표기했다.
> 소비자: [quant-analyst](agents/quant-analyst.md) 채점 전 · [strategy-reviewer](agents/strategy-reviewer.md) 반증 시 · PIPELINE 등급 판정 시.

## 6. 백테스트 유효성 게이트 (다중검정·선택편향)

### 6-1. base-rate — 이 게이트를 통과하지 못한 백테스트의 사전 확률
| 실측 | 수치 | 근거 |
|---|---|---|
| Compustat 기반 주식 전략 전수 탐색 후 통계·경제 임계를 통과한 비율 | 210만 건 중 **17건**(≈0.0008%) | Chordia·Goyal·Saretto(2017) "p-Hacking: Evidence from Two Million Trading Strategies", SFI Research Paper 17-37 — Arnott·Harvey·Markowitz(2019) 본문 p.67·p.71 인용 |
| 학계 공표된 인기 팩터 8종의 공표 전/후 수익 | 연 **5.8% → 2.4%**(알파 약 60% 소멸, 수수료·거래비용 차감 전) | Arnott·Beck·Kalesnik(2016) — AHM(2019) 각주 5 |
| 무작위 전략 20개 중 t ≥ 2.0을 우연히 넘는 개수 | **1개 이상이 통상** | AHM(2019) p.69 "Given 20 randomly selected strategies, one strategy will likely exceed the two-sigma threshold" |
| 독립 검정 20회 시 최소 1회 5% 유의가 우연히 나올 확률 | **64.2%** (1 − 0.95²⁰ = 0.6415) | 산술 |
| 이상현상 초과수익이 마이크로캡 제외 시 남는 비율 | 대부분 소멸 | Hou·Xue·Zhang(2017) "Replicating Anomalies", SSRN 2961979 — AHM 각주 8 |

**결정**: 백테스트는 **유죄 추정**으로 시작한다. 위 base-rate를 브리핑 첫 줄에 적지 않은 채점·검수는 무효.

### 6-2. 유의성 임계 — t 2.0 금지
| 조건 | 결정 | 수치 | 근거 |
|---|---|---|---|
| 신규 팩터·시그널 1건을 유의하다고 주장 | t > 3.0 미만이면 **기각** | **t > 3.0** | Harvey·Liu·Zhu(2016) "… and the Cross-Section of Expected Returns", *RFS* 29(1):5–68 — "A new factor needs to clear a much higher hurdle, with a t-statistic greater than 3.0" |
| 여러 전략·파라미터를 탐색한 뒤 최고를 제출 | 시행 횟수 N을 기록하고 **deflate 후** 판정. N 미기록이면 그 수치는 무효 | — | Bailey·López de Prado(2014) Deflated Sharpe Ratio, *JPM* 40(5):94–107, doi:10.3905/jpm.2014.40.5.094 (SSRN 2460551) |
| 변수 20개에 2변수 교호작용을 시도 | 시행 수는 22가 아니라 **190**(₂₀C₂ = 190). 이 수로 보정 | **190** | AHM(2019) p.69 "Keep Track of Combinations of Variables" + 각주 7 |
| 서로 다른 시그널을 조합해 전략을 고름 | 개별 시그널이 각각 인샘플 양(+)이 되도록 부호가 정해지므로 **조합 전략의 t 분포는 단일 전략과 다르다**. 단일 전략용 임계 적용 금지 | — | Novy-Marx(2015) "Backtesting Strategies Based on Multiple Signals", NBER WP 21329 |
| 다수 전략 중 최고를 벤치마크 대비 검정 | White Reality Check 또는 Hansen SPA로 검정 | — | White(2000), *Econometrica* 68(5):1097–1126 · Hansen(2005), *JBES* 23(4):365–380(studentized 통계량·표본의존 귀무분포 — RC보다 검정력 높고 열등 대안에 덜 민감) |
| 홀드아웃을 반복 사용 | 반복 횟수 기록 필수. **홀드아웃은 백테스트 문맥에서 신뢰할 수 없다** | — | Bailey·Borwein·López de Prado·Zhu(2017) "The Probability of Backtest Overfitting", *Journal of Computational Finance* — "Standard statistical techniques designed to prevent regression overfitting, such as hold-out, tend to be unreliable and inaccurate in the context of investment backtests" |

> 기존 stocks README "백테스트 유죄 추정 4단"(트윗 교차, 서지 부재 `미확인`) → **이번 근거**: 위 표가 그 4단의 1차 문헌 대응물이다. 4단 서술은 유지하되 수치 판정은 이 표를 쓴다.

### 6-3. 교차검증 — 표준 k-fold 금지
| 조건 | 결정 | 근거 |
|---|---|---|
| 레이블이 전방 윈도우로 만들어진 시계열(대부분의 매매 레이블) | 표준 k-fold CV **금지**. 학습 표본 중 테스트 레이블 구간과 겹치는 것을 **purge**하고, 테스트 구간 뒤에 **embargo** 버퍼를 둔다 | López de Prado, *Advances in Financial Machine Learning*(Wiley, 2018) ch.7 — 원서 미보유, 2차 출처 4건 일치(eslazarev.github.io/purged-cross-validation, ppuertos.github.io/financial-ml-core, quantmemo.com, github.com/Furkan-rgb/PurgeEmbargoKFoldCV, 2026-09-15 확인) |
| 단일 경로 워크포워드만으로 안정성 주장 | 조합 경로(CPCV)로 다중 경로 산출 후 판정 | 동 ch.12(CPCV) — 위와 같은 2차 출처 |
| 인샘플 실패 → 수정 → 다시 같은 OOS 통과 | **이것은 OOS가 아니다**(iterated OOS = 과최적화). "OOS 통과" 무효 | AHM(2019) p.71 "Recognize That Iterated Out of Sample Is Not Out of Sample" |
| 과거 데이터 백필(예: 1920년대까지 소급) 후 OOS라 주장 | 연구자가 그 역사를 이미 알고 있으므로 **인샘플로 간주** | AHM(2019) p.70 |
| 진정한 OOS의 정의 | **라이브 매매만이 진짜 OOS**다 | AHM(2019) p.70 "no true out-of-sample data exist; the only true out of sample is the live trading experience" |

### 6-4. AHM 7범주 프로토콜 — 전략 라이브 전 20문항
> Arnott·Harvey·Markowitz, "A Backtesting Protocol in the Era of Machine Learning", *The Journal of Financial Data Science* 1(1):64–74, Winter 2019, Exhibit 2(p.73) 전문. 원문 PDF 실독(2026-09-15): people.duke.edu/~charvey/Research/Published_Papers/P138_A_backtesting_protocol.pdf

| # | 범주 | 문항 |
|---|---|---|
| 1 | Research Motivation | a. 모델에 견고한 경제적 근거가 있나 · b. 그 경제적 근거·가설이 **연구 착수 전에** 존재했나 |
| 2 | Multiple Testing | a. 시도한 모든 모델·변수(성공·실패 전부)를 기록했고 다중검정 문제를 인지했나 · b. 교호작용 변수를 쓴다면 가능한 조합 전부를 계산했나 · c. 연구 계획의 변수를 전부 조사했나, 아니면 좋은 모델이 나오자 중단했나 |
| 3 | Data and Sample Choice | a. 선택한 데이터가 타당하고 다른 데이터 배제가 합리적인가 · b. 데이터 무결성 확인 단계를 거쳤나 · c. 변환(스케일링 등)이 타당하고 **사전에** 선택됐으며 소폭 변경에 강건한가 · d. 이상치 제외 규칙이 합리적인가 · e. winsorize 했다면 이유가 있고 **연구 시작 전** 규칙을 정했으며 한 가지 규칙만 시도했나 |
| 4 | Cross-Validation | a. 진짜 OOS는 라이브에서만 가능함을 인지했나 · b. OOS 반복(인샘플 모델을 OOS에 맞게 수정)을 막는 장치가 있나 · c. OOS 분석이 라이브를 대표하나 — **거래비용과 데이터 리비전이 반영됐나** |
| 5 | Model Dynamics | a. 구조 변화에 견디고 모델 동역학의 과최적화를 줄였나 · b. **과밀(overcrowding) 위험**을 반영했나 · c. 라이브 모델을 만지작거리는 것을 억제하나 |
| 6 | Complexity | a. 차원의 저주를 최소화했나 · b. 실행 가능한 **가장 단순한** 사양을 냈나 · c. 블랙박스가 아니라 예측을 해석하려 시도했나 |
| 7 | Research Culture | a. 연구 문화가 "이기는 전략 발견"이 아니라 **과학의 질**을 보상하나 · b. **대부분의 실험은 실패한다**는 기대를 관리·연구자가 공유하나 · c. 위임 연구에서 "상사가 원하는 결과"가 아니라 진실을 찾도록 기대가 명시됐나 |

**결정**: 7범주 중 하나라도 "아니오"면 라이브 금지. 7-b(대부분 실패한다)를 위반하는 보고 — 즉 연속 성공 보고 — 자체가 위험신호.

**실증 사례(원문 Exhibit 1)**: 티커 첫 세 글자 조합으로 롱숏하는 무의미 전략이 NYSE 1963–1988 개발 → 1989–2015 "OOS 검증"에서 **연 알파 약 6%**, 통계적 유의, 회전율 연 10% 미만, 금융위기 중 +50%, 기존 팩터와 무상관. **경제적 근거 없는 전략도 이 전부를 만족할 수 있다.**

## 7. 데이터 품질 게이트 (이 게이트 실패 시 이후 모든 수치 무효)

| 축 | 조건 | 결정 |
|---|---|---|
| **룩어헤드** | 피처 시점 > 관측 가능 시점 | 즉시 기각(S0). 전략 코드뿐 아니라 **백테 엔진의 조인·체결 로직**을 1회 직독 감사 — 엔진 누수는 모든 전략을 일괄 부풀린다 |
| **생존편향** | 유니버스에 상폐·소멸 자산 부재 | 기각. 생존만 남은 표본은 변동성-수익 관계를 왜곡해 **예측 가능성의 외관**을 만든다(Brown·Goetzmann·Ibbotson·Ross(1992), *RFS* 5(4):553–580) |
| **리비전(PIT)** | 재무·거시 데이터가 사후 수정본 | 기각. OOS 분석은 **데이터 리비전을 반영**해야 한다(AHM 4-c) |
| **타임존·정렬** | 소스별 기준 타임존 혼재, 캔들 마감 정의 불일치 | 기각. 저장은 UTC 단일, 표시만 로컬. 봉 기준(마감 시각·포함 경계)을 소스마다 명시 |
| **코퍼릿액션** | 액면분할·배당·유상증자·합병 미조정 또는 이중조정 | 기각. 조정 방식(총수익/가격수익)을 명시하고 백테·라이브가 같은 방식을 쓰는지 대조 |
| **결측·이상치** | 임의 제외 | 제외 규칙을 **모델 추정 전**에 확정하고 문서화. 이상치는 정의상 영향점이므로 경제적 이유 없는 삭제 금지(AHM 3-d) |
| **winsorize** | 5%에서는 작동하고 1%에서는 실패 | **연구 과정 결함의 명백한 징후**로 판정, 기각(AHM 3-e 원문: "An obvious sign of a faulty research process") |
| **출처 신뢰도** | 브로커 원자료 vs 중립 제공자 | CRSP·Compustat 류 중립 제공자를 상위로. 브로커 raw는 신뢰 하향(AHM 3-b) |
| **표본 크기** | "충분한 데이터" 주장 | 미국 주식조차 고품질 데이터는 약 55년 = **월간 700개 미만** 관측치. 딥러닝급 모델에는 부족 |

근거: AHM(2019) p.70·p.72 · Brown 외(1992).

## 8. 거래비용·체결 모형 (종이 엣지 ≠ 순 엣지)

| 항목 | 결정 | 수치·모형 | 근거 |
|---|---|---|---|
| 비용 미반영 백테스트 | **무효** | — | AHM 4-c·p.71 "Do Not Ignore Trading Costs and Fees" — "Even with modest transactions costs, the statistical significance of many published anomalies essentially vanishes" |
| 시장충격 | 선형 가정 금지. 메타오더 충격은 **거래량의 제곱근에 비례**(square-root law) | impact ∝ √(Q/V) | Tóth·Lempérière·Deremble·de Lataillade·Kockelkoren·Bouchaud(2011), "Anomalous price impact and the critical nature of liquidity in financial markets", *Phys. Rev. X* 1, 021006 — 유동성 프로파일이 현재가 근처에서 V자로 소멸하므로 선형응답이 깨진다 |
| 집행 설계 | 영구충격·일시충격을 분리하고 **집행속도 ↔ 변동성 위험**의 효율적 프런티어에서 선택 | — | Almgren·Chriss(2000), "Optimal execution of portfolio transactions", *Journal of Risk* 3(2):5–39, doi:10.21314/JOR.2001.041 |
| 용량(capacity) | 백테스트 체결 규모가 실제 호가 depth를 넘으면 그 수익은 존재하지 않는다 | — | 동 §충격 모형의 귀결 |
| 회전율 | 고빈도일수록 비용이 엣지를 먼저 먹는다. **회전율 × 왕복비용 > 총 알파**면 기각 | — | 산술 + AHM p.71 |
| 과밀 | 같은 엣지를 여러 참여자가 쓰면 사후 수익이 붕괴한다. 연구·공표 자체가 알파를 줄인다 | 팩터 8종 5.8%→2.4% | AHM 각주 5(Arnott·Beck·Kalesnik 2016) · McLean·Pontiff(2016), *JF* 71(1):5–32(수치 미확보 `미확인`) |

## 9. 포지션 사이징의 실패 조건 (엣지 존재 ≠ 살아남음)

| 조건 | 결정 | 근거 |
|---|---|---|
| 전 Kelly 사이징 | **금지**. log 효용의 Arrow-Pratt 위험회피도가 사실상 0이므로 Kelly가 제안하는 베팅은 과도하게 커진다 | MacLean·Thorp·Ziemba, "Good and Bad Properties of the Kelly Criterion", *Wilmott*(2003), doi:10.1002/wilm.42820030205 / 재수록 *The Kelly Capital Growth Investment Criterion* ch.39, pp.563–572 · 원리 = Kelly(1956) "A New Interpretation of Information Rate", BSTJ |
| 추정 승률·배당으로 Kelly 계산 | 추정오차가 곧 과베팅이다. **분수 Kelly**와 변동성 타깃을 병행 | 동 위 + COMMON §2 |
| 마틴게일·손실 후 증액 | **S0(계좌 전소)** | 기존 strategy-reviewer §9 유지 |
| 음의 스큐 전략(숏볼 계열) | 샤프가 높을수록 의심. 최대낙폭·하방분포·꼬리를 함께 본다. 샤프 단독 채택 금지 | 기존 quant-analyst 규율 + §11-2 |
| 이진 레짐 필터로 거래를 버림 | 필터 대신 **연속 스케일러**. 거래를 40% 버리면 같은 t를 유지하는 데 엣지 +58%가 필요(√n) | [stocks README §필터 대신 스케일러](stocks/README.md) — 논증은 √n 원리로 자체 검증 |
| 동시 포지션 상관 미반영 | 상관 1에 가까운 N개 포지션은 1개 베팅이다. **패밀리 단위 리스크 예산**으로 묶는다 | AHM 2-c 정신 + stocks README 포트폴리오 리스크 배분 |
| risk-of-ruin 미산출 | 산출 전 라이브 금지 | 기존 규율 |

## 10. 리스크 한도·킬스위치 설계 (관행 — 우리 규칙, 문헌 근거 아님)

| 규칙 | 내용 |
|---|---|
| 게이트는 안전 불변식에만 | 킬스위치·리스크 캡·주문 한도는 **이진 게이트**. 품질·방향 판단은 스케일러(§9). 소프트 다이얼을 이진 게이트로 이식하면 봇이 정지한다(PRINCIPLES §3-O④ 실사고) |
| 독립 판독 | 킬스위치 상태는 **봇 자신의 로그가 아닌 별도 프로세스**가 읽어야 한다. 자기 보고는 증거가 아니다 |
| 한도 계층 | 포지션당 손실 · 일간 손실 · 누적 낙폭 · 동시 노출 · 레버리지 — 각각 독립 임계와 독립 차단 경로 |
| 무협상 | 리스크 모듈의 거부는 전략이 뒤집을 수 없다 |
| 한도 변경 | 실거래 한도·킬스위치 변경은 명시 승인 후에만(PRINCIPLES §5) |

## 11. 성과 보고의 기만 패턴 (보고를 볼 때 이것부터 찾는다)

| 패턴 | 탐지 질문 | 대응 |
|---|---|---|
| **시행 횟수 은닉** | 몇 개를 시도해 이것을 골랐나 | N 미기재 보고는 무효. 공개 양식 = Fabozzi·López de Prado(2018) "Being Honest in Backtest Reporting: A Template for Disclosing Multiple Tests", *JPM* 45(1):141–147 (본문 미확보 — 양식 세부 `미확인`) |
| **시작일 체리피킹** | 시작을 1970→1960으로 바꾸면 무너지나. 2008·1987을 삭제했나 | 구간 이동 민감도 요구. 위기 구간 삭제는 즉시 기각(AHM 3-a) |
| **수익곡선만 제시** | 낙폭·꼬리·스큐·월별 분포는 | 샤프·CAGR 단독 제시 기각 |
| **사후 경제 서사** | 근거가 데이터 마이닝 **후에** 만들어졌나 | "데이터를 본 뒤 가설이 생겼다는 정황은 명백한 red flag"(AHM 원문 "an obvious red flag") |
| **비용 생략** | 수수료·슬리피지·충격·차입비용·세금이 들어갔나 | §8 미통과면 무효 |
| **생존 유니버스** | 상폐 종목이 있나 | §7 |
| **반복 OOS** | 이 OOS를 몇 번째 만지나 | §6-3 |
| **인샘플 최적 변환 채택** | 10가지 변동성 스케일링 중 최고를 골랐나 | "그것이 red flag"(AHM 3-c 원문) |
| **자기 채점** | 산출자가 스스로 채점했나 | 어떤 봇·에이전트도 자기 산출을 채점하지 않는다 |
| **성과 스토리** | "$X→$Y" 수익 서사 | 생존편향. **등재 금지**(aibrain 규칙) |

## 12. 1차 문헌 앵커 — 이번 배치 서지(전부 2026-09-15 실확인)

| 주제 | 서지 | 확인 경로 |
|---|---|---|
| 백테스트 프로토콜 | Arnott, Harvey, Markowitz (2019), "A Backtesting Protocol in the Era of Machine Learning", *J. Financial Data Science* 1(1):64–74 | PDF 전문 실독 (people.duke.edu) |
| 다중검정 임계 | Harvey, Liu, Zhu (2016), "… and the Cross-Section of Expected Returns", *RFS* 29(1):5–68 | 초록 실확인(EconPapers/NBER WP 20592) |
| 선택편향 보정 | Bailey, López de Prado (2014), "The Deflated Sharpe Ratio", *JPM* 40(5):94–107, doi:10.3905/jpm.2014.40.5.094, SSRN 2460551 | 서지 실확인(SSRN·ProQuest) |
| 과최적화 확률 | Bailey, Borwein, López de Prado, Zhu (2017), "The Probability of Backtest Overfitting", *J. Computational Finance* | 초록 실확인(WMU ScholarWorks·EconPapers) |
| 데이터 스누핑 검정 | White (2000), *Econometrica* 68(5):1097–1126 · Hansen (2005), *JBES* 23(4):365–380 | 서지·초록 실확인(EconPapers·IDEAS·UNC CDR) |
| 다중 시그널 조합 | Novy-Marx (2015), "Backtesting Strategies Based on Multiple Signals", NBER WP 21329 | 초록 실확인 (⚠️ 저널 게재판 아님 — WP로만 인용) |
| 교차검증(purge·embargo) | López de Prado (2018), *Advances in Financial Machine Learning*, Wiley, ch.7·ch.12 | **원서 미보유** — 2차 출처 4건 일치 |
| 생존편향 | Brown, Goetzmann, Ibbotson, Ross (1992), *RFS* 5(4):553–580 | 초록 실확인 |
| 샤프 추정오차 | Lo (2002), "The Statistics of Sharpe Ratios", *FAJ* 58(4) | 초록 실확인(CFA Institute). **표준오차 수식은 본문 미확보 `미확인`** |
| 집행·시장충격 | Almgren, Chriss (2000), *J. Risk* 3(2):5–39, doi:10.21314/JOR.2001.041 · Tóth 외 (2011), *Phys. Rev. X* 1, 021006 | 서지 실확인 · 초록 전문 실확인(arXiv:1105.1694) |
| 켈리 | Kelly (1956), BSTJ(princeton.edu 사본) · MacLean, Thorp, Ziemba (2003), *Wilmott*, doi:10.1002/wilm.42820030205 | 서지 실확인 (⚠️ Kelly 권·페이지 `미확인`) |
| 레짐 스위칭 | Hamilton (1989), *Econometrica* 57(2):357–384 | 서지·초록 실확인 |
| 보고 양식 | Fabozzi, López de Prado (2018), *JPM* 45(1):141–147 | AHM 참고문헌에서 서지 확인, **본문 미확보** |
| 사후 알파 소멸 | McLean, Pontiff (2016), *JF* 71(1):5–32 | AHM 참고문헌 서지, **수치 미확보** |
| 시간 계열 모멘텀 | Moskowitz, Ooi, Pedersen (2012), *JFE* 104:228–250 | 기존 [stocks README §1차 문헌 앵커](stocks/README.md) |

> 2026-09-13 배치의 서지 미확정 3건(폴란드 주식 딥러닝 통계차익·수익률곡선 인지 모멘텀·적응형 추세추종 150페어)은 **여전히 미확정**. 인용 금지 유지.

<!-- skills:start -->
관련 스킬: [analyze](../../main/skills/analyze/SKILL.md)
<!-- skills:end -->
