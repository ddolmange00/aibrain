---
type: instruction
status: active
updated: 2026-07-02
tags: [aibrain, flow, standard, artifacts]
---

# flow/ 산출물 규약 (FLOW_STANDARD — 계획파일 남발 방지)

> 프로젝트가 작업 산출물을 **엔진 단위 단일 트리**로 수렴시키는 규약. 흩어진 계획/조사 파일을 금지하고 [PIPELINE](../main/instructions/PIPELINE.md) 5단계와 1:1로 잇는다.
> 실물 근거: STOCKBOT_V3 `flow/NN_<layer>/{research,plan}` · CRYPTO_PROJECT `flow/<layer>/<engine>/{research.md,plan.md}`.

## 구조
```
<project>/flow/
├ 00_OVERVIEW.md (또는 README·SYSTEM_FLOW_MAP)   전체 흐름 지도(엔진 목록·의존)
└ <engine 또는 NN_layer>/                         엔진(레이어) 단위
    ├ research.md        [1 자료조사] 다출처 조사 결과·근거·데이터소스 (investigate 산출)
    ├ plan.md            [2 설계] 스펙·경계·데이터흐름·테스트계획 (placeholder/TBD 금지)
    └ impl-complete.md   [3~5 구현·검수·보완] 구현 요지·검수 findings 처리·잔여위험
```
- 대규모 엔진은 `research/`·`plan/` **폴더**로 확장 가능(V3식). 소규모는 파일(CRYPTO식). 둘 다 규약 준수.

## 규칙
1. **새 분산 계획파일 생성 금지** — 스펙·조사·완료 기록은 이 트리에만. `docs/plans/`·루트 임시 md 등 분산 금지.
2. **단계=파일 채우기** — PIPELINE 단계 진행 = 해당 파일을 채우는 것. research→plan→impl-complete 순.
3. **plan.md는 승인/스펙 SSOT** — brainstorming 산출을 여기 기록(원칙: placeholder 금지·내부일관·모호점 명시).
4. **impl-complete = 완료 증거** — 구현 요지 + 검수 결과(CRITICAL 0 확인) + 잔여위험. "선언 아닌 증거"(원칙 B).
5. **엔진 경계 = 하나의 목적** — 한 엔진 트리가 비대하면 분해(경계 재검토).

## 프로젝트 채택
- 프로젝트 CLAUDE.md/AGENTS에서 이 규약 링크 + `flow/` 경로 지정. brainstorming 스킬의 "스펙은 flow/plan에" 규칙과 정합.
- aibrain 자체 작업 산출은 `메모/`(설계노트) — flow/는 코드 프로젝트용.
