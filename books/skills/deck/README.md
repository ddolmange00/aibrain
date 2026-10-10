---
title: 데크 운영·외부 팩 장
summary: 스킬 데크의 배포·평가 규칙과 vendor 팩 현황.
tags: [skills, deck]
status: active
updated: 2026-10-10
---

# 데크 운영·외부 팩

[스킬 데크 README](../../../main/skills/README.md)가 정본이다 — 핵심 무브·2군·승격 스킬 표, 전역 symlink vs 프로젝트 cp 사본 규칙, 트리거 실측(62문항)과 결과 품질 실측, 무브 신설 게이트. 스킬 평가 러너는 스킬이 아니라 도구다: `main/tools/skill-eval/`(`run_deck_eval.py`·`run_outcome_eval.py`).

외부 vendor 팩은 [vendor 팩 현황](vendor-packs.md).

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [main/skills — 정석 데크 (무브 하나 = 정석 파일 하나)](../../../main/skills/README.md) — 스킬 데크 규칙 — 정석 한 폴더·라우터 SKILL.md·배포 매핑·트리거와 결과 품질 실측.
- [vendor — raw 스킬 clone (git 미추적 / 인덱스 제외)](../../../main/skills/_vendor/README.md) — 외부 스킬 repo의 로컬 참고 캐시. skills.index.json은 9팩 카탈로그지만, vendor는 git 미추적이라 현재 머신에는 그중 일부만 있을 수 있다. isolation tier…
- [vendor 팩 현황](vendor-packs.md) — 승격되었거나 참고용으로 보관된 외부 스킬 팩 5종과 그 위치.
<!-- toc:end -->
