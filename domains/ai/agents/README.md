---
type: domain
status: active
updated: 2026-09-15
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
- **핵심**:
  - 로컬 실행·데이터 미송출·비용 0 · 무작정 검색보다 구조화 저장이 우위(56k★) · aibrain 파일기반 memory 설계와 동형.
  - **2026-09-13 배치 — 메모리 3계열 추가**: ①**OpenViking**(`volcengine/OpenViking`, AGPL-3.0, 36.8k★ — "자가진화 컨텍스트 DB": 메모리·지식·리소스를 한 저장소로) — 트윗 주장 "대화 기억 정확도 57→80%·입력 토큰 −91%"는 벤더 벤치, **미검증**. AGPL이라 제품 내장 시 라이선스 주의. ②**scope-recall-hermes**(`410979729/scope-recall-hermes`, MIT) — **SQLite 진실 + LanceDB 의미검색 + 하이브리드 재순위 + 스코프 경계**(프로젝트 밖 기억을 끌어오지 않음). aibrain memory(파일)·intake.sqlite(색인)의 2층 구조와 동형 — "스코프 경계"가 우리에 없는 부분. ③**지식그래프 메모리 5단계**(@nicos_ai — "Anthropic 시니어 엔지니어 12p PDF" 출처 `미확인`): Extract(소형 모델이 문서당 1회 S-P-O 트리플 추출, Pydantic 스키마가 유일한 스펙) → Resolve(중형 모델이 설명 문맥으로 동일 개체 병합) → Assemble(정규 노드·타입 엣지·**트리플마다 provenance**) → Query(부분그래프 직렬화, 답마다 엣지 인용) → Repeat(새 문서는 같은 파이프로 **기존 그래프에 병합, 재구축 아님**). 같은 결론을 @antpalkin(kimi 에이전트 스웜 — 300 에이전트 산출을 "문서 더미"가 아니라 자산·지갑을 노드로 한 **하나의 그래프**로 남기고 다음 실행이 같은 그래프에 누적)이 독립 서술 → 교차 수렴. 우리 적용점 = Team OS 아카이브가 "보고서 파일"로 끝나는 지점(실행 계획 §E).
  - **Obsidian Mind**(@Huahuazo, 2026-08-16): 자기조직화 Obsidian 볼트를 코딩 에이전트(Claude Code·Codex CLI·Gemini CLI) 장기 기억으로 — 세션 시작 시 목표/프로젝트/결정 컨텍스트 자동 로드, 종료 시 노트·인덱스 자가 갱신(standup·dump·wrap-up 명령), 크로스 리포 참조. **aibrain(Obsidian 볼트+memory) 운영과 동형 — 설계 대조 참고 1순위.**
- **근거**: @Krongggggg·@thisguyknowsai·@0xJokker(Memanto)·@aialecs·@AI_Caffeine · @Huahuazo(2026-08-16) · @moneynena·@GitTrend0x·@nicos_ai·@antpalkin(2026-09-13 배치, 리포는 gh api 확인)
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
- **핵심**: "품질은 모델이 아니라 하네스"와 동일 명제 · 코드가 스스로 빌드·테스트·수정 루프 · 함정=검증 없는 자기수정은 발산(부채증가). aibrain 품질 하네스(PRINCIPLES §7)의 근거. · 2026-08-16 재확인(@gippp69): 신뢰성 구성요소 = stopping rules·tools·memory·recovery·permissions·verification, 파이프라인 = task→loop→tools→memory→recovery→verifier→done — "좋은 모델=똑똑, 좋은 하네스=감시 없이 켜둘 만큼 안전"(인용 사례 수치는 미검증).
- **근거**: @leafmeta(하네스 진화)·@ScottyBeamIO·@svpino · @gippp69(2026-08-16)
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

### 트레이딩 에이전트 규율 — 자가치유 5원칙 + intelligence tax (2026-08-16)
- **정의**: LLM 트레이딩 에이전트를 안전·경제적으로 굴리는 설계 규율 2건.
- **핵심**:
  - **자가치유 루프 5원칙**(@antpalkin): ①시도당 비용 0(테스트가 유료면 첫 아이디어를 방어하게 됨) ②**kill switch는 코드에**(프롬프트는 요청일 뿐 강제 불가 — PRINCIPLES §7-3 안전 불변식과 정합) ③작성자 아닌 다른 주체가 채점(동일 모델=동일 맹점 — §7-2 모델독립 검수와 동형) ④실패를 시장 맥락과 함께 저장("crash에서 실패, bull에서 유지"가 연구자산) ⑤재시작 말고 재작성.
  - **계층 분리 + 외부 검증 가능한 kill switch**(@RohOnChain·@antpalkin, 2026-09-09 — 수익·건수 수치는 전부 폐기, 구조만): ①데이터 계층(피드별 병렬) → ②**모니터링 계층이 추론 전에 후보를 걸러** 추론 비용을 줄임(트윗 주장 −70%, 미검증 — 원리는 타당: 비싼 모델은 통과 후보에만) → ③추론 계층(가설 생성·백테스트·유의성 검증 **3역할 분리**) → ④오케스트레이션(자연어 라우팅) → ⑤집행 계층 = **리스크 봇은 협상 권한 0**(드로다운 임계 초과 시 전량 청산, 어떤 봇도 못 막음) → ⑥출력(승인 전략 배포+알림에 Sharpe·DD·윈도우·Kelly 사이즈 동봉). 원칙 2줄 = **"어떤 봇도 자기 산출을 채점하지 않는다"** · **"모든 kill switch는 봇 자신의 주장이 아닌 다른 것으로 점검 가능해야 한다"**. 6-에이전트 깔때기(@antpalkin: 탐지→검증→사이징→한계→원장→**거부권 게이트**; 아이디어 대부분을 죽이는 것이 데스크의 존재 이유 · 진입은 사전 작성한 사다리 주문) — 위 자가치유 5원칙 ③과 §7-2 독립검수의 트레이딩판. 우리 Team OS의 "제작자≠검수자" 원칙과 동일 뿌리 → 봇 성과 보고에 "누가 채점했나" 열이 없으면 미완.
  - **intelligence tax**(@RitOnchain, TradeLens 소개): 에이전트의 사고·뉴스 열람·툴 호출 토큰 비용 + 거래당 슬리피지·수수료를 총수익이 아닌 **순효과**로 감사 — timing effect가 dynamic costs를 엄격히 상회할 때만 생존. gross equity curve 신뢰 금지. (University of Tokyo 발표 주장 — 서지 미확인.)
- **근거**: @antpalkin·@RitOnchain (2026-08-16 X likes) · @RohOnChain·@antpalkin(2026-09-13 배치 — 아키텍처 서술만, 수치 폐기)
- **적용**: CRYPTO/STOCKBOT 에이전트 설계 리뷰 렌즈 · 봇 성과 보고에 토큰·수수료 순효과 열 추가 후보.

### 격리 실행환경 — Alibaba OpenSandbox (도구, 미설치)
- **정의**: AI 에이전트용 격리 실행환경(코드 실행·웹 브라우징·데스크톱 제어) 오픈소스.
- **핵심**: Claude Code/Cursor/Codex/Gemini CLI 구동 · SDK 5개 언어 · Docker+K8s, gVisor/Kata/Firecracker 격리 · Credential Vault · MCP server 내장 · Apache 2.0 무료. star·트렌딩 수치는 미검증.
- **근거**: @UnTalNixon_exe (2026-08-16 X likes)
- **적용**: `미적용` — 에이전트 sandbox 필요 시 Vetting Gate 후보(smolagents sandbox 요건과 연결).

### LLM 출력 계약 (LLM=advisor, 결정권자 아님 — 라이브 검증됨)
- **정의**: LLM이 실세계 행동(주문·배포·삭제 등)에 관여하는 시스템에서, 모델 출력을 **제안(advice)으로만 받고 실행권은 결정론적 코드가 쥐는** 계약. 프롬프트가 아니라 파서·enum·게이트가 강제한다.
- **핵심**:
  - **명시 스키마 파싱** — 자유 텍스트를 읽지 않는다. 출력은 선언된 스키마로만 파싱한다.
  - **허용 action은 enum으로 고정** — 모델이 고를 수 있는 행동은 기존 열거형 안에서만(예: `HOLD`·`TIGHTEN`·`PARTIAL_EXIT`·`FULL_EXIT` 류). **새 action 이름·새 임계값·새 티어 규칙을 모델이 발명하지 못한다.**
  - **거부 조건 6종 → 결정론적 fallback** — 미등록 action · malformed JSON · confidence 누락 · **stale context** · 범위 밖 파라미터 · 스키마 위반이면 **거부하고 규칙 기반 기본 동작으로 전환**(모델 실패 = `None` → deterministic rules). 조용히 통과시키거나 재시도로 때우지 않는다.
  - **임계값·정책값은 설정에서** — confidence floor·티어 정책을 코드 하드코딩 추측값이 아니라 활성 정책/설정 파일에서 읽는다.
  - **안전 파이프라인 불변** — 어떤 provider(로컬·클라우드·모델 교체)든 제안은 `파싱 → sanitize → 실행기 → 리스크 게이트 → kill switch → dry-run`을 **전부** 통과. provider 교체가 파이프라인 우회 사유가 되지 않는다.
  - **로깅 경계** — 프롬프트·응답은 리뷰용으로 남기되 **시크릿·API 키·계정 식별자·private token은 절대 로깅 금지**. 외부 provider로 전송도 금지(키는 env에서 읽기만).
  - **출력 형식은 프롬프트가 아니라 강제 Function Call로 받는다** — 프롬프트로 JSON을 요구하면 모델이 일반 문장을 돌려주고 파서가 실패한다(실측: HCX-005 최종 응답이 JSON 키 0개의 93자 문장, 같은 모델 조합에서 `response_format=json_schema`는 HTTP 400). 해법 = 출력 전용 private tool(예: `submit_grounded_answer(answer, citation_ids)`) 1개를 `tool_choice`로 강제하고 `citation_ids`의 enum을 **이번 요청의 근거 ID로 제한** → 존재하지 않는 인용이 schema 단계에서 불가능해진다. 문서번호 같은 식별자는 모델이 쓰지 않고 backend가 ID와 결합해 렌더링하며, 모델이 본문에 식별자를 직접 쓰면 결과를 폐기한다.
  - **실패 로그는 content-free + 단계 분리** — provider·검증 실패 시 `error_stage`·`error_type`·`error_code`·`http_status`만 남기고 질문·도구 결과·원문 응답은 넣지 않는다. 요청·파싱·검증을 한 try/except로 뭉치면 어느 단계가 실패했는지 보이지 않아 오진한다(실사고: 출력 형식 실패가 "근거 유실"처럼 보였다).
- **근거**: A급 — origin=project:crypto 운영 규율 SSOT(LLM 포지션관리 계약 + provider 무관 안전 파이프라인 명세, 검증 매트릭스에 5케이스 테스트 의무). 규율 문서로 확인했고 **코드 배선 실물 대조는 이 세션 범위 밖**. 원리 정합 = 자가치유 5원칙 ②"kill switch는 프롬프트가 아니라 코드에"(위 트레이딩 항목). 강제 Function Call transport·content-free 로그 = project:미래에셋AI공모전 HCX Function Calling v1.1 장애 분석(2026-08-25, 로컬 재현 실측 — 설계 문서 `docs/superpowers/specs/2026-08-23-hcx-function-calling-design.md`).
- **적용**: LLM이 부작용 있는 행동을 제안하는 모든 시스템. 검증 매트릭스에 **malformed / unknown action / low confidence / stale context / 범위 밖 값** 5케이스 테스트를 상시 포함(회귀 감지 지점이 여기다).

### 운영 CLI·설정 다이얼 패턴 (에이전트가 굴리는 장기가동 시스템의 조작면)
- **정의**: 상시 가동 시스템을 사람·에이전트가 안전하게 조작하기 위한 두 표면 — **단일 진입점 CLI**(프로세스 생애주기)와 **단일 JSON 다이얼**(수치 파라미터). 둘 다 "여러 방법이 있다"를 없애는 것이 요점.
- **핵심**:
  - **단일 진입점 CLI** — 수동 `nohup ... &` / `kill -9` 금지, 운영은 `<ctl> {start|stop|restart|status}` 한 줄로. 얇은 래퍼 + 로직 SSOT 1파일, 어느 cwd에서나 동작.
  - **CLI가 대행해야 하는 4가지** ①**env 자동 소싱** — 앱이 dotenv를 로드하지 않으면 수동 기동 시 알림·연동이 전부 silent no-op이 된다(값은 로깅 말고 `configured=True/False`만). ②**종료 escalate 내장** — graceful 실패 시 자동 강제종료로 스스로 회수. ③**중복 기동 방지** — 살아 있으면 재사용. ④**status는 프로세스 생존이 아니라 실질 상태** — 하트비트·래치·열린 작업까지.
  - **프로세스 소유 증명으로 타 프로젝트 오탐 차단** — 같은 기기에 형제 프로젝트가 **같은 모듈명**으로 떠 있을 수 있다. CLI는 **cwd·lock·port로 소유를 증명**하고 남의 것은 hard-exclude. 수동 `pkill -f <모듈명>`은 **타 프로젝트를 죽인다** = scope red line 위반(PRINCIPLES §4-4).
  - **풀링 자원은 파일 교체 후 재기동 필수** — DB/스토어 파일이 스레드당 커넥션으로 **풀링**되면, 가동 중 파일을 바꿔치기해도 프로세스는 **교체 전 파일을 계속 읽는다**. 백업 복원·수동 편집 뒤 "반영됐겠지"로 넘어가지 않고 restart. (역으로 비풀링 컴포넌트만 파일 소실을 감지해 fail-closed 된다 = 같은 시스템 안에서도 컴포넌트별로 거동이 갈린다.)
  - **수치 다이얼은 단일 JSON** — 파라미터를 env 토글로 흩지 않고 등록된 키만 담는 설정 파일 1개로. 파일 부재 = 코드 기본값(현행 거동 유지)이 안전한 기본.
  - **미등록 키·오타·범위 밖 값 = 부팅 실패** — **조용한 무시·조용한 클램프 금지**(§3-O② silent fallback의 설정 계층 특수형: 클램프는 "설정이 먹은 줄 알았는데 안 먹은" 상태를 만든다). 키·범위 SSOT는 한 곳(검증 테이블), 기본값은 각 consumer 소유.
  - **다이얼 간 결합을 문서에 명시** — 한 값을 올리면 다른 안전망이 먼저 물리는 관계(예: 사이즈↑ → 스톱 폭↓ → 비용 게이트에 걸림)를 적어두지 않으면 조작자가 의도와 반대 결과를 얻는다.
- **근거**: origin=project:crypto 실사고 — ①수동 기동으로 알림 4종 silent no-op ②SIGTERM hang 3회(정상 종료는 2초, 백로그 그라인드가 원인)를 CLI escalate가 회수 ③같은 모듈명으로 뜬 형제 프로젝트를 `pkill`이 죽일 뻔함 ④스토어 파일 교체 후 재기동 누락 시 구 파일 계속 읽힘.
- **적용**: 장기가동 봇·서비스·데몬을 두는 모든 프로젝트. 기동/재기동은 **런타임 시작이므로 승인 게이트 대상** — CLI는 승인 *후의 실행 방법*이지 승인 면제가 아니다.

### 장애 관제 규율 — 선언·등급·역할·격리 우선·롤백 판정 (2026-09-15 신설)
- **정의**: 가동 중 시스템의 이상을 발견한 시점부터 종결까지의 고정 순서와 판정 기준. 위 "운영 CLI·설정 다이얼"이 **평상시 조작면**이라면 이 항목은 **비상시 조작면**이다.
- **핵심**:
  - **선언 기준 — 셋 중 하나면 장애 선언**: ①두 번째 사람·팀을 불러야 한다 ②영향이 사용자에게 보인다 ③1시간 집중 분석 후에도 원인 미상. 일찍 선언하고 간단히 닫는 편이, 몇 시간 지나 프레임워크를 급조하는 것보다 싸다.
  - **등급 = 3축 조합**(NIST SP 800-61r2 Table 3-2~3-4 원문): **기능영향** None / Low(효율만 손실) / Medium(일부 사용자에게 핵심 서비스 불가) / High(모든 사용자에게 핵심 서비스 불가) × **정보영향** None / 유출(Privacy·Proprietary Breach) / 변조·삭제(Integrity Loss) × **복구난도** Regular(현 자원·예측 가능) / Supplemented(추가 자원) / Extended(예측 불가·외부 지원) / Not Recoverable. 우리 매핑: 실자금 이동·주문 전송·킬스위치 오작동 = 기능 High + 복구 Not Recoverable → **S0 즉시 차단**([main/agents/AGENTS.md](../../../main/agents/AGENTS.md) §1 심각도와 같은 축). 기능영향 낮아도 정보영향이 유출이면 등급을 내리지 않는다.
  - **역할 분리(1인 다역 금지)**: 지휘(IC) / 운영(Ops) / 공보(Comms) / 기획(Planning). **Ops만 시스템을 변경한다** — 조정 없는 선의의 변경이 사고를 키운다(원문 사례: 동료가 IC와 조율 없이 CPU affinity 변경을 배포해 남은 서버까지 사망). 위임하지 않은 역할은 IC가 보유한다.
  - **초기 대응 순서(고정)**: ①선언·IC 지정 ②영향 범위 고정(기대 vs 실제 1줄) ③**격리·봉쇄 먼저, 원인 규명은 그 다음** — "Containment is important before an incident overwhelms resources or increases damage"(NIST §3.3) ④증거 보존(로그·상태 파일 스냅샷은 [safe-probe](../../../main/skills/safe-probe/SKILL.md) 격리로) ⑤복구 ⑥사후분석. 원인 규명을 먼저 하면 그 사이 피해가 자란다.
  - **격리 판정 6기준**(NIST §3.3.1): 자원 손상·도난 가능성 · 증거 보존 필요 · 서비스 가용성 · 소요 시간·자원 · 효과(부분/완전) · **해법의 지속시간**(4시간 임시 / 2주 임시 / 영구 중 무엇인지 미리 못박는다).
  - **롤백 판정**: 롤백은 원인 규명이 아니라 **영향 정지** 수단이다. 조건 — 변경 배포와 신호 악화가 시간적으로 일치하고 롤백 자체가 되돌릴 수 있으면 즉시 실행. **롤백 후에도 신호가 안 돌아오면 그 가설은 기각**하고 다음으로 넘어간다(원문 사례: 이전 릴리스 복귀가 무효였는데 계속 매달려 시간을 잃음).
  - **핸드오프는 명시적으로**: "지금부터 당신이 IC다"에 대한 확인 응답을 받기 전에 자리를 뜨지 않는다. 교대 시각·인수자를 문서에 남긴다.
  - **살아 있는 사건 문서**: IC의 최우선 산출물. 여러 명이 동시에 쓸 수 있어야 하고 **고치려는 그 시스템 위에 두지 않는다**.
- **근거**: Google SRE Book ch.14 Managing Incidents(sre.google/sre-book/managing-incidents/, 수집 2026-09-15, P1) · NIST SP 800-61r2 §3.2.6·§3.3(nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-61r2.pdf, 수집 2026-09-15, P1). SP 800-61r3(2025-04)이 r2를 대체(nist.gov 공지 확인)하나 **r3에 동일 등급 표가 있는지는 `미확인`** — 위 표는 r2 원문.
- **적용**: reliability-operations 팀 · 봇·서비스 가동 중 이상 발견 시. 진단 probe = safe-probe, 원인 추적 = [root-cause-trace](../../../main/skills/root-cause-trace/SKILL.md). 현재 aibrain·프로젝트에 IC 지정 절차·사건 문서 양식은 `미확인`(검색 범위: `domains`·`guide`·`main` .md — incident/런북/사후분석 0건).

### 관측·알림·런북·사후분석 규격 (2026-09-15 신설)
- **정의**: 장애를 "감지 → 호출 → 조치 → 학습"으로 닫는 4개 산출물의 최소 규격. 없으면 장애는 사람의 눈에 의존하고 같은 장애가 반복된다.
- **핵심**:
  - **관측 최소 세트 = 4골든 시그널(지연·트래픽·오류·포화)**. ①**지연은 성공/실패 요청을 분리**해 잰다 — DB 연결 끊김으로 빠르게 뜬 500이 지연 평균을 낮춰 장애를 가린다. 느린 오류가 빠른 오류보다 나쁘다. ②오류는 명시(500)·암묵(200인데 내용이 틀림)·정책(1초 약속 초과)의 3종. ③**포화는 100% 도달 전에 성능이 꺾이므로 목표치를 따로 둔다**. **99분위 지연 상승 = 포화의 선행 지표**. ④포화는 예측도 포함("4시간 뒤 디스크가 참").
  - **자원 단위 점검 = USE**(자원마다 이용률·포화·오류). **짧은 구간의 폭주는 긴 구간 평균 이용률이 낮아도 포화를 만든다** — 평균만 보면 놓친다.
  - **알림 피로 방지 = 다중창 소진율(multiwindow multi-burn-rate)**. SLO 99.9% 기준 Google 권장값: 호출 = 장기창 1시간/단기창 5분 × 소진율 **14.4**(예산 2% 소모) · 호출 = 6시간/30분 × **6**(5%) · 티켓 = 3일/6시간 × **1**(10%). **고정 임계값 + `for:` 지속시간 조합은 쓰지 않는다** — 100% 장애와 0.2% 장애의 감지 시각이 같아지고(둘 다 1시간), 지표가 순간이라도 SLO 안으로 들어오면 타이머가 초기화돼 **10분마다 5분씩 100% 오류가 나도 영영 안 울린다**(예산 35% 소모되는 동안 무알림). 부하 목표: **12시간 교대당 사건 2건 이하**, 운영 작업은 시간의 50% 이하.
  - **런북 규격(1장, 5절)**: ①이 알림이 뜻하는 것 ②사용자 영향 ③즉시 확인할 명령 3개(복붙 가능·read-only) ④조치 분기(조건 → 행동 → **되돌리는 법**) ⑤에스컬레이션 대상·시각 기준. **명령이 복붙 불가면 런북이 아니다.**
  - **에스컬레이션 시각 규칙**(NIST §3.2.6): 1차 호출 무응답 **15분** → 같은 사람 재호출 → 상위(팀 매니저) → 다시 상위, 누군가 응답할 때까지 반복. 무응답 시 무엇을 할지 미리 적어 두지 않으면 아무도 안 온다.
  - **사후분석 트리거 5개(사고 전에 정한다)**: 임계 초과 사용자 영향·성능 저하 · **데이터 손실(종류 불문)** · 당직자 개입(롤백·트래픽 우회) · 임계 초과 복구 시간 · **감시 실패(사람이 먼저 발견 = 알림이 못 잡음)**. 이해관계자는 누구든 추가 요청할 수 있다.
  - **양식(비난 없음)**: 무슨 일 / 영향(수치) / 타임라인 / **기여 원인 복수**(단일 범인 지목 금지) / 조치항목(담당·기한·우선순위) / 잘된 것·운이 좋았던 것. 원칙: **사람은 못 고치고 시스템·절차는 고친다** — 관련자 전원이 가진 정보로 옳다고 판단해 행동했다고 전제한다. 비난 문화는 문제를 숨기게 만들어 조직 위험을 키운다.
  - **검토 없이 끝난 사후분석은 없던 것과 같다**. 검토 기준: 데이터가 남았나 · 영향 평가가 완전한가 · 근본 원인이 충분히 깊은가 · 조치항목의 우선순위가 맞나 · 결과를 이해관계자와 공유했나.
  - **"고쳤다"는 시간이 증명한다**: 결함 계열별 재발 신호를 정의해 사후 자동 점검을 건다(root-cause-trace §6와 같은 규율). 관측 장치 없는 완료 선언은 선언일 뿐이다.
- **근거**: Google SRE Book ch.6 Monitoring Distributed Systems · ch.11 Being On-Call · ch.15 Postmortem Culture · SRE Workbook ch.5 Alerting on SLOs Table 5-8(sre.google, 전부 수집 2026-09-15, P1) · brendangregg.com/usemethod.html(USE, 수집 2026-09-15, P1) · NIST SP 800-61r2 §3.2.6(P1).
- **적용**: reliability-operations 팀 · 장기가동 봇(`invest` 프로젝트). **현재 aibrain·프로젝트에 SLO 정의·런북 파일·사후분석 양식 0건**(검색 범위: `domains`·`guide`·`main` .md에서 SLO/SLI/runbook/postmortem/골든 시그널 — thinking-models 참고 언급 외 실물 없음, 2026-09-15 실측). 첫 적용 대상 = 킬스위치·주문 전송 경로.

### 자가성장 에이전트 / skill 자가개선 (참고·경계)
- **정의**: 스킬이 스스로 개선된다는 주장의 OSS(skillopt 등) · "자는 동안 에이전트가 돈 번다" 실험 스토리.
- **핵심**: 방향(교훈→스킬 승격)은 §5와 맞음 · ⚠️ 검증 없는 자기수정=부채 · 수익 실험($ 수치)은 생존편향·일화 → **백과에 수익 숫자 금지** · skillopt 등 설치 전 라이선스·권한 실사.
  - **Hermes 생태계 5종(2026-09-13, 전부 gh api 실존·MIT 위주 — 패턴만 차용)**: **hermes-dojo**(`Yonkoo11/hermes-dojo`) = 성능 모니터 → **약한 스킬 식별** → 자동 반복 개선 + 리포트 — "스킬 성능이 떨어진다"를 감으로 말하지 않고 측정하는 루프(우리 trigger-evals는 *발동*만 재고 *결과 품질*은 안 잰다 → 갭). **hermes-skill-factory**(`Romanescu11/hermes-skill-factory`, 라이선스 미표기) = 워크플로를 조용히 관찰해 반복 패턴을 재사용 SKILL.md로 **제안**(자동 생성 아닌 제안) — §5 Reflect→Triage의 자동 관측판. **super-hermes**(`Cranot/super-hermes`) = 분석 프롬프트를 스스로 작성·맹점 반성(메타 추론층). **hermes-plugins**(`42-evey/hermes-plugins`) = 목표관리·에이전트 간 브릿지·모델 토론·비용 통제 23종. scope-recall은 위 메모리 항목. **판정**: 외부 플러그인 코드는 인젝션 표면 → 미설치, **dojo(품질 측정→약한 스킬 우선 수리)와 skill-factory(관찰→제안, 승인 후 생성)만 §5 루프에 이식**.
- **근거**: @oliviscusAI(skillopt 언급) · @lucas_flatwhite(Codex bounty 일화 — 수치 미등재) · @leafmeta(함정) · @GitTrend0x(Hermes 5종, 2026-09-13 배치)
- **적용**: IDEA-ONLY · §5 수동 승격 유지가 기본

### 기존 세션 지휘 오케스트레이션 — spawn 말고 "이미 일하던 세션"을 팀으로 묶기 (Codex 2026-07-31 관찰)
- **정의**: 메인 에이전트가 새 서브에이전트를 만드는 대신, 사이드바에 **이미 존재하는 독립 세션들**(테스트·배포·심사·버그 세션)을 찾아가 상태를 읽고 지시하고 다시 확인하는 오케스트레이션(@lucian__03 실화면 관찰 — Codex 문서화 안 된 기능, 명시 호출 불가).
- **핵심**:
  - spawn형(임시 일꾼 생성→결과→종료)과 다른 축: 각 세션이 **자기 맥락·파일 기억을 유지**하고, 팀장은 필요한 세션만 찾아가 확인·지시 → 하나의 거대 채팅에 다 욱여넣지 않아도 됨(컨텍스트 rot 회피). "그 작업을 잘하던 세션을 다시 불러 비슷한 일 시키기"도 가능.
  - 병목의 재정의: "AI가 일을 못 해서"가 아니라 **사람이 세션 5개를 돌며 PM 노릇을 하는 것**이 마지막 병목 — 팀장 에이전트가 이를 흡수.
  - 관찰된 구현은 `sleep 30` 폴링(끝났는지 통지받지 못함) — 우리 쪽은 Claude Code가 이미 `ListAgents`/`SendMessage`(기존 세션 주소 지정)와 완료 알림을 제공 → **부족한 건 도구가 아니라 지휘 절차**(어느 세션이 무엇을 맡는지의 등록부 + 완료 신호를 lead가 소비하는 규율).
- **근거**: @lucian__03 (2026-07-31, 실화면 관찰 서술 — 공식 문서 없음 `미확인`) · Claude Code 도구 실존은 본 세션 도구 목록으로 확인.
- **적용**: 실행 계획 [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §E(커맨더센터 = 세션 등록부 + 완료 신호 소비자).

### 2026-09-13 좋아요 관찰 (비등재)
- **Paseo**(@0ooooo0 — "Orca 대체, CLI 불편을 GUI로") · **Hermes Studio 10k★** · **OpenClaw**(로컬 실행 어시스턴트, Slack/Telegram 연결) — 전부 "에이전트 작업을 화면에 정리해 폰에서도 본다"는 같은 요구. 우리 답은 커맨더센터(자체) — 경쟁 제품 도입 아님, **화면 요구사항 벤치**(세션 카드·진행·결과·모바일)로만.
- @shannholmberg "marketing engineer 7단계"(IDE/터미널→모델 차이→하네스→스킬 탐색→컨텍스트→루프→그래프) — 하네스 커리큘럼 항목([../coding](../coding/README.md))과 중복, 신규 없음.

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
