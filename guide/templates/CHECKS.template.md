# CHECKS — impact별 검증 매트릭스

> "완료" 선언 전 반드시 통과해야 하는 검증. impact class별로 다르게.
> 명령 실체는 PROFILE.yaml `checks:`에. 여기선 어떤 변경이 무엇을 요구하는지 매핑.

| impact class | 필수 검증 | 비고 |
|---|---|---|
| docs-only | (없음 또는 링크 체크) | 산문만 |
| internal-logic | unit + import | 회귀 0건 |
| risk/safety | unit + import + 독립 2차(S0/S1 게이트) | secondary_review 필수 |
| infra/config | unit + 수동 확인 | protected면 APPROVAL |
| external/security | — | **자율 불가, APPROVAL** |

## 게이트 규칙
- required 검증 1개라도 FAIL → "완료" 금지. rollback plan 실행 + journal에 FAIL 기록.
- risk/safety: 채택된(실코드 확인된) S0/S1 finding 1개라도 있으면 완료 금지.
- 검증을 실행하지 않고 통과로 간주 금지(P4).

## 이 프로젝트 추가 검증
- (예: 백테스트 1회 / 특정 시나리오 등)
