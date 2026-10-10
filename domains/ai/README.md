---
type: domain
status: active
updated: 2026-07-03
tags: [aibrain, domain, ai]
title: ai — AI (부모 도메인)
summary: AI를 만들고(coding)·쓰고(models)·에이전트로 굴리고(agents)·학습시키는(ml) 지식. 주제(재료) 도메인. 조사 방법은 ../../main/skills/investigate.
---
# ai — AI (부모 도메인)

> AI를 **만들고(coding)·쓰고(models)·에이전트로 굴리고(agents)·학습시키는(ml)** 지식. 주제(재료) 도메인. 조사 방법은 `../../main/skills/investigate`.

## 범위 / 금지
- 포함: AI 코딩·에이전트 도구(coding), 모델·API(models) 지식.
- 제외: 조사·수집 방법(→ main/skills/investigate), 실행 스킬(→ main/skills).

## 구성
- `coding/` — AI 코딩·에이전트 도구 (Claude Code·skills·루프·서브에이전트·설정) — [README](coding/README.md)
- `models/` — AI 모델·API + **로컬-우선 LLM 구축 스택**(MLX·llama.cpp·파인튜닝·RAG·"로컬 AI 회사" 아키텍처) — [README](models/README.md)
- `agents/` — AI 에이전트·오케스트레이션 + **구축 프레임워크**(Claude Agent SDK·LangGraph·CrewAI·패턴·관측) — [README](agents/README.md)
- `ml/` — **머신러닝·딥러닝·컴퓨터비전**(M4 16GB·Apple Silicon 스택·학습경로) — [README](ml/README.md) ★2026-07-12 신규

## 분류기 키
원천 분류 파이프(`sources/`)는 2026-07-03 제거 — 재구축 대기. (classifier_key: ai-coding·ai-models·ai-agents 유지)

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py -->
- [AI 에이전트](agents/README.md) — 루프·오케스트레이션·메모리·MCP·장애 관제 규율. (21문서)
- [AI 코딩](coding/README.md) — Claude Code 운용·스킬 설계·컨텍스트·검증 도구. (25문서)
- [머신러닝](ml/README.md) — ML/DL/CV 스택, RAG 설계 원리, 평가 계약. (13문서)
- [드론 다중분광 사례](ml/projects/drone-multispectral-algae/README.md) — 정답 없는 대상의 학습·평가 사례 전문. (13문서)
- [모델](models/README.md) — 모델 선택·무료 LLM API 목록. (14문서)
<!-- toc:end -->
