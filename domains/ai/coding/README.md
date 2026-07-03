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
- **핵심**: superpowers ~245k★(6.x = 2단계 리뷰[스펙→품질], ~2× 빠름/-50% 토큰 — 벤더본 stale, 재풀 대상) · agent-skills(Addy Osmani/Google) 품질게이트 · 안 하면 "AI 가챠".
- **근거**: github.com/obra/superpowers(v6.1.1) · github.com/addyosmani/agent-skills (A) · main/skills/_vendor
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

### Fable/Opus 정밀 운용 — effort·리터럴 지시·reasoning-echo 위험
- **정의**: 최상위 Claude(Fable5/Opus4.7+)는 effort·리터럴 지시에 민감하고, 추론 재현을 요구하면 조용히 강등된다.
- **핵심**: effort는 모델별 — **Opus4.7/4.8=코딩 xhigh 기본, Fable5=high 기본**(xhigh는 최고난도) · max는 구조화출력서 overthinking · shallow는 effort↑(프롬프트 우회 아님) · 결과+성공기준 명시가 정밀(리터럴 지시이행) · "추론을 텍스트로 재현" 요구 = reasoning_extraction 거부 → Opus4.8 **silent fallback**(구조화 thinking 읽되 재현 요구 금지).
- **근거**: Anthropic prompting-claude-fable-5 · effort docs (A · 1차출처 verbatim 검증 2026-07-03)
- **적용**: [sources/3-final/실행형](../../../sources/3-final/실행형/aibrain-harness-upgrades.md) Tier1 · PRINCIPLES §7 편입 후보

### 검증은 fresh-context 서브에이전트 (reviewer-bias 주의)
- **정의**: diff+기준만 보는 별 컨텍스트 리뷰어가 자기비판보다 우수(Anthropic 측정).
- **핵심**: 서브에이전트-refute 기본 + 중간 검증 체크포인트 · 단 "gap 찾으라"는 리뷰어는 건전해도 findings를 만든다 → **correctness·명시요구만 flag**(over-engineering 방지).
- **근거**: Anthropic best-practices · prompting-claude-fable-5 (A)
- **적용**: PRINCIPLES §7-2 적대검수 · main/agents/deep-review.js

### 컨텍스트 rot — 길이 자체가 실패축
- **정의**: 완벽 검색·유리한 배치에도 **토큰 증가만으로** 추론 정확도가 하락(Chroma, 18모델·Claude4 포함).
- **핵심**: 0.92→0.68(수백→3k토큰) · lost-in-middle U자는 context <50% 찰 때만 · "무관한 것 제거"보다 강한 규칙 = **정밀단계 전 총길이 최소화**(compact·subagent offload). 위 "CLAUDE.md 90%-context" 항목을 날카롭게 하는 상위 규칙.
- **근거**: research.trychroma.com · arXiv "Context Length Alone Hurts"(2025-10) (B)
- **적용**: PRINCIPLES §7 context 길이 임계 후보
