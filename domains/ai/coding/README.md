---
type: domain
status: active
updated: 2026-09-13
tags: [aibrain, domain, ai-coding]
parent: ai
title: ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)
summary: Claude Code·skills·루프·서브에이전트·설정/구조 — AI 코딩·에이전트 도구 지식.
---
# ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)

> Claude Code·skills·루프·서브에이전트·설정/구조 (좋아요 최다 도메인). 실행 스킬 본진 = [../../../main/skills/](../../../main/skills/README.md).

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** AI 코딩 도구 지식은 네 갈래다. 운용 규율(CLAUDE.md 4-rule, Skill 위생, Fable/Opus 정밀 운용, 컨텍스트 rot, fresh-context 검증, 환각 방지 grounding)이 첫째, 스킬·하네스 설계(superpowers, 스킬 설계 3원칙, 하네스 자동화·커리큘럼, 에이전트 루프 운용)가 둘째, 코드 그래프·MCP 로스터·배포·수집 같은 도구 지도가 셋째, 판정 기준(시니어 엔지니어링 11종)이 넷째다. 도구 항목 상당수는 미설치 참고이며 설치는 승인 뒤에만 한다. 비등재·게이트 판정은 좋아요 관찰 항목에 모아 둔다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [시니어 엔지니어링 판정 기준 11종](01-시니어-엔지니어링-판정-기준-11종.md) — "코드·설계를 무엇으로 합격/불합격 판정하나"의 조건→결정→수치 판정표. 이 README(에이전트 운용 도구·규율)와 축이 다르다.
- [CLAUDE.md 4-rule baseline (컨텍스트가 실수의 90%)](02-claude-md-4-rule-baseline.md) — Karpathy — "Claude 실수의 90%는 약한 모델이 아니라 빠진 컨텍스트에서 온다."
- [superpowers / agent-skills — 시니어 작업순서 주입 스킬](03-superpowers-agent-skills.md) — 요건정의→계획→TDD→서브에이전트 자가검토를 에이전트에 심는 오픈소스 스킬팩.
- [cc-thinking-skills — 39 비판적 사고 모델](04-cc-thinking-skills.md) — 지표·확률·리스크·근본원인에 사고 프레임워크를 라우팅하는 스킬 세트.
- [Skill 위생 — 전역 말고 프로젝트별로](05-skill-위생.md) — 스킬을 전역에 잔뜩 깔지 말고 현 프로젝트에 필요한 것만 연결.
- [Fable/Opus 정밀 운용 — effort·리터럴 지시·reasoning-echo 위험](06-fable-opus-정밀-운용.md) — 최상위 Claude(현행 = Claude 5 세대: Fable 5·Opus 5·Sonnet 5)는 effort·리터럴 지시에 민감하고, 추론 재현을 요구하면 조용히 강등된다.
- [검증은 fresh-context 서브에이전트 (reviewer-bias 주의)](07-검증은-fresh-context-서브에이전트.md) — diff+기준만 보는 별 컨텍스트 리뷰어가 자기비판보다 우수(Anthropic 측정).
- [환각 방지 grounding — 측정된 기법 3종](08-환각-방지-grounding.md) — 환각은 "주의"가 아니라 grounding 절차로 막는다(Anthropic·연구 측정 기법).
- [Anthropic 리터럴 운용 블록 (원문 — 패러프레이즈 금지)](09-anthropic-리터럴-운용-블록.md) — Anthropic이 측정해 verbatim 효과를 확인한 프롬프트 블록.
- [에이전트 루프 운용 — 실질 vs 'Loop Engineering' 브랜드](10-에이전트-루프-운용-실질-vs-loop-engineering-브랜드.md) — "프롬프트 대신 루프를 설계한다" 흐름 — plan→build→judge 순환·정지조건·메모리·서브에이전트 분업.
- [컨텍스트 rot — 길이 자체가 실패축](11-컨텍스트-rot-길이-자체가-실패축.md) — 완벽 검색·유리한 배치에도 토큰 증가만으로 추론 정확도가 하락(Chroma, 18모델·Claude4 포함).
- [위생 감사 축 — 적대 검수와 상보 (tech-debt 레시피)](12-위생-감사-축-적대-검수와-상보.md) — 적대검수(정합성·money-loss)와 별개로 dead code·의존성 취약·doc drift·순환의존을 툴로 인벤토리하는 위생 감사 축.
- [하네스 자동화 아이디어 3종 (instinct 학습·strategic-compact·planner 노드)](13-하네스-자동화-아이디어-3종.md) — 2026-07-11 좋아요 배치에서 걸러낸 자가발전 루프(§5)·리서치 하네스 개선 아이디어.
- [하네스 엔지니어링 커리큘럼 (무료 입문 자료 지도)](14-하네스-엔지니어링-커리큘럼.md) — "모델이 아니라 껍데기(도구·메모리·정지·검증)"를 설계하는 입문 자료 묶음 — 강의 사이트·위키·실전 노트.
- [Agent-Reach — 에이전트 웹/소셜 수집 라우터 (재확인)](15-agent-reach.md) — AI 에이전트가 X·GitHub·YouTube·웹·RSS 등을 CLI로 긁는 멀티 백엔드 라우터(이미 설치·investigate 배선).
- [DeepSeek Harness (dsh) — "Everything is a Plugin" (도구, 미설치 · 공식 확인됨)](16-deepseek-harness.md) — DeepSeek 공식 오픈소스 에이전트 하니스 — deepseek-ai/deepseek-harness(MIT·TypeScript·2026-08-13 공개, gh api로 공식 조직 확인). 로컬…
- [코드 그래프 컨텍스트 도구 — Graft · graphify (도구, 미설치)](17-코드-그래프-컨텍스트-도구-graft-graphify.md) — 에이전트가 매 태스크마다 리포를 재탐독하는 "매번 첫 출근" 문제를 코드 그래프 사전 구축으로 줄이는 도구 2종.
- [코드 의미 그래프 / 토큰 절감 도구 (참고 로스터)](18-코드-의미-그래프-토큰-절감-도구.md) — 코드·문서를 그래프로 올려 탐색 토큰을 줄이는 OSS 군(CodeGraph·Graphify·headroom 등 — 리스트클 반복).
- [OpenShip — 셀프호스트 배포 자동화 (B 후보)](19-openship.md) — 레포 연결 후 스택 인식·자체 서버 배포·브랜치 프리뷰를 노리는 오픈소스 배포기(트윗 주장).
- [스킬 설계 3원칙 — 짧은 description · 구체 트리거 · 라우터형 루트 (OpenAI 1차 문서, 2026-09-13)](20-스킬-설계-3원칙-짧은-description-구체-트리거-라우터형-루트.md) — 스킬이 "안 걸리거나·엉뚱하게 걸리거나·읽고도 못 쓰는" 세 실패를 막는 설계 규칙(OpenAI "Rethinking skills and prompts for GPT-6 Astra" 원문 대조 —…
- [지식관리·문헌 도구 — llm_wiki · PapersGPT(Zotero MCP) · awesome-rss-feeds (도구, 미설치)](21-지식관리-문헌-도구-llm-wiki-papersgpt-awesome.md) — 읽을거리를 "쌓이기만 하는 PDF"에서 "질의 가능한 근거층"으로 바꾸는 로컬 우선 도구 3종 + 방법론 교과서.
- [MCP 서버 로스터 (2026-08 커뮤니티 선호 10종 — 참고)](22-mcp-서버-로스터.md) — 에이전트에 붙여 쓰는 MCP 서버 중 반복 추천되는 것.
- [출력 절제·한국어 품질 플러그인 — i-have-adhd · fluent-korean (참고)](23-출력-절제-한국어-품질-플러그인-i-have-adhd-fluent.md) — 에이전트 응답 형식을 바꾸는 소형 스킬/output-style 2종.
- [AI 코딩 — 2026-09-13 좋아요 관찰 (비등재·게이트)](24-2026-09-13-좋아요-관찰.md) — 2026-09-13 좋아요 관찰 중 비등재·게이트 판정 모음 — Ponytail·vibe-coding 템플릿·약관 경계 reject 목록.
- [ai/coding — 시니어 엔지니어링 판정 기준 (조건 → 결정 → 수치)](engineering-judgment.md) — 코드·설계를 무엇으로 판정하는가 — 시니어 엔지니어링 판정 기준 11종(coding·independent-review 팀 대상).
<!-- toc:end -->
