---
type: domain
status: active
updated: 2026-07-03
tags: [aibrain, domain, ai-coding]
parent: ai
---
# ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)

> Claude Code·skills·루프·서브에이전트·설정/구조 (좋아요 최다 도메인). 실행 스킬 본진 = [../../../main/skills/](../../../main/skills/README.md).

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### CLAUDE.md 4-rule baseline (컨텍스트가 실수의 90%)
- **정의**: Karpathy — "Claude 실수의 90%는 약한 모델이 아니라 빠진 컨텍스트에서 온다."
- **핵심**: CLAUDE.md 없으면 실수율 41% · 4-rule baseline 11% · 잘 짜면 3%. 세팅이 결과의 8할.
- **근거**: @sairahul1 · @mikenevermiss(90k★ CLAUDE.md) (B)
- **적용**: 전 프로젝트 CLAUDE.md 상속 구조(PRINCIPLES @import)

### superpowers / agent-skills — 시니어 작업순서 주입 스킬
- **정의**: 요건정의→계획→TDD→서브에이전트 자가검토를 에이전트에 심는 오픈소스 스킬팩.
- **핵심**: superpowers 227k★ · agent-skills(Addy Osmani/Google) 품질게이트 · 안 하면 "AI 가챠".
- **근거**: github.com/obra/superpowers · github.com/addyosmani/agent-skills (A) · main/skills/_vendor
- **적용**: main/skills/_vendor (승격 인덱스 = [../../../main/skills/README.md](../../../main/skills/README.md))

### cc-thinking-skills — 39 비판적 사고 모델
- **정의**: 지표·확률·리스크·근본원인에 사고 프레임워크를 라우팅하는 스킬 세트.
- **핵심**: base-rate 먼저 · margin-of-safety · via-negativa · reversibility. PRINCIPLES §7-3 라우팅과 정합.
- **근거**: github.com/tjboudreaux/cc-thinking-skills (A)
- **적용**: main/skills/_vendor + PRINCIPLES §7-3

### Skill 위생 — 전역 말고 프로젝트별로
- **정의**: 스킬을 전역에 잔뜩 깔지 말고 현 프로젝트에 필요한 것만 연결.
- **핵심**: 에이전트 컨텍스트 창 한정 · 공개 skill 안전성 검증 필요.
- **근거**: @AI_Caffeine (B)
- **적용**: main/agents/AGENTS.md Vetting Gate

## 3축
- `material/` — 원천 착지 + 큐레이션 로그: [from-likes.md](material/from-likes.md)(A/B/C 등급, 최다 유입).
- `ideas/` — 미적용 아이디어 (생기면 생성).
- `projects/` — 적용사례 (생기면 생성).
- `README.md`(이 파일) — 핵심 표지.

## 분류기 키
classifier_key=`ai-coding` → 이 폴더 material. (원천 분류 파이프 `sources/`는 2026-07-03 제거 — 재구축 대기.)
