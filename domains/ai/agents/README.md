---
type: domain
status: active
updated: 2026-07-26
tags: [aibrain, domain, ai-agents]
parent: ai
---
# ai/agents — AI 에이전트·루프·오케스트레이션 (백과사전 표지)

> 에이전트를 **어떻게 짜고·굴리고·진화시키나**: loop engineering·자가개선·오케스트레이션·서브에이전트·에이전트 메모리·MCP. 실행 표준(정의·소환·검수) = [../../../main/agents/AGENTS.md](../../../main/agents/AGENTS.md). 여긴 이 주제의 지식·재료.

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### Loop / Graph Engineering — 프롬프트가 아니라 루프·그래프를 짜라
- **정의**: agentic 시스템을 단일 프롬프트가 아니라 **상태 있는 루프/그래프**(스케줄·발견·빌드·검증·분기·병렬)로 설계하는 사고방식.
- **핵심**:
  - 루프 요소: 자동 스케줄 · discover → build → verify · 정지조건 · 독립 검증 — aibrain PIPELINE·goal-lock·§7과 정합.
  - **2026-07-26 "Graph Engineering" 재유행**(@0xCodila·@cnemalek·@steipete): 에이전트를 그래프에 넣고 오류 자가발견·병렬 실행. 요지 = LangGraph식 상태머신과 동일 계열.
  - ⚠️ **브랜드 PDF/star 수사**는 [../coding](../coding/README.md) "Loop Engineering 브랜드 기각"과 동일 게이트 — 1차출처 불명이면 이름 말고 패턴만.
- **근거**: @oragnes·@mikenevermiss·@AYi_AInotes·@svpino·@sairahul1·@AnatoliKopadze·@0xMovez · @0xCodila·@cnemalek·@steipete(2026-07-26)
- **적용**: PRINCIPLES §5 · LangGraph 항목(아래 프레임워크 로스터) · 신규 브랜드 재조사 금지

### 에이전트 메모리 (로컬·구조화)
- **정의**: MemPalace·Memanto 등 Memory Palace 구조로 에이전트 기억을 로컬 정리하는 도구.
- **핵심**: 로컬 실행·데이터 미송출·비용 0 · 무작정 검색보다 구조화 저장이 우위(56k★) · aibrain 파일기반 memory 설계와 동형.
- **근거**: @Krongggggg·@thisguyknowsai·@0xJokker(Memanto)·@aialecs·@AI_Caffeine
- **적용**: `미적용` (aibrain memory 설계 참고 후보)

### Mixture of Agents (MoA) — 서로의 맹점 보완
- **정의**: 여러 에이전트가 각자 단일 모델에 커밋, 서로의 맹점을 교차 포착(Claude Council = 5두뇌 토론 변형).
- **핵심**: 모델마다 맹점 상이 → 다관점이 잡는다 · aibrain 적대검수 ≥2렌즈(PRINCIPLES §7-2)와 같은 원리.
- **근거**: @akshay_pachaar(Hermes MoA)·@leopardracer·@wancoro_xx(Council)
- **적용**: PRINCIPLES §7-2 적대 검수

### MCP 생태계 + skill 안전
- **정의**: Claude/Codex/Cursor의 skill/MCP 생태계 급성장.
- **핵심**: 이제 문제는 "쓸 skill 있냐"가 아니라 "안전하냐" · 설치는 Vetting Gate + 승인.
- **근거**: @AI_Caffeine·@XDevelopers(hosted X MCP)·@CopyRebeldia
- **적용**: main/agents/AGENTS.md Vetting Gate

### 다모델 오케스트레이션 (역할분담 서브에이전트)
- **정의**: 한 모델에 다 시키지 않고 orchestrator↔executor를 분리, 강모델은 기획·약모델은 실행으로 역할을 나눠 굴리는 구조.
- **핵심**: Fable/Opus=오케스트레이터·기획, Codex/Sonnet=정밀 구현 분리(비용·품질 동시) · 서브에이전트 중첩(최대 5레벨) · aibrain 서브에이전트 규율(AGENTS.md)과 정합.
- **근거**: @diegocabezas01(Fable5+Opus+Codex)·@Krongggggg(3단 크로스 루프)·@dani_avila7(nested subagents)·@0xPINK3·@cyrilXBT
- **적용**: main/agents/AGENTS.md 소환 매핑

### 하네스 진화 (모델 아닌 '껍데기'를 스스로 고침)
- **정의**: 모델 가중치는 안 건드리고 LLM을 감싸는 비모델 코드층(프롬프트·도구호출·재시도)을 에이전트가 스스로 개선.
- **핵심**: "품질은 모델이 아니라 하네스"와 동일 명제 · 코드가 스스로 빌드·테스트·수정 루프 · 함정=검증 없는 자기수정은 발산(부채증가). aibrain 품질 하네스(PRINCIPLES §7)의 근거.
- **근거**: @leafmeta(하네스 진화)·@ScottyBeamIO·@svpino
- **적용**: PRINCIPLES §7 품질 하네스

### 검증가능 목표 설계 (/goal 규율)
- **정의**: `/goal`류에 "무엇을 어떻게 검증·몇 번 재시도·언제 정지"를 담아야 에이전트가 밤새 자주(自走)해도 안 망가진다.
- **핵심**: "앱 만들어줘"식 모호 목표=야근(烂尾)의 원인 · 검증·재시도·정지조건이 목표계약의 핵심 · aibrain goal-lock / PRINCIPLES §4 목표계약과 동일 · 2026-07-26 @so_ainsight Codex `/goal` 2단 루프 재확인.
- **근거**: @so_ainsight(/goal 2단계 루프)·@gkxspace(goal 문서→skill)
- **적용**: `/goal-lock` 스킬 · PRINCIPLES §4 목표 실행 계약

### Premortem — 실패를 먼저 쓰게 하는 적대 렌즈
- **정의**: 프로젝트가 **이미 실패했다고 가정**하고 원인·리스크·약점을 강제 서술하게 하는 기법(스킬/프롬프트 형태 유통).
- **핵심**: 낙관 바이어스 차단 · aibrain 적대검수(§7-2)·thinking-models Pre-Mortem과 동형 · "6개월 뒤 실패 이유" 프레임(@_guillecasaus, 2026-07-26) = 신규 도구 불요, 검수 렌즈로 명시 호출.
- **근거**: @_guillecasaus · 기존 cc-thinking / thinking-models
- **적용**: deep-review·strategy-reviewer 렌즈 · 설계 리뷰 시 1회

### 자가성장 에이전트 / skill 자가개선 (참고·경계)
- **정의**: 스킬이 스스로 개선된다는 주장의 OSS(skillopt 등) · "자는 동안 에이전트가 돈 번다" 실험 스토리.
- **핵심**: 방향(교훈→스킬 승격)은 §5와 맞음 · ⚠️ 검증 없는 자기수정=부채 · 수익 실험($ 수치)은 생존편향·일화 → **백과에 수익 숫자 금지** · skillopt 등 설치 전 라이선스·권한 실사.
- **근거**: @oliviscusAI(skillopt 언급) · @lucas_flatwhite(Codex bounty 일화 — 수치 미등재) · @leafmeta(함정)
- **적용**: IDEA-ONLY · §5 수동 승격 유지가 기본

---
## ⭐ 에이전트 구축 프레임워크 (2026-07-12 조사 — 위 항목=패턴/원리, 여긴 구현 프레임워크로 상보)

> 대표님이 이미 Claude Code 하네스(이 aibrain 서브에이전트 체계)를 운용 중 → 그 연장으로 "코드로 에이전트 빌드". 실행 표준(7계열·소환·검수) = [../../../main/agents/AGENTS.md](../../../main/agents/AGENTS.md)는 **Claude Agent SDK로 코드화할 대상**(중복 신설 아님, 크로스링크).

### 프레임워크 로스터 (A급=실채택·성숙만)
- **정의**: 현행 에이전트 빌드 프레임워크 — 언제 각각이 맞나(마케팅 아닌 실무 기준).
- **핵심**:
  - **Claude Agent SDK**(A, `anthropics/claude-agent-sdk-python`) — 대표님 스택 직결, MCP 최심 통합. 현 하네스를 코드화하는 최소전이 경로.
  - **LangGraph**(A, `langchain-ai/langgraph`) — 프로덕션 기본값. 그래프+조건분기+체크포인트/크래시복구. "step 7 실패하면?"에 1급 답(의존성 무거움).
  - **CrewAI**(A, `crewAIInc/crewAI`) — 역할기반 멀티에이전트 빠른 프로토타입(텔레메트리 opt-out 확인).
  - **Pydantic AI**(A, `pydantic/pydantic-ai`) — 타입안전·구조화출력 단일에이전트.
  - **smolagents**(B, HF) — 오케스트레이션 없는 최속 셋업 ⚠️코드실행=sandbox(E2B/Docker) 필수.
  - OpenAI Agents SDK(A/B, GPT 종속) · MS Agent Framework(B, 신생 관망) · AutoGen→AG2(파편화 주의).
- **근거**: 각 공식 repo 실존·현행 확인(2026). MS Agent Framework GA 일자 `unverified`.
- **적용**: installed.yaml 등록 후보. 학습경로 = 하네스→①Claude Agent SDK(현 서브에이전트 코드화)→②LangGraph(상태/분기/복구)→③로컬 하이브리드.

### 핵심 패턴 (aibrain 하네스와 크로스링크)
- **정의**: 검증된 에이전트 설계 패턴 — 대부분 이미 AGENTS.md에 내재.
- **핵심**: ReAct(reason→act→observe, tool-use 기본루프) · tool-use/function-calling(능력 실체) · **reflection/self-critique**(=적대검수 [PRINCIPLES §7-2]) · multi-agent orchestration(tightly-coupled엔 해로움, 병렬 독립작업만 — AGENTS §3) · memory(단기+장기, =aibrain 파일 memory) · planning(지평 길수록 소형모델 실패 급증).
- **근거**: 다출처 컨센서스(2026).
- **적용**: AGENTS.md §2/§3/§4에 이미 물질화 — 신규가 아니라 명칭 매핑.

### 로컬 에이전트 한계 + 관측 (실측 규율)
- **정의**: M4 로컬 모델로 에이전트를 돌릴 때의 실측 한계 + eval/tracing 도구.
- **핵심**: **복리 실패가 핵심 함정** — 호출당 95%도 8스텝이면 ~66% 성공. 소형모델은 플래너 아님(tool-calling은 Qwen3 ≈14B급이 dropped-call 최저, 8B는 개발용). 규율=계획 지평 짧게·승인게이트·**하이브리드**(로컬=실행/요약, 프론티어=계획). 관측 = **Langfuse**(MIT, self-host 1순위)·Arize Phoenix(OTel, 벤더중립) · ⚠️LangSmith self-host=Enterprise 전용(클라우드 종속).
- **근거**: 로컬 LLM 벤치 다출처(2026).
- **적용**: 로컬 에이전트 설계 시 base-rate 회의(PRINCIPLES §7-3) + Langfuse 관측.
