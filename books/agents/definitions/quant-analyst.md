---
title: quant-analyst 에이전트
summary: 퀀트 분석 전문 read-only 에이전트(ANALYZE 계열).
tags: [agents, definition]
status: active
updated: 2026-10-10
---

# quant-analyst

> 퀀트 분석 전문 read-only 에이전트(ANALYZE 계열). 팩터·시그널·지표를 실데이터로 채점·등급화하되 base-rate를 먼저 깔고 과최적화를 의심함. 종목·팩터·전략 후보를 평가·순위화할 때 소환. 구체 지표·컷오프는 프로젝트 SSOT가 공급(하드코딩 금지). Use PROACTIVELY before sizing/entry decisions.

- 정의 파일(하네스가 로드, 이동·수정 금지): [domains/invest/agents/quant-analyst.md](../../../domains/invest/agents/quant-analyst.md)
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

- [데이터 품질 분석가](../market-data-validation/data-quality-analyst.md) (market-data-validation)
