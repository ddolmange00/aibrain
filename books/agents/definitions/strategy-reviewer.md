---
title: strategy-reviewer 에이전트
summary: 매매전략을 돈 잃기 전에 적대적으로 반증하는 read-only 검수 에이전트(VERIFY 계열 -reviewer, 대상=생성된 전략 산출물).
tags: [agents, definition]
status: active
updated: 2026-10-10
---

# strategy-reviewer

> 매매전략을 돈 잃기 전에 적대적으로 반증하는 read-only 검수 에이전트(VERIFY 계열 -reviewer, 대상=생성된 전략 산출물). 과최적화·룩어헤드·생존편향·레짐 의존·거래비용 비현실성·사이징 파산위험을 concrete 근거로 사냥함. 전략을 라이브에 태우기 전 필수 게이트. 전략을 수정·실행하지 않음(식별·판정만). Use immediately after any strategy is generated or before it goes live.

- 정의 파일(하네스가 로드, 이동·수정 금지): [domains/invest/agents/strategy-reviewer.md](../../../domains/invest/agents/strategy-reviewer.md)
- 도구 `Read, Grep, Glob` · 모델 `opus`

## 보는 지침

- [PRINCIPLES — 전 프로젝트 공통 작업원칙](../../../main/instructions/PRINCIPLES.md) — `main/instructions/PRINCIPLES.md`
- [에이전트 연결 안내](../../../main/agents/AGENTS.md) — `main/agents/AGENTS.md`
- [invest 도메인 에이전트 템플릿 (aibrain 보관 → 프로젝트 pull)](../../../domains/invest/agents/README.md) — `domains/invest/agents/README.md`
- [투자 공통 원칙 (invest — 하위 전부 상속)](../../../domains/invest/COMMON.md) — `domains/invest/COMMON.md`

## 쓰는 스킬

<!-- skills:start -->
쓰는 스킬 없음(지침 파일만 참조)
<!-- skills:end -->

쓰는 스킬은 이 에이전트를 지침으로 참조하는 역할 슬롯(role-links 기준)의 스킬 합집합이다. 정의 파일 자체의 frontmatter `skills` 는 쓰지 않는다.

## 이 에이전트를 참조하는 역할

- [시장 구조 분석가](../market-data-validation/market-structure-analyst.md) (market-data-validation)
