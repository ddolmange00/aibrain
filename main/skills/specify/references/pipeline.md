# specify — L급 5단계 파이프라인 상세 (§1 ①~⑤)

> [`../SKILL.md`](../SKILL.md) 의 참조 파일. 루트는 판정·절차 골격·포인터만.

## 1. 파이프라인 (L급 — 5단계, 부트캠프 3종 통합 골격)

```
① Discovery(문제) → ② 정의·검증(가설) → ③ 명세(PRD·기능·AC·UX) → ④ MVP 컷 → ⑤ 핸드오프·런칭 계기판
        ▲ 각 단계 사이에 게이트 — 통과 못 하면 다음 단계 진입 금지(하류 오염 방지)
```

### ① Discovery — 문제부터, 솔루션은 최대한 늦게
- **문제 정의**: 5Whys 트리(증상→근본 니즈) + JTBD("고객이 고용하려는 일"). 산출 = **Sharp Problem 정의문**(좁고 날카롭게 — "너무 이른 넓은 타겟"이 최빈 실패).
- **시장·경쟁**: TAM-SAM-SOM 추정 + 경쟁 분석(기능 비교표가 아니라 **구조** 비교 — 왜 그렇게 만들었나) + **Existing Alternatives**(고객이 지금 어떻게 때우나 — 진짜 경쟁자는 고객이 생각하는 그것).
- **역기획**(기존 서비스가 벤치마크일 때): 대상 서비스의 유저플로우 복원 → PRD·KPI 역추정 → 기획 의도 분석 → 개선 가설. "남의 완성품에서 스펙을 거꾸로 꺼내는" 훈련이자 최상의 레퍼런스 수집(스파르타 프로젝트1 골격).
- **사용자**: Proto-persona + 문제 크기의 정성·정량 최소 증거(계정 수·verbatim 발언 — 티켓 수 아님). "리서치를 맹신하지 말 것 — 말보다 행동과 지갑."
- **게이트①**: Sharp Problem 1문장 + 문제 존재 증거 ≥1(실측·일화 라벨 구분) 없으면 ②로 못 감.

### ② 정의·검증 — 가설을 문서로, 최대 리스크는 실험으로
- 사업 가설 = **Lean Canvas**([T4](templates.md) — 20분·순서 없음·Chain of Beliefs 점검) 또는 방향 판정용 **PR/FAQ**(T2 — "실패할 3대 이유"까지).
- **RAT**(T5): "성공하려면 참이어야 하는 가정" 중 죽는 가정×증거 최약 1개만 최소 실험(Concierge/Wizard of Oz/랜딩). **Kill criterion을 실험 전에 확정**.
- **게이트② (Go/No-Go)**: customer·market·technical 리스크 3종이 leap-of-faith가 아닌 상태(실험 통과 or fact)여야 Go. No-Go면 §1로 회귀 또는 폐기 — 여기서 죽는 게 가장 싸다.

### ③ 명세 — PRD → 기능명세서 → AC → UX (문서 계층을 국면으로 선택)
- **PRD**(T1): 무엇을·왜. 1~2p, 4p 상한. **Non-goals 문장 필수**(AI 에이전트는 생략에서 스코프를 추론 못 한다) · 성공지표 baseline→target · 미정은 `[NEEDS CLARIFICATION]` 마커(지어내지 않는다 — PRINCIPLES 환각 금지 동형, 최대 3개).
- **기능명세서**(T3): 어떻게 동작. **이벤트 단위 10항목**(기능ID·트리거·사전조건·입력·처리·출력·예외 3~5·API·우선순위 P0~P2) + 권한 매트릭스 + 상태 전이. 한국 실무 문서 계층(요구사항정의서→기능명세서→화면정의서+IA)은 **외주·다인 팀 국면에서만** 전개 — 1인+AI 국면은 PRD+기능명세+AC로 족하다(부트캠프 현행도 PRD·유저플로우·와이어프레임으로 통합).
- **AC**: 기능마다 Given/When/Then 4종 세트(happy/failure/boundary/**non-goal guard**) — 전부 machine-checkable("빠르게"✗ → "p95 400ms"○). AI 기능이면 EARS 문법 + 평가(Eval) 시작 시점 명시.
- **UX 핸드오프**: PRD의 유저플로우 → 와이어프레임. **화면 실물·목업·폴리시는 impeccable(웹)·premium-design 스킬로 라우팅**(이 스킬은 화면마다 canonical name + 이벤트·예외 명세까지만). 정책 미결 영역은 감으로 채우지 말고 `정책 결정 후 작성` 태그로 명시적으로 비운다.
- **게이트③ (스펙 검수 — [teams.md](teams.md) spec-reviewer)**: 모호어 0(테스트 불가 문장) · 화면요소↔기능ID 100% 매핑 · 예외 커버(정상 1: 예외 3~5) · Non-goals 존재 · Open 항목 전부 담당+마감. AI 시대 PRD는 곧 **에이전트의 System Instruction**이다 — 사람이 읽고 좋은 문서가 아니라 기계가 실행해 맞는 문서인지로 검수.

### ④ MVP 컷 — 검증 국면과 출시 국면을 섞지 않는다
- **스토리맵 절단**(T6): Backbone(시간순·우선순위 없음) → Body(blue sky) → 가로 슬라이스. Release 1 = backbone 전체를 **end-to-end 관통**하는 smallest successful release.
- 빼기 판정 3문: 이 사용자가 일을 끝낼 수 있나? / 수동 워크어라운드 있나? / 조잡한 최소버전으로 쪼갤 수 있나? **스코프가 안 줄면 기능이 아니라 지원할 사람 수·문제 수를 줄인다**(Patton).
- **cupcake 판정**: v1이 v2의 기반으로만 의미 있으면 미완 — 출시 당일 그 자체로 쓸 가치. (걷는 뼈대는 출시물이 아니라 개발 전략 — writing-plans의 태스크 순서로 넘긴다.)
- **우선순위**(T7): 타임박스 커밋=MoSCoW(Must ≤60% 공수 — "없으면 프로젝트 취소?"가 판정) / 지표 있는 백로그=RICE / 마감·시장창=WSJF. 초기 제품(지표 0)에 RICE·Kano 금지.
- **게이트④**: P0 목록 = Release 1 = MoSCoW Must가 서로 일치(3장부가 어긋나면 미완). 여기서 확정된 스펙이 **writing-plans의 입력**.

### ⑤ 핸드오프·런칭 계기판
- 구현 핸드오프: 스펙 + 3-tier boundary(Always/Ask first/Never) + **end-to-end 검증 스텝**(스펙의 마지막 줄 — "체크가 없으면 'looks done'이 유일한 신호"). → [writing-plans](../../writing-plans/SKILL.md)(설계문서 RFC·구현계획) → 구현(프로젝트 `PLAN.md` + `plan/<주제>.md`).
- 런칭 전 계기판 확정(T9): Activation 조작화·지표 5개·이벤트 택소노미(어떤 행동을 어떤 이름으로 로깅하나 — 출시 후 소급 불가). 순서 = **제품 먼저(Activation·Retention) → 마케팅 → 수익화**.
- 출시 후: cohort retention + PMF 서베이(n 병기·40%는 경고 비대칭) → very-disappointed 세그먼트에서 개선 루프. AI 기능은 Eval·Trace + 드리프트 감시 추가.
