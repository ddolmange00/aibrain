---
type: domain
status: active
updated: 2026-07-03
tags: [aibrain, domain, ai-agents]
parent: ai
---
# ai/agents — AI 에이전트·루프·오케스트레이션 (백과사전 표지)

> 에이전트를 **어떻게 짜고·굴리고·진화시키나**: loop engineering·자가개선·오케스트레이션·서브에이전트·에이전트 메모리·MCP. 실행 표준(정의·소환·검수) = [../../../main/agents/AGENTS.md](../../../main/agents/AGENTS.md). 여긴 이 주제의 지식·재료.

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### Loop Engineering — 프롬프트가 아니라 루프를 짜라
- **정의**: Anthropic 엔지니어가 공개한 agentic 루프 프레임워크(11p PDF).
- **핵심**: Schedule→Discover→Build→Verify 루프 · 매번 프롬프트하지 말고 자동 프롬프트하는 시스템을 구축 · aibrain 자가발전 루프(PRINCIPLES §5)와 정합.
- **근거**: @oragnes·@mikenevermiss·@AYi_AInotes·@svpino·@sairahul1·@AnatoliKopadze·@0xMovez (B)
- **적용**: `미적용` (PRINCIPLES §5 자가발전 루프 참조)

### 에이전트 메모리 (로컬·구조화)
- **정의**: MemPalace·Memanto 등 Memory Palace 구조로 에이전트 기억을 로컬 정리하는 도구.
- **핵심**: 로컬 실행·데이터 미송출·비용 0 · 무작정 검색보다 구조화 저장이 우위(56k★) · aibrain 파일기반 memory 설계와 동형.
- **근거**: @Krongggggg·@thisguyknowsai·@0xJokker(Memanto)·@aialecs·@AI_Caffeine (B)
- **적용**: `미적용` (aibrain memory 설계 참고 후보)

### Mixture of Agents (MoA) — 서로의 맹점 보완
- **정의**: 여러 에이전트가 각자 단일 모델에 커밋, 서로의 맹점을 교차 포착(Claude Council = 5두뇌 토론 변형).
- **핵심**: 모델마다 맹점 상이 → 다관점이 잡는다 · aibrain 적대검수 ≥2렌즈(PRINCIPLES §7-2)와 같은 원리.
- **근거**: @akshay_pachaar(Hermes MoA)·@leopardracer·@wancoro_xx(Council) (B)
- **적용**: PRINCIPLES §7-2 적대 검수

### MCP 생태계 + skill 안전
- **정의**: Claude/Codex/Cursor의 skill/MCP 생태계 급성장.
- **핵심**: 이제 문제는 "쓸 skill 있냐"가 아니라 "안전하냐" · 설치는 Vetting Gate + 승인.
- **근거**: @AI_Caffeine·@XDevelopers(hosted X MCP)·@CopyRebeldia (B)
- **적용**: main/agents/AGENTS.md Vetting Gate

### 다모델 오케스트레이션 (역할분담 서브에이전트)
- **정의**: 한 모델에 다 시키지 않고 orchestrator↔executor를 분리, 강모델은 기획·약모델은 실행으로 역할을 나눠 굴리는 구조.
- **핵심**: Fable/Opus=오케스트레이터·기획, Codex/Sonnet=정밀 구현 분리(비용·품질 동시) · 서브에이전트 중첩(최대 5레벨) · aibrain 서브에이전트 규율(AGENTS.md)과 정합.
- **근거**: @diegocabezas01(Fable5+Opus+Codex)·@Krongggggg(3단 크로스 루프)·@dani_avila7(nested subagents)·@0xPINK3·@cyrilXBT (B)
- **적용**: main/agents/AGENTS.md 소환 매핑

### 하네스 진화 (모델 아닌 '껍데기'를 스스로 고침)
- **정의**: 모델 가중치는 안 건드리고 LLM을 감싸는 비모델 코드층(프롬프트·도구호출·재시도)을 에이전트가 스스로 개선.
- **핵심**: "품질은 모델이 아니라 하네스"와 동일 명제 · 코드가 스스로 빌드·테스트·수정 루프 · 함정=검증 없는 자기수정은 발산(부채증가). aibrain 품질 하네스(PRINCIPLES §7)의 근거.
- **근거**: @leafmeta(하네스 진화)·@ScottyBeamIO·@svpino (B)
- **적용**: PRINCIPLES §7 품질 하네스

### 검증가능 목표 설계 (/goal 규율)
- **정의**: `/goal`류에 "무엇을 어떻게 검증·몇 번 재시도·언제 정지"를 담아야 에이전트가 밤새 자주(自走)해도 안 망가진다.
- **핵심**: "앱 만들어줘"식 모호 목표=야근(烂尾)의 원인 · 검증·재시도·정지조건이 목표계약의 핵심 · aibrain goal-lock / PRINCIPLES §4 목표계약과 동일.
- **근거**: @so_ainsight(/goal 2단계 루프)·@gkxspace(goal 문서→skill) (B)
- **적용**: `/goal-lock` 스킬 · PRINCIPLES §4 목표 실행 계약

## 3축
- `material/` — 원천 착지 + 큐레이션 로그: [from-likes.md](material/from-likes.md)(loop-engineering·harness·self-evolving·MCP 사례).
- `ideas/` — 미적용 아이디어(예: aibrain 에이전트 팀에 self-improving loop 접목).
- `projects/` — 적용사례 (생기면 생성).
- `README.md`(이 파일) — 핵심 표지.

## 분류기 키
classifier_key=`ai-agents` → 이 폴더 material. (원천 분류 파이프 `sources/`는 2026-07-03 제거 — 재구축 대기.)
