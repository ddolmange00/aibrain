---
name: writing-plans
description: "Use when you have a spec or requirements for a multi-step task, before touching code — 스펙/요구사항이 확정된 뒤 상세 구현 계획 문서를 만들 때('구현 계획 세워줘/계획 문서로 정리해줘/다른 세션에서 그대로 실행할 수 있게 플랜 짜줘'). 산출물은 zero-context 작업자가 그대로 실행 가능한 태스크 단위 계획서(핸드오프 전제). 단순 할 일 목록 정리는 아님."
---

# Writing Plans

## Overview

Write comprehensive implementation plans assuming the engineer has zero context for our codebase and questionable taste. Document everything they need to know: which files to touch for each task, code, testing, docs they might need to check, how to test it. Give them the whole plan as bite-sized tasks. DRY. YAGNI. TDD. Frequent commits.

Assume they are a skilled developer, but know almost nothing about our toolset or problem domain. Assume they don't know good test design very well.

**Announce at start:** "I'm using the writing-plans skill to create the implementation plan."

**Context:** 격리 작업이 필요하면 Claude Code 내장 worktree 격리(EnterWorktree 또는 Agent `isolation: worktree`)를 실행 시점에 사용한다 — 별도 스킬 불요.

**Save plans to:** 프로젝트 계획 SSOT `<spec-dir>`(프로젝트 규약이 있으면 그것이 우선) — 없으면 `flow/<engine>/plan.md`([PIPELINE](../../instructions/PIPELINE.md) 규약). 분산 계획파일 생성 금지.

## 설계문서(RFC) vs 구현계획 — 먼저 어느 쪽인지 판정

둘은 독자도 목적도 다르다. 섞으면 설계 근거가 태스크 사이에 흩어지고, 실행자는 "왜 이렇게 했나"를 되묻는다.

| | **설계문서(RFC/design.md)** | **구현계획(plan.md)** |
|---|---|---|
| 답하는 질문 | *무엇을·왜 이렇게* 만드나 | *어떻게* 만드나 |
| 독자 | 결정을 검토·승인하는 사람 | zero-context 실행자 |
| 단위 | 결정(decision) | 태스크 → 스텝 |
| 언제 | 스펙 확정 **전**(선택지가 살아 있을 때) | 스펙 확정 **후** |

**설계문서 골격** — Overview → Background & Motivation(현재 상태·왜 기존 방식으론 깨지나·**고통 지점**) → Goals / Non-Goals(v1 경계) → **Key Decisions**(결정 번호를 붙여 이후 문서가 참조) → Proposed Design(모델·상태 루프·시퀀스·공식) → API/Interface Changes → Data Model Changes(ER·DDL·마이그레이션) → **Alternatives Considered** → Security & Privacy.

**Alternatives Considered는 선택이 아니라 필수**다. 검토한 대안마다 **기각 사유**를 적는다 — 이게 없으면 ①6개월 뒤 같은 대안이 "왜 이걸 안 썼지?"로 재부상하고 ②검토자가 "이건 고려했나"를 물어야 하며 ③기각 근거가 사라져 결정이 취향처럼 보인다. 형식은 `대안 → 무엇이 좋은가 → 무엇 때문에 기각`.

구현계획은 설계문서가 확정한 결정을 **전제로** 태스크 핸드오프만 담는다(아래 절들). 설계 논쟁이 계획 안에서 벌어지고 있으면 아직 설계문서 단계다.

*근거*: origin = project:가계부 `docs/design.md`(위 골격 전량 실적용 — Key Decisions 번호가 API 절에서 역참조됨) · project:coupangwings-ai `flow/codex/plan.md`(구현계획 측).

## Global Constraints 절 (계획 상단 — 태스크마다 다시 쓰지 않는 불변식)

계획 헤더의 `## Global Constraints`는 장식이 아니라 **모든 태스크의 요구사항에 암묵 포함되는 불변식** 자리다. 스펙의 값은 **verbatim 복사**(요약·의역 금지), 한 줄씩.

여기 들어가는 것 — 버전 하한·의존성 제한·네이밍/문구 규칙·플랫폼 요구에 더해, **실행자가 편의상 어길 유혹을 받는 안전 불변식**:
- 라이브·운영 자원 미접촉 (예: "현재 설치 앱의 운영 DB와 외부 API를 개발 probe에서 호출·변경하지 않는다")
- **실패를 0건·빈값으로 치환 금지** (예: "공급 실패를 공급 0건으로 치환하지 않고 에러와 실행 사유에 남긴다") — §3-O② silent fallback을 계획 단계에서 미리 봉함
- 유니버스·범위 **축소 금지** (예: "전체 시드는 사용자 추가분과 합치되 축소하지 않는다")
- 중간 등급도 **버리지 말고 저장** (예: "matched만 성공으로 쓰되 ambiguous·no_match도 저장한다")
- 사용자 작업물 보호 (예: "무관한 dirty worktree 변경을 되돌리거나 커밋하지 않는다")

*근거*: origin = project:coupangwings-ai `flow/codex/plan.md` §Global Constraints — 위 5줄이 실제 계획 상단에 고정돼 태스크 전체에 걸렸다.

## Scope Check

If the spec covers multiple independent subsystems, it should have been broken into sub-project specs during brainstorming. If it wasn't, suggest breaking this into separate plans — one per subsystem. Each plan should produce working, testable software on its own.

## File Structure

Before defining tasks, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure - but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.

This structure informs the task decomposition. Each task should produce self-contained changes that make sense independently.

## Task Right-Sizing

A task is the smallest unit that carries its own test cycle and is worth a
fresh reviewer's gate. When drawing task boundaries: fold setup,
configuration, scaffolding, and documentation steps into the task whose
deliverable needs them; split only where a reviewer could meaningfully
reject one task while approving its neighbor. Each task ends with an
independently testable deliverable.

## Bite-Sized Task Granularity

**Each step is one action (2-5 minutes):**
- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step

## Plan Document Header

**Every plan MUST start with this header:**

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** 이 계획은 `/executing-plans`(이 데크)로 태스크 단위 실행한다. Steps use checkbox (`- [ ]`) syntax for tracking. 구현 주체는 lead — 기계적 반복 작업만 `coder` 위임(AGENTS §3·PIPELINE 구현행), 서브에이전트는 탐색·검증·병렬 기계작업만.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

## Global Constraints

[The spec's project-wide requirements — version floors, dependency limits,
naming and copy rules, platform requirements — one line each, with exact
values copied verbatim from the spec. Every task's requirements implicitly
include this section.]

---
```

## Task Structure

````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

**Interfaces:**
- Consumes: [what this task uses from earlier tasks — exact signatures]
- Produces: [what later tasks rely on — exact function names, parameter
  and return types. A task's implementer sees only their own task; this
  block is how they learn the names and types neighboring tasks use.]

- [ ] **Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: Write minimal implementation**

```python
def function(input):
    return expected
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## No Placeholders

Every step must contain the actual content an engineer needs. These are **plan failures** — never write them:
- "TBD", "TODO", "implement later", "fill in details"
- "Add appropriate error handling" / "add validation" / "handle edge cases"
- "Write tests for the above" (without actual test code)
- "Similar to Task N" (repeat the code — the engineer may be reading tasks out of order)
- Steps that describe what to do without showing how (code blocks required for code steps)
- References to types, functions, or methods not defined in any task

## Remember
- Exact file paths always
- Complete code in every step — if a step changes code, show the code
- Exact commands with expected output
- DRY, YAGNI, TDD, frequent commits

## Self-Review

After writing the complete plan, look at the spec with fresh eyes and check the plan against it. This is a checklist you run yourself — not a subagent dispatch.

**1. Spec coverage:** Skim each section/requirement in the spec. Can you point to a task that implements it? List any gaps.

**2. Placeholder scan:** Search your plan for red flags — any of the patterns from the "No Placeholders" section above. Fix them.

**3. Type consistency:** Do the types, method signatures, and property names you used in later tasks match what you defined in earlier tasks? A function called `clearLayers()` in Task 3 but `clearFullLayers()` in Task 7 is a bug.

If you find issues, fix them inline. No need to re-review — just fix and move on. If you find a spec requirement with no task, add the task.

## Execution Handoff

계획 저장 후 실행 경로(이 데크 규약 — 구현은 lead·기계적 반복만 coder, 서브는 탐색·검증·병렬 기계작업만, AGENTS §3):

1. **같은 세션 실행(기본)** — `/executing-plans`로 체크포인트 배치 실행. 태스크 사이 체크포인트에서 fresh-context 서브에이전트 REFUTE(PRINCIPLES §7-2)를 끼운다.
2. **새 세션 핸드오프** — 계획 파일 경로만 전달하면 새 세션이 zero-context로 실행 가능해야 한다. 이 기준이 계획 완성도의 정의다(No Placeholders 절이 그래서 있다).

명확·저위험이면 1을 묻지 않고 진행(§7-4 능동 직진). 정책급·비가역·외부 발행만 승인 대기.
