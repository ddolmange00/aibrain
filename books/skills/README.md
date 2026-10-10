---
title: 스킬 책
summary: 스킬 전부를 분류별 장에 모은 책 — 스킬 이름을 누르면 SKILL.md로 간다.
tags: [skills, book]
status: active
updated: 2026-10-10
---

# 스킬 책

스킬 폴더는 원래 자리에 둔다(하네스가 `~/.claude/skills/<이름>` junction으로 로드한다). 이 책은 **위치를 옮기지 않고 소속만 정의**한다 — `SKILL.md`가 있는 폴더는 스킬 책에만 속하고, 지식 책(창작·AI)의 문서 수에 세지 않는다. 예: `domains/create/web/skills/*`는 창작 책이 아니라 이 책의 "디자인·UI" 장 소속이다.

배포 원칙·트리거 실측·무브 신설 게이트는 [스킬 데크 README](../../main/skills/README.md)가 정본이다. 어느 에이전트가 어느 스킬을 쓰는지는 [에이전트 팀 책](../agents/README.md)에서 반대 방향으로 따라간다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py -->
- [핵심 무브](core-moves/README.md) — 조사·발상·원인추적·안전 진단·구현계획 — 작업의 뼈대가 되는 스킬. (5문서)
- [산출물 정석](deliverables/README.md) — 분석·명세·글쓰기·발표자료를 만드는 스킬. (4문서)
- [검증·사고](verification/README.md) — 검수 finding 판정, 동류 버그 사냥, 사고 프레임워크. (3문서)
- [디자인·UI](design-ui/README.md) — 웹·앱 UI와 모션 스킬, 코드 모션 영상(motion-video). 스킬 폴더는 domains/create/web/skills·domains/create/video/skills 에 있고 지식 칸(창작)에는 속하지 않는다. (7문서)
- [외부 관리 스킬](external/README.md) — ~/.claude/skills 에 직접 설치된 웹·플랫폼 조사 스킬(database 밖) — 안내 페이지. (5문서)
- [데크 운영·외부 팩](deck/README.md) — 스킬 데크의 배포·평가 규칙과 vendor 팩 현황. (3문서)
<!-- toc:end -->
