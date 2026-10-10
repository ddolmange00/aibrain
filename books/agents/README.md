---
title: 에이전트 팀 책
summary: 팀 11개·역할 슬롯 33개와 실행 에이전트 정의 6개 — 역할마다 보는 지침과 쓰는 스킬을 링크로.
tags: [agents, teams, book]
status: active
updated: 2026-10-10
---

# 에이전트 팀 책

한 역할 페이지에는 **책임·원칙·보는 지침(링크)·쓰는 스킬(링크)** 만 있다. 지침 본문은 복제하지 않고 [지침 책](../instructions/README.md)·지식 책으로 링크하며, 스킬 이름을 누르면 [스킬 책](../skills/README.md)의 SKILL.md로 간다.

- 정본: `main/teams/role-links.v1.json` (팀·역할 슬롯·지침 참조). 팀·역할 페이지는 이 JSON에서 `scripts/build_agent_book.py`가 만든 생성물이므로 직접 고치지 말고 JSON을 고친다.
- 실행 에이전트 정의(하네스가 로드하므로 이동·수정 금지): [에이전트 정의 장](definitions/README.md).
- `assignmentStatus=unassigned`는 모델·에이전트가 아직 배정되지 않았다는 뜻이다(팀 연결 색인 참조).

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py -->
- [에이전트 정의](definitions/README.md) — 하네스가 로드하는 실행 에이전트 정의 6개의 안내 페이지(정의 파일은 이동·수정하지 않는다). (6문서)
- [팀 연결 색인](team-room/README.md) — Team Room이 읽는 role-links·resource-links·교훈 파일 규약. (2문서)
- [PM·전략](pm-strategy/README.md) — 목표·범위·단계·결정 기록. (3문서)
- [리서치](research/README.md) — 출처 조사·근거 감사. (3문서)
- [코딩](coding/README.md) — 구현·테스트 설계. (3문서)
- [독립 검수](independent-review/README.md) — 아키텍처·품질·검증 감사. (3문서)
- [시장 데이터 검증](market-data-validation/README.md) — 시장 구조·데이터 품질·백테스트 검증. (3문서)
- [UIUX 제작](uiux-production/README.md) — 디자인 리드·레퍼런스·UI 구현. (3문서)
- [시각 검증](visual-validation/README.md) — 시각 QA·렌더 비교·접근성. (3문서)
- [운영 지식](operations-knowledge/README.md) — 운영 리드·모니터·지식 스튜어드. (3문서)
- [신뢰성 운영](reliability-operations/README.md) — 장애 대응·복구 훈련. (3문서)
- [콘텐츠 편집](content-editorial/README.md) — 편집·집필·SEO. (3문서)
- [성장·수익화](growth-monetization/README.md) — 그로스·퍼널·마켓플레이스. (3문서)
<!-- toc:end -->
