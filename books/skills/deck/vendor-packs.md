---
title: vendor 팩 현황
summary: 승격되었거나 참고용으로 보관된 외부 스킬 팩 5종과 그 위치.
tags: [skills, vendor]
status: active
updated: 2026-10-10
---

# vendor 팩 현황

`main/skills/_vendor/`는 git 미추적 참고 캐시이고 실행 정본이 아니다([_vendor README](../../../main/skills/_vendor/README.md)). 승격된 것만 `main/skills/<이름>/`에 실행 스킬로 있다. 기록의 정본은 [installed.yaml 안내](../../mcp/install-record/installed-yaml.md)가 가리키는 `main/installed.yaml`의 `promoted:` 절이다.

| 팩 | 스킬 수 | 승격된 스킬 |
|---|---|---|
| superpowers | 14 | [writing-plans](../../../main/skills/writing-plans/SKILL.md) |
| cc-thinking-skills | 39 | [thinking-models](../../../main/skills/thinking-models/SKILL.md)가 38종 라우터로 흡수 |
| trailofbits-skills | 7 | [fp-check](../../../main/skills/fp-check/SKILL.md), [variant-analysis](../../../main/skills/variant-analysis/SKILL.md) (스킬 본체만) |
| anthropics-skills | 2 | 공식 참고본 — skill-creator는 내장 `anthropic-skills:skill-creator` 사용 |
| agent-skills | 3 | doubt-driven·observability·security (crypto 사본에서 회수) |
