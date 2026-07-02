---
type: instruction
status: active
updated: 2026-07-02
tags: [aibrain, agents, dispatch, orchestration]
---

# 서브에이전트 소환·분배 (DISPATCH — 언제 누굴 어떤 순서로)

> lead(메인 Claude)가 작업을 팀에 배분하는 감독 지침. 원형·tools = [ROLES.md](ROLES.md), 규율 = [DOCTRINE.md](DOCTRINE.md), 검수 = [REVIEW.md](REVIEW.md).
> 노션 노하우 "서브에이전트 지침 16~25"의 실체화 + 실프로젝트 로스터 매핑.

## 1. 소환 판단 (기본은 solo — 무분별 호출 금지)
서브에이전트는 **기본 행동이 아니다.** 아래 4경우에만 소환(노하우 #16):
- 독립적 코드 조사 · 병렬 파일 분석 · 대규모 검색 · 상호(적대) 검증
**단순 구현·수정은 lead가 직접**(#16). 소환 비용(멀티에이전트 ≈ 15× 토큰)이 흡수할 verbose 산출보다 클 때만(REVIEW).
- **구현 위임 금지**(#17·DOCTRINE §2): 서브 = 조사·분석·검증·초안·병렬 기계작업. **최종 코드는 lead.**

> canonical 5단계 흐름(자료조사→설계→구현→검수→보완)·단계별 도구·flow 산출물 = [../instructions/PIPELINE.md](../instructions/PIPELINE.md). 아래는 그 소환 관점 매핑.

## 2. 작업유형 → 팀 → 순서 (핵심 매핑)
| 작업유형 | 순서 (→ = 순차, ∥ = 병렬) | 팀/스킬 |
|---|---|---|
| **코딩(기능/수정)** | researcher(조사·영향범위) → [lead 계획] → coder(구현) → qa ∥ backtester(테스트) → **impact-class 검증자** → deep-review(고위험) | build 팀 + investigate |
| **버그 수정** | explore/researcher(재현·역추적 [root-cause-trace]) → [lead 근본원인] → coder(source 수정) → qa → deep-review | build + root-cause-trace |
| **리서치/자료조사** | web-analyst ∥ source-analyst ∥ social-analyst → fact-critic → [lead 종합] | investigate 팀 |
| **분석/점수화** | quant-analyst ∥ risk-analyst ∥ sentiment-analyst(+도메인) → [lead 통합·등급화] | analyze 팀 |
| **설계/아이디어** | ideator 렌즈 병렬(역발상∥유추∥제1원리∥사용자공감) → [lead 충돌·교배·등급화] | brainstorming |
| **글쓰기** | (검증된 파일) writer 초안 → blog-reviewer(팩트체크) → [lead·승인] | write 팀 |
| **발표/덱** | writer(산문) → present(스토리·비주얼) → [lead] | present 팀 |
| **적대 검수** | deep-review 하니스(Attack∥→Refute→Completeness) + 고위험 `<indep-model>` | REVIEW |
> 모든 순서의 `[lead ...]` = 메인이 통합·최종판단·구현(#25). 구현 단계는 lead 또는 coder(maker), 그 외는 read-only.

## 3. impact-class → 검증자 라우팅 (프로젝트가 매핑)
변경 유형별 어느 검증 에이전트를 발동할지 프로젝트가 SSOT로. 예: `risk/safety`→safety-verifier, `signal/quant`·`learning-loop`→quant-verifier(REVIEW §5·§4 review_priority).

## 4. 병렬 규칙
- **개수 3~5 제한**(#22) — 불필요한 병렬은 컨텍스트 품질 저하.
- **범위 분리, 중복 조사 금지**(#23) — 각 조사원 범위를 명확·비겹침으로.
- **동일 파일 동시 수정 금지**(#18) — 충돌 가능하면 lead가 순차. 병렬은 조사/읽기 또는 worktree 격리 시만.
- **역할 명확화**(#21) — ❌"이거 조사해봐" → ⭕"OrderManager 진입점·호출경로만".
- **병렬 적극 활용**(#20): 구조분석·호출체인·사용처·의존성·버그위치·테스트탐색.

## 5. 소환 방법 (mechanics) — 에이전트는 2층
Claude Code 서브에이전트 = 마크다운(frontmatter: name·description·tools·model + 본문). 두 위치:
| 층 | 위치 | 범위 | 용도 |
|---|---|---|---|
| **전역** | `~/.claude/agents/<name>.md` | **모든 프로젝트에서 소환** | 주제 무관 범용(researcher·code-reviewer·verifier 등) |
| **프로젝트** | `<project>/.claude/agents/<name>.md` | 그 프로젝트만 | 도메인 특화(safety-verifier·quant-verifier 등) |
> 이름 충돌 시 **프로젝트가 전역을 오버라이드.** aibrain `main/agents/`= **SSOT**(규율·원형·로스터). 전역/프로젝트 에이전트는 이 SSOT를 본문에서 참조하는 얇은 래퍼(내용 중복 0).

- **검수자 모델 하한(상향 수렴 장치)**: 검수류(code-reviewer·test-auditor·verifier)는 frontmatter `model: opus` **하한 고정** — 세션이 하위 모델이어도 검수 품질이 세션 모델을 따라 내려가지 않는다. 세션 모델이 하한보다 높으면(예: Fable) lead가 Agent 호출 시 `model` 파라미터로 상향(호출값 > frontmatter). **검수자 모델 < 세션 모델 금지.** 조사류(researcher 등 넓이 작업)는 `inherit` 유지.

- **임시 spawn**(대부분): `Agent(subagent_type=general-purpose 또는 Explore)` + 프롬프트 임베드 — `이 작업: main/agents/DOCTRINE.md 규율 + ROLES.md §<역할>을 따른다(먼저 읽어라).` + **사실만 전달**(결론 주입 금지).
- **코드화 에이전트**(반복 패턴 관측 시만·과설계 회피): 범용이면 **전역**(`~/.claude/agents/`), 도메인 특화면 **프로젝트**(`.claude/agents/`). frontmatter `tools`로 read-only 구조강제.
- **결과는 후보**(#19·#24): lead가 실코드 대조 후 채택. 서브는 설계변경 제안 가능, 결정 불가.
