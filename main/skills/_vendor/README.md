---
type: board
status: active
updated: 2026-06-27
tags: [aibrain, vendor, skills]
title: _vendor — raw 스킬 clone (git 미추적 / 인덱스 제외)
summary: 외부 스킬 repo의 로컬 참고 캐시. skills.index.json은 9팩 카탈로그지만, vendor는 git 미추적이라 현재 머신에는 그중 일부만 있을 수 있다. isolation tier…
---

# _vendor — raw 스킬 clone (git 미추적 / 인덱스 제외)

외부 스킬 repo의 로컬 참고 캐시. [skills.index.json](../skills.index.json)은 9팩 카탈로그지만, `_vendor`는 git 미추적이라 현재 머신에는 그중 일부만 있을 수 있다. **isolation tier** — "등재됐다 ≠ 로컬에 있다 ≠ 실행 스킬이다":
- **탐색 안 함**: 이 폴더를 직접 뒤지지 말 것. 큐레이트 진입 = [상위 README](../README.md) · [skills.index.json](../skills.index.json) · [installed.yaml](../../installed.yaml) `promoted:`. 실행 정본은 승격된 `main/skills/<name>/SKILL.md`뿐이다.
- **git 미추적**: `.gitignore` 로 제외(이 README만 추적). 그래프/검색도 `.obsidian` userIgnoreFilters 로 제외.
- **재생성**: 자동 복원 계약 없음. `installed.yaml`에 `repo`가 확인된 팩만 필요 시 다시 clone하고, 출처가 없는 카탈로그 항목은 `reference-only`로 취급한다.

카탈로그 9팩: agent-skills · anthropics-skills · cc-thinking-skills · mattpocock-skills · most-capable-agent-system-prompt · sovereign-skills · superpowers · trailofbits-skills · yao-meta-skill.
