---
name: executing-plans
description: "작성된 구현 계획 문서를 별도 세션에서 체크포인트마다 검토하며 그대로 실행할 때('이 플랜대로 실행해/계획 문서 보고 진행해'). Use when you have a written implementation plan to execute with review checkpoints."
---

# Executing Plans

> **완료 정의**: 계획의 전 태스크를 체크포인트마다 검토하며 실행하고, 검증 스텝 통과 증거와 함께 완료 보고했을 때.

## Overview

Load plan, review critically, execute all tasks, report when complete.

**Announce at start:** "I'm using the executing-plans skill to implement this plan."

**Note(이 데크 규약):** 서브에이전트가 가용해도 구현 주체는 lead다 — 기계적 반복 작업만 `coder` 위임(AGENTS §3 구현 위임 금지·PIPELINE 구현행). 서브에이전트는 태스크 간 검수 체크포인트(fresh-context REFUTE, PRINCIPLES §7-2)·탐색·병렬 기계작업에 쓴다.

## The Process

### Step 1: Load and Review Plan
1. Read plan file
2. Review critically - identify any questions or concerns about the plan
3. If concerns: Raise them with your human partner before starting
4. If no concerns: Create todos for the plan items and proceed

### Step 2: Execute Tasks

For each task:
1. Mark as in_progress
2. Follow each step exactly (plan has bite-sized steps)
3. Run verifications as specified
4. Mark as completed

### Step 3: Complete Development

After all tasks complete and verified:
- **완료 게이트**(PRINCIPLES §7-5): 검증 명령을 실제 실행하고 출력을 인용 — 인용 없는 완료 선언 = 미완료.
- **검수**: 의미 있는 변경이면 code-reviewer/deep-review 적대 검수(AGENTS §4) → CRITICAL 0 확인 후 종료.
- 커밋·푸시가 지시된 경우 `/pre-push` 파이프라인 경유.

## When to Stop and Ask for Help

**STOP executing immediately when:**
- Hit a blocker (missing dependency, test fails, instruction unclear)
- Plan has critical gaps preventing starting
- You don't understand an instruction
- Verification fails repeatedly

**Ask for clarification rather than guessing.**

## When to Revisit Earlier Steps

**Return to Review (Step 1) when:**
- Partner updates the plan based on your feedback
- Fundamental approach needs rethinking

**Don't force through blockers** - stop and ask.

## Remember
- Review plan critically first
- Follow plan steps exactly
- Don't skip verifications
- Reference skills when plan says to
- Stop when blocked, don't guess
- Never start implementation on main/master branch without explicit user consent

## Integration (이 데크)

- 계획 작성 = [`/writing-plans`](../writing-plans/SKILL.md)(이 데크 각색판)
- 격리 필요 시 = Claude Code 내장 worktree(EnterWorktree / Agent `isolation: worktree`)
- 완료 = PRINCIPLES §7-5 완료 게이트 + AGENTS §4 적대 검수 + (푸시 시) `/pre-push`
