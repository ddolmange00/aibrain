---
title: 핵심 무브 장
summary: 조사·발상·원인추적·안전 진단·구현계획 — 작업의 뼈대가 되는 스킬 5종.
tags: [skills, core]
status: active
updated: 2026-10-10
---

# 핵심 무브

| 하려는 일 | 스킬 |
|---|---|
| 웹·논문·GitHub·SNS를 훑어 근거를 모으고 교차검증 | [investigate](../../../main/skills/investigate/SKILL.md) |
| 아이디어·설계 선택지를 발산하고 비교 | [brainstorming](../../../main/skills/brainstorming/SKILL.md) |
| 값이 이상하거나 환경에서만 깨지는 오동작의 근본원인 | [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md) |
| 돌고 있는 봇·운영 DB를 건드리기 전 가드 | [safe-probe](../../../main/skills/safe-probe/SKILL.md) |
| 확정된 스펙을 다른 세션이 실행할 계획으로 | [writing-plans](../../../main/skills/writing-plans/SKILL.md) |

웹 검색·본문 가져오기는 `investigate`가 [외부 관리 스킬](../external/README.md)(moli)로 위임한다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [investigate](../../../main/skills/investigate/SKILL.md) — 웹·논문·GitHub·X/유튜브/레딧을 훑어 근거를 모으고 교차검증할 때(리서치·팩트체크·시장/도구 조사·'정석이 뭐냐'). 여러 소스를 봐야 하면 가벼워 보여도 이 스킬. 단일 문서 1회 확인엔…
- [brainstorming](../../../main/skills/brainstorming/SKILL.md) — 새 제품·기능·해커톤 아이디어를 낼 때, 리팩터·컴포넌트·마이그레이션의 설계 선택지를 뽑아 비교할 때('아이디어 내보자/발산하자/구조 어떻게 잡지/설계 옵션 비교'). 앵커→렌즈 발산→교배→한계극…
- [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md) — '값이 안 나와/이상해/왜 이러지', 특정 환경(CI·프로덕션)에서만 깨지는 테스트, 간헐 재현 버그 — 원인을 모르는 오동작의 근본원인을 찾아달라는 디버깅 요청. 데이터 흐름 역추적 + mtim…
- [safe-probe](../../../main/skills/safe-probe/SKILL.md) — 돌고 있는 봇·서비스·운영 DB·broker·state store·kill switch를 진단·조회·직접 호출하기 전 필수 가드('라이브인데 확인해봐/운영 DB에서 조회만/실제로 한번 호출해봐')…
- [writing-plans](../../../main/skills/writing-plans/SKILL.md) — 스펙·요구사항이 확정된 뒤, 다른 세션이 그대로 실행할 수 있는 태스크 단위 구현 계획 문서를 만들 때('구현 계획 세워줘/플랜 짜줘/계획 문서로 정리해줘'). 단순 할 일 목록은 아님.
<!-- toc:end -->
