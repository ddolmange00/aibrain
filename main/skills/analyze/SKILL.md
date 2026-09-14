---
name: analyze
description: "종목·도구·아이디어·옵션 후보 목록에 점수를 매기고 등급(A/B/C)으로 나눠 추릴 때('점수 매겨줘/등급 나눠줘/랭킹으로 추려줘/뭐가 제일 낫나 평가해줘'). 점수화→등급화→등급별 접근. 단순 평균·합계 계산엔 불필요."
---

# 분석의 정석 (analyze) — 이 한 파일이 전부

> **완료 정의**: 등급(A/B/C) 표 + 등급별 접근 분기까지 제시했을 때. 점수 1줄·순위만 내고 끝나면 미완.

> 원칙: "스캔 결과를 점수 1줄로 끝내지 말고, **점수화 후 등급화**해서 등급별로 접근을 나눈다."(대표님 선호)
> 주제 무관 기계 — 도메인(`domains/…`)이 채점 입력·가중치·컷오프만 오버라이드한다(파이프라인은 상속). 구 README·ROUTING·PIPELINE 통합(2026-07-04).

## 1. 파이프라인 (SSOT)
1. **스캔** — 후보 수집
2. **특징 병합** — 여러 지표를 한 후보 레코드로
3. **점수화** — 가중합 산출(가중치 = 도메인 튜닝 대상)
4. **등급화** — 점수 컷오프로 A/B/C 부여. 기본 컷오프(도메인 조정 가능): A ≥ 80 / B 60–79 / C < 60
5. **분기** — 등급별 접근 실행: A=집중 검토·진입 후보 / B=관찰·조건부 대기 / C=제외·모니터만

**성장·수익 채점 입력**(선행/후행 지표 정의·퍼널 분해·실험 설계 5값·통계 함정 5종·세그먼트·가격·리텐션·단위경제) = [references/growth-metrics.md](references/growth-metrics.md).

**결정 모델**: 단일 점수로 판단 금지. 점수 → 등급 컷오프 → 등급 라벨 → 등급별 접근. 도메인은 채점 **이전**에 하드 게이트를 전치할 수 있다(예: stocks 시장방향·리스크 확정 — 정의는 도메인 오버라이드 파일, 2026-07-07).

**⚠️ 적용 경계 — 무엇을 등급화하면 안 되는가 (2026-07-20 실사고)**: 이 파이프라인은 **후보(종목·도구·아이디어)** 를 고르는 기계다. 아래는 대상이 아니다.
- **성과 표본이 없는 것**: "C=제외"는 **성과 데이터가 있을 때만** 유효하다. 표본이 소수(수 건~수십)면 등급화 자체를 하지 말고 "표본 부족 — 판정 불가"로 낸다. 소표본 curve-fit 은 등급표라는 형식 때문에 더 그럴듯해 보여 위험하다.
- **빈도·점유율을 성과로 대체**: "많이 잡혔다/많이 발화했다"는 **분포**지 성과가 아니다. 빈도로 등급을 매기면 "자주 나오는 것 = 좋은 것"이라는 거짓 결론이 나온다.
- **owner 목표에 기여하는 살아있는 자산**: 전략·신호·기능처럼 owner 가 키우려는 것을 등급화해 "제외/보류"로 내는 것은 **목적 치환**이다(PRINCIPLES §3-M). 데이터를 모으는 단계면 전부 유지하고, 등급화는 **왜 편중되나를 진단**하는 데 쓴다.
*사례*: 자동매매 shadow 표본 7건에서 발화 편중 전략을 A/나머지를 보류·제외로 분류 제안 → owner 격노. 목적이 "표본 수집"인데 등급화 형식이 조기 판정을 정당해 보이게 만들었다.

## 2. 서브에이전트 — 누구를 부르고, 그 에이전트는 어떻게 움직이나
- **소환**: ANALYZE 계열(-analyst 접미사·read-only) — `quant-analyst`·`risk-analyst`·`sentiment-analyst`(+도메인 확장 예: onchain-analyst)는 코드화 에이전트가 아니라 임시 spawn 역할명. 대부분 `Agent(general-purpose)`에 방법론을 얹어 spawn — 프롬프트에 `main/agents/AGENTS.md §1 규율 + §2 계열(ANALYZE)을 따른다` 한 줄 임베드.
- **에이전트 지침**(규율 SSOT = [../../agents/AGENTS.md](../../agents/AGENTS.md)): 실데이터 근거 채점(추측 채점 금지), base-rate 먼저(지표·확률 해석 = thinking-bayesian 라우팅, PRINCIPLES §7-3), 모든 수치에 출처. 산출은 후보 — lead가 통합·등급화·검증 후 최종물만 노출.

## 3. 장비 (4분류)
| 분류 | 무엇 | 비고 |
|---|---|---|
| **명령어** | (전용 없음 — 자연어 "분석/점수화/등급화해줘") · `/thinking-models`(사고 라우터) | |
| **스킬** | cc-thinking 원자(아래 §3b — 필요분만 `_vendor`에서) | 내부 사용 |
| **MCP** | Wolfram(수치·통계 계산) · Crypto.com(코인 시세, invest 한정) | installed.yaml `mcp:` 절 |
| **CLI** | (전용 없음 — 데이터는 도메인/프로젝트가 공급) | |

## 3b. 사고 스킬 라우팅 (의사결정 보조 — `_vendor/cc-thinking-skills`에서 필요분만)
thinking-bayesian · probabilistic · margin-of-safety · opportunity-cost · regret-minimization · circle-of-competence · fermi-estimation · second-order · inversion · pre-mortem · red-team · theory-of-constraints. 대부분 전역 `/thinking-models` 라우터로 커버.

## 4. 도메인 배선 (재료 주입 — 도메인 오버라이드 파일)
| 도메인 | 채점 입력(재료) | 오버라이드 |
|---|---|---|
| invest/stocks | 재무·실적·지표·수출입 동향 | [domains/invest/stocks/ideas/PIPELINE.md](../../../domains/invest/stocks/ideas/PIPELINE.md)(컷오프·등급별 접근 §4) |
| invest/crypto | 온체인·펀딩·5컴포넌트 | (crypto 프로젝트 참조) |

## 5. 결과의 축적
분석에서 나온 **지식**(판단 근거·엣지)은 `domains/<주제>/README ⭐핵심`에 머지(중복이면 기존 항목 업그레이드), **구현 계획**은 `sources/final/<주제>.md` — [guide/GUIDE.md §4](../../../guide/GUIDE.md).
