---
title: 에이전트 정의 장
summary: 하네스가 로드하는 실행 에이전트 6개 — researcher·code-reviewer·test-auditor와 invest 템플릿 3종.
tags: [agents, definition]
status: active
updated: 2026-10-10
---

# 에이전트 정의

`main/agents/*.md`(전역 배포 사본은 `~/.claude/agents/`)와 `domains/invest/agents/*.md`(매매 프로젝트가 pull 하는 템플릿)를 가리킨다. 정의 파일의 frontmatter는 하네스가 읽으므로 이 책에서 바꾸지 않는다 — **보는 지침·쓰는 스킬은 이 장의 안내 페이지가 가진다.**

공통 규율·모델 선택·검수 금지사항은 [PRINCIPLES](../../../main/instructions/PRINCIPLES.md), 역할 파일의 권한 규칙은 [에이전트 연결 안내](../../../main/agents/AGENTS.md). invest 템플릿의 보관 정책(전역 배포 금지·프로젝트 pull)은 [invest 에이전트 README](../../../domains/invest/agents/README.md).

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [code-reviewer 에이전트](code-reviewer.md) — 코드 정확성·계약·연결 누락을 확인하는 읽기 전용 검수 역할.
- [onchain-analyst 에이전트](onchain-analyst.md) — 온체인 데이터 해석 전문 read-only 에이전트(ANALYZE 계열·크립토 전용).
- [quant-analyst 에이전트](quant-analyst.md) — 퀀트 분석 전문 read-only 에이전트(ANALYZE 계열).
- [researcher 에이전트](researcher.md) — 코드·데이터·현재 실행 연결을 조사하는 읽기 전용 역할.
- [strategy-reviewer 에이전트](strategy-reviewer.md) — 매매전략을 돈 잃기 전에 적대적으로 반증하는 read-only 검수 에이전트(VERIFY 계열 -reviewer, 대상=생성된 전략 산출물).
- [test-auditor 에이전트](test-auditor.md) — 기존 테스트가 실제 동작 계약을 검증하는지 확인하는 읽기 전용 역할.
<!-- toc:end -->
