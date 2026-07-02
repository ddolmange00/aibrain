# analyze — 분석 크래프트

> 스캔 결과를 **점수 1줄로 끝내지 않고, 점수화 후 등급화**해서 등급별로 접근을 나누는 재사용 실행법.
> 주제 무관 기계 — 도메인(`../../domains/…`)이 채점 입력·컷오프를 공급한다.

## 구성
- `PIPELINE.md` — 스캔→특징병합→가중점수→등급컷오프→등급별 접근 (SSOT, 주제 무관)
- `skills/ROUTING.md` — 분석·의사결정 작업형 스킬 집(확률·기대값·안전마진 사고)
- `playbooks/` — 등급별 접근 레시피(도메인이 상속·오버라이드)

## 도메인 배선 (재료 주입)
| 도메인 | 채점 입력(재료) | 도메인 파이프라인 |
|---|---|---|
| invest/stocks | 재무·실적·지표 | `../../domains/invest/stocks/PIPELINE.md` |
| invest/crypto | 온체인·펀딩·5컴포넌트 | (crypto resources 참조) |

## 서브에이전트 팀 (표준 = `../../agents/`)
analyze 팀(quant-analyst·risk-analyst·sentiment-analyst + 도메인 확장 onchain-analyst 등) — 정의·규율·검수는
[main/agents](../../agents/README.md)(DOCTRINE·ROLES·REVIEW) 표준을 상속. 팀 산출은 lead가 통합·검증 후 최종물만 노출.
