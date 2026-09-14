---
name: specify
description: "앱·서비스를 새로 만들 때 '무엇을 만들지' 확정: PRD·기능명세서·요구사항·MVP 범위·역기획('PRD 써줘/명세서 만들어줘/요구사항 정리/뭐부터 만들지 정하자'). 발산=brainstorming, 구현계획=writing-plans, 화면 실물=impeccable, 제출 문서=present."
---

# 제품 명세의 정석 (specify) — 루트는 라우터, 상세는 references/

> **완료 정의**: §0 급 판정 명시 + 해당 급 산출물(S=스펙 없음·바로 구현 / M=T10 또는 T3+AC / L=게이트④ 통과 스펙)에서 `[NEEDS CLARIFICATION]` 마커가 전부 소거됐을 때.

> **이 무브의 위치**: brainstorming(발산) → **specify(무엇을 만들지 확정)** → writing-plans(어떻게 만들지) → PIPELINE(구현) → impeccable(UI 실물). 상류의 모호함이 하류 전체를 오염시키므로, 이 스킬의 산출물이 뒤 전 단계의 SSOT가 된다.
> **지식 SSOT** = [domains/create/product](../../../domains/create/product/README.md) ⭐핵심(방법론 근거·1차 출처·함정 전량) · **양식 실물** = [references/templates.md](references/templates.md)(T1~T10 복붙 템플릿). 이 파일은 **절차와 팀 편성**.
> 근거: 2026-08-26 4채널 조사(1차 출처 fetch·gh 실측·스파르타 PM/MD 부트캠프·FastCampus AI PM/PO 바이블 커리큘럼 전량) — 콘텐츠팜 배제.
> **누적 규칙(2026-09-13 개정)**: 새 팁은 [references/lessons.md](references/lessons.md), 절차 변경은 [references/pipeline.md](references/pipeline.md), 팀 편성은 [references/teams.md](references/teams.md)에 머지. 루트는 판정·골격·위임 경계·포인터만(6KB 상한).

## 0. 착수 판정 — 문제 크기에 스펙 무게를 맞춘다 (실사용 반증 기반)

작은 문제에 풀 파이프라인을 돌리면 "4 user stories, 16 AC" 같은 과잉이 나온다(Fowler 실사용: "sledgehammer to crack a nut"). 먼저 급을 판정:

| 급 | 신호 | 스펙 무게 |
|---|---|---|
| **S(소변경·버그)** | 기존 제품의 수정, 스코프 자명 | 스펙 생략 — 바로 PIPELINE/root-cause-trace. 이 스킬 안 씀 |
| **M(기능 1개)** | 기존 제품에 기능 추가 | §3만 — [T10 기능 스펙](references/templates.md) 또는 T3 기능명세서 몇 건 + AC. Discovery 생략 |
| **L(신규 제품·서비스)** | 0→1, 또는 방향 자체가 미정 | §1~§5 풀 파이프라인 + 팀 편성(§6) |

추가 게이트(신규가 AI 제품일 때): **"AI가 정말 필요한가" 1차 판단**을 Discovery에서 먼저 — 자동화 vs 보조 구분, AI가 개입할 '정확한 순간(AI Moment)'을 사용자 워크플로를 쪼개 특정한 뒤에만 AI 기능으로 명세한다(FastCampus Part4·6). AI 기능이면 명세에 **성공 기준 4축(UX·정확도·속도·비용) + 실패 시 사용자 영향도 + Fallback UX**가 추가로 필수다.

## 1. 파이프라인 골격 (L급 — 상세 = [references/pipeline.md](references/pipeline.md))

```
① Discovery(문제) → ② 정의·검증(가설) → ③ 명세(PRD·기능·AC·UX) → ④ MVP 컷 → ⑤ 핸드오프·런칭 계기판
        ▲ 각 단계 사이에 게이트 — 통과 못 하면 다음 단계 진입 금지(하류 오염 방지)
```

| 단계 | 산출·게이트 |
|---|---|
| **① Discovery** | Sharp Problem 정의문(5Whys·JTBD) · 시장/경쟁 구조 비교 · 역기획 · Proto-persona · **게이트①** = 문제 1문장 + 존재 증거 ≥1 |
| **② 정의·검증** | Lean Canvas(T4) 또는 PR/FAQ(T2) · RAT(T5) 최약 가정 1개 실험 · **게이트②** = customer·market·technical 리스크가 leap-of-faith 아님 → Go/No-Go |
| **③ 명세** | PRD(T1, Non-goals 필수·`[NEEDS CLARIFICATION]`) → 기능명세서(T3, 이벤트 10항목) → AC(Given/When/Then 4종) → UX 핸드오프(화면 실물은 impeccable) · **게이트③** = spec-reviewer(모호어 0·기능ID 100% 매핑·예외 커버) |
| **④ MVP 컷** | 스토리맵 절단(T6) · 빼기 판정 3문 · cupcake 판정 · 우선순위(T7: MoSCoW/RICE/WSJF) · **게이트④** = P0=Release 1=Must 3장부 일치 |
| **⑤ 핸드오프·런칭** | 스펙 + 3-tier boundary + end-to-end 검증 스텝 → writing-plans → PIPELINE · 런칭 계기판(T9) · 출시 후 cohort/PMF 루프 |

## 2. 위임 경계 (lead가 직접 vs 에이전트에 위임 — 커리큘럼 명시 원칙의 이식)

| lead(지휘관)가 직접 판단 | 에이전트(일꾼)에 위임 |
|---|---|
| **문제 정의 · 핵심 요구사항 · 우선순위** · Go/No-Go · MVP 컷 최종 확정 · 스펙 승인 | PRD **형식화** · 레퍼런스·시장 **리서치** · 역기획 분석 · 프로토타입 **구현** · 스펙 초안 · 데이터 집계 |

(스파르타 심화 모듈 verbatim 원칙 — PRINCIPLES §7-0 지휘관/일꾼 2층과 정확히 동형. 대표님 결정 사항 = 문제·범위·우선순위이고, 이 셋은 어떤 에이전트 산출물로도 대체하지 않는다.)

## 3~4. 팀 편성·장비 (상세 = [references/teams.md](references/teams.md))
- **기획팀**: `market-researcher ∥ user-researcher ∥ reverse-planner` → [lead: Sharp Problem·Go/No-Go·우선순위 확정] → `spec-writer` → `spec-reviewer` → [lead 승인] → writing-plans.
- **서비스개발팀**: AGENTS §3 코딩 편성 + `ux-builder`·`data-analyst`·스펙 추적성 계약. 모델 배정은 Team OS 라우팅.
- 양식 실물 = [references/templates.md](references/templates.md)(T1~T10) · 지식 SSOT = [domains/create/product](../../../domains/create/product/README.md).
- 범위 확정·DoD·모호성 스캔·게이트 설계·중단 판정·의존성/임계경로·추정 보정·가정리스크 원장 = [references/scope-risk.md](references/scope-risk.md).

## 5. 누적 규칙
[references/lessons.md](references/lessons.md) — 스펙 무게≠문제 크기 · 미정을 지어내지 않는다 · 60/20/20 아님 · 40% PMF 비대칭 · RAT/cupcake 국면 분리 · 콘텐츠팜 재인용 금지.
