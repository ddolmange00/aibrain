---
type: source
status: active
updated: 2026-09-13
tags: [aibrain, x-likes, upgrade-plan, skills, agent-os, trading]
origin: x-likes
---

# 실행형 — X 좋아요 2026-09 배치에서 뽑은 시스템 업그레이드 계획

> 대표님 지시(2026-09-13): *"ai작업 향상, 스킬 향상, 플러그인 개선, 작업 환경 개선, 기존 작업 시스템 체제 개선, 주식트레이딩 개선, 코인트레이딩 개선 할 수 있는것들 전부 수집해서 정리 — 원문 그대로가 아니라 해석·번역, 중복 개념은 더 좋게 업그레이드. 커맨더센터의 agentOS 작업도 제대로 안 이루어지고 스킬들 성능도 좀 떨어지는 것 같다."*
> 지식(무엇을 아는가)은 도메인 백과에 병합했다(위치 = [inbox stub](../inbox/2026-09-13-x-likes.md)). 이 파일은 **그 지식으로 우리 시스템에서 무엇을 바꿀 것인가**(실행형)만 담는다. 항목마다 ①근거(백과 항목) ②현 상태 실측 ③변경 ④검증. 적용 완료되면 stub 1줄로 은퇴(git 보존).
> 표기: **[즉시]** = 저위험·이 세션 이후 바로 착수 가능 · **[승인]** = 정책급·SSOT 개편·설치라 대표님 판정 필요 · **[실측후]** = 도입 여부를 1회 측정으로 결정.

## §A. AI 작업 향상 (컨텍스트·지침·코드 생성)

| # | 변경 | 근거 (백과) | 현 상태 실측 (2026-09-13) | 검증 |
|---|---|---|---|---|
| A1 **[승인]** | **전역 주입 지침 다이어트** — PRINCIPLES.md를 "항상 켜진 규범(짧게)" + "상황별 포인터(필요 시 로드)"로 분리. OpenAI 1차 문서 규칙 3개를 그대로 적용: 지시마다 "아직 필요한가" · 모델이 자율 수행하는 행동 지시 삭제 · 일괄 요구→상황 포인터. | [ai/coding CLAUDE.md 항목 2026-09-13 보강](../../domains/ai/coding/README.md) · 컨텍스트 rot 항목 | `~/.claude/CLAUDE.md`가 PRINCIPLES.md(**52,626 bytes**)를 전 세션에 @import. AGENTS.md 24KB·TEAM_OS 14KB는 별도. 사례 서술(§3-K~O의 실사고 문단)이 규범과 한 파일에 섞여 있음 | 분리 후 세션 시작 토큰 측정(`/context` 또는 usage) 전/후 비교 · trigger-evals 62문항 재측정으로 행동 회귀 0 확인 |
| A2 **[적용 2026-09-13]** | **"쓰기 전 존재 확인" hook** — 원칙 3(중복 생성 금지)을 PreToolUse hook으로 기계화: Write/Edit로 새 함수·파일을 만들기 전 같은 이름·역할 grep 결과를 요구. Ponytail 발상(원 리포 미확인)이라 **규율만 차용**. | ai/coding 관찰절 Ponytail · 원칙 3 | **훅 신설·등록 완료** — `main/agents/hooks/pre-write-existence.py`, 전역 settings.json PreToolUse matcher `"Write"`(기존 `"*"` 훅 보존). 차단 아님(systemMessage 경고·exit 0 고정·fail-open). ⚠️ `additionalContext` 는 1차 문서상 PreToolUse 필드가 아니라 플래그 옵션으로만 둠(`미확인`) | 샘플 입력 6케이스 실행 통과(유사명 적중·기존 파일 무동작·미적중 무동작·타 도구 무동작·깨진 입력 fail-open·플래그). 잔여 = "이미 있는 기능 재작성" 사례 1주 관측(0건 목표) |
| A3 **[적용 2026-09-13]** | **수정 전 코드 지도 산출 형식 고정** — PIPELINE 2단계(설계) 산출에 "주역 부품 ≤20 · 흐름 3~5본 · 변경 후 stale 표시" 규칙 명시. 전역 `artifact-diagramming`으로 산출(외부 archify 미설치). | ai/coding 코드 그래프 항목 보강 | 원칙 4는 "분석·제시"만 요구, 형식 없음 | 다음 비자명 코딩 작업 1건에서 지도 1장 산출 → 검수자가 "어디 건드리면 뭐 깨지나" 질문에 지도만으로 답하는지 확인 |
| A4 **[실측후]** | **Context7 MCP**(라이브러리 최신 문서 grounding) — 외부 라이브러리 API 환각이 실측되는 프로젝트(aibrain-desktop Tauri/React, coupangwings)에만. | ai/coding MCP 로스터 | 미설치. 환각 API 사례 카운트 없음 | 최근 세션 로그에서 "존재하지 않는 API 호출" 사례 ≥3건이면 도입 |

## §B. 스킬 향상 (데크 15종 — "성능 저하"의 측정 가능한 원인)

**실측(2026-09-13, `main/skills/*/SKILL.md`)**:

| 스킬 | description | 루트 파일 |
|---|---:|---:|
| present | 369자 | **25,531 B** |
| investigate | 379자 | **22,689 B** |
| brainstorming | 404자 | 18,546 B |
| write | 347자 | 18,056 B |
| specify | 407자 | 17,205 B |
| skill-creator | 319자 | 33,168 B |
| goal-lock | 319자 | 12,014 B |
| thinking-models | **486자** | 5,616 B |
| variant-analysis | 429자 | 6,471 B |
| (나머지 6종) | 104~345자 | 2.6~11 KB |

OpenAI 1차 문서 3원칙과 대조하면 데크의 "성능 저하"는 **측정 가능한 두 원인**으로 좁혀진다: ①**루트가 라우터가 아니라 본문**(present·investigate·brainstorming·write·specify 5종이 17~26KB — "새 팁은 이 파일에 절로 머지"라는 누적 앵커 규칙이 진행 공개(progressive disclosure)를 정면으로 위반) ②**description이 한국어 트리거를 나열한 장문**(300~486자 — 짧을수록 매칭이 좋다는 1차 문서·우리 신설 게이트 3과 충돌). 트리거 실측(trigger-evals 93%)은 *발동*만 재고 *발동 후 결과 품질*은 재지 않으므로, "성능이 떨어진다"는 체감은 ②가 아니라 ①에서 올 가능성이 크다 — **가설, 측정 전**.

| # | 변경 | 근거 | 검증 |
|---|---|---|---|
| B1 **[적용 2026-09-13]** | **루트 라우터화** — 5종(present·investigate·brainstorming·write·specify)의 SKILL.md를 "판정→절차 골격→참조 포인터" ≤6KB로 줄이고, 누적 팁·사례·표는 `references/*.md`로 이동(내용 삭제 0, 위치 이동만 — §3-L 완전성 유지). 데크 README의 "새 팁은 이 파일에 절로 머지" 규칙을 "**references/에 머지, 루트는 포인터만**"으로 개정. | [ai/coding 스킬 설계 3원칙](../../domains/ai/coding/README.md) | 루트 바이트 ≤6KB 15/15 · trigger-evals 62문항 재측정 ≥93% 유지 · 각 스킬 대표 과업 1건씩 before/after 산출 blind 비교(skill-creator eval) |
| B2 **[적용 2026-09-13]** | **description 압축** — 486자 thinking-models부터 "언제 쓰는지가 분명한 최단"으로 재작성(워크플로 단위 트리거: "매매전략 수익·성공확률 질문"처럼 구체, 범주 나열 제거). | 동일 | 재측정에서 발동률 하락 0, 오발동 0 |
| — | **B1·B2 적용 실측(2026-09-13)**: 루트 present 4,387B · investigate 4,900B · brainstorming 6,167B · write 5,814B · specify 5,707B(references/ 15파일로 원문 이동, 무손실 검사 = 누락 0줄) · description 15종 104~175자. **재측정 완료(in-session opus, 2026-09-13)**: 측정군 53/57(93%) = 기준선 93% 유지 · 오발동 root-cause-trace 2건(28·53, 모델 행동)·agent-reach 경합 2건(기존 갭) · CLI 경로는 계정 세션/주간 한도로 3회 무효(러너에 한도 감지 추가). STOCKBOT `.claude/skills/brainstorming` cp 사본은 타 프로젝트라 미갱신(대표님 지시 시 재복사). | — | 재측정 ≥93%·오발동 0 |
| B3 **[적용 2026-09-13 — 실측 미완]** | **결과 품질 측정 루프(hermes-dojo 패턴)** — trigger-evals 옆에 `outcome-evals`(스킬별 대표 과업 3건 + A+ 기준 채점표)를 두고 월 1회 자동 실행 → 최하위 스킬부터 수리. "성능 떨어진다"를 감이 아니라 순위표로. | [ai/agents 자가성장 항목 Hermes 5종](../../domains/ai/agents/README.md) | **뱅크·러너 신설** — `main/skills/outcome-evals.json`(15종×3과업+채점표 75 check, 기준은 각 SKILL.md 인용) + `skill-creator/scripts/run_outcome_eval.py`(실행→fresh-context 채점→순위표). `--dry-run` 조립 검증 통과. **실측 미완**(claude -p 주간 한도 `api_error(rate_limit)`). 부수 수리 = `run_deck_eval.clean_env()` 가 Windows `SystemRoot` 를 떨궈 claude 가 모델 호출 전 rc=1·stdout 0바이트로 죽던 결함(프로브 전량이 조용히 `none` 기록 = 거짓 정상). 월 1회 자동화는 control jobs 등록 **후보로만 문서화**(타 프로젝트) |
| B4 **[적용 2026-09-13]** | **skill-factory 패턴 = §5 자가발전의 관측판** — 세션 종료 훅이 "같은 절차 3회 이상 수동 반복"을 감지하면 스킬 제안(생성 아님)을 flow에 남김. 신설 게이트 3종은 그대로. | 동일 | **관측기 신설** — `skill-creator/scripts/observe_repeats.py`(수동/월간, 새 훅 없음 — Stop 훅은 orca claude-hook.cmd 점유). 실데이터 1회 실행: 트랜스크립트 124/130개·tool_use 28,202건 → 임계(서로 다른 세션 ≥3) 통과 후보 64종을 `sources/inbox/skill-proposals.md` 에 멱등 기록(판정 열 보존 확인). 잔여 = 4주 내 채택 판정 ≥1건, 무분별 신설 0 |
| B5 **[적용 2026-09-13]** | **완료 정의를 스킬 앞에** — 각 SKILL.md 첫 절에 "이 스킬이 끝났다는 조건"(§4 ⑥) 1줄. | OpenAI 문서 "define what done looks like" | 15/15 |

## §C. 플러그인·MCP 개선

| # | 후보 | 판정 | 조건 |
|---|---|---|---|
| C1 | **PapersGPT for Zotero**(MCP, AGPL) | [실측후] | 논문 조사 파이프가 필요한 프로젝트(K-water류 공모전) 착수 시 Vetting Gate |
| C2 | **Quiver Quant MCP**(의회·내부자·정부계약) | [실측후] | 데이터 범위·요금 확인 후 STOCKBOT Inputs 후보 |
| C3 | **Scrapling MCP**(적응형 스크래퍼) | [실측후] | Playwright 셀렉터 붕괴가 반복될 때만 · 차단 우회 용도 금지 |
| C4 | **fluent-korean**(output-style) | [실측후] | 격식체·`대표님` 호칭 규율과 충돌 테스트 3건 통과 시 |
| C5 | **Context7** | §A4 | — |
| C6 | **vercel-labs/skills CLI**(`npx skills`) | 이미 사용 중(emilkowalski 설치 경로) — 변경 없음 | — |
| C7 | 약관 경계 **reject**: codex-chatgpt-web · codebuddy · Ox Alpha · ChatGPT 구독 이미지 스킬 · 네이버 세션 우회 · 스킬 마켓(skillry·cocoloop) 무검증 설치 | 금지 | — |

## §D. 작업 환경 개선

| # | 변경 | 근거 | 검증 |
|---|---|---|---|
| D1 **[실측후]** | **llmfit 1회 실측** — 12GB VRAM 판정이 local-ai-win.md §3(9,530MiB 예산·gemma4:12b 적재)과 일치하면 판정 도구로 채택, 불일치면 기록만 | [ai/models llmfit](../../domains/ai/models/README.md) | 판정 결과 vs 실측 표 |
| D2 **[적용 2026-09-13 — feeds.opml 71건(agent-reach rss 서브커맨드 부재 → 파일 등재)]** | **investigate 고정 피드** — awesome-rss-feeds 핵심 200 OPML 중 AI·에이전트·퀀트 피드를 골라 agent-reach RSS 채널 소스로 등록 | ai/coding 지식관리 도구 | 스텝 1.5 실행 시 피드 히트 |
| D3 **[적용 2026-09-13]** | **investigate 주석 1줄** — "공개 페이지가 curl로 비면 검색/AI 크롤러 UA로 1회 재시도(robots·약관 범위)" | create/automation 레시피 | — |
| D4 **[적용 — create/web README에 이미 1순위 명시, 2026-09-13 확인]** | **정적 산출물 공유 = Cloudflare Pages** 기본값 명시(팀 HTML·리포트) | create/web | — |
| D5 | 시각 편집→코드 반영(pen.dev류) 요구는 Claude Code `design` 캔버스로 충족 — 외부 도구 없음 | create/web 관찰 | — |

## §E. 기존 작업 시스템 체제 — 커맨더센터·Agent OS·Team OS

> 대표님 관찰 *"커맨더센터의 agentOS 작업도 제대로 안 이루어지고"*. 이 배치의 좋아요 12건이 같은 방향을 가리킨다: **문제는 에이전트 능력이 아니라 지휘·기억·검증의 배선**이다. 아래는 그 배선 변경안이며, 현 Agent OS 원장·`verify-team-os.ps1` 실측은 이 세션 범위 밖(`미확인`) — 착수 시 먼저 실행해 현 상태를 고정한다.

| # | 변경 | 근거 (좋아요 → 백과) | 검증 |
|---|---|---|---|
| E1 **[적용 2026-09-13]** | **세션 등록부 + 완료 신호 소비** — 커맨더센터에 "지금 살아있는 에이전트 세션·담당·마지막 산출" 등록부를 두고, lead가 `ListAgents`/`SendMessage`로 **기존 세션을 지휘**(새로 spawn만 하지 않음). Codex는 `sleep 30` 폴링이었지만 우리는 완료 알림이 있으므로 폴링 금지. | [ai/agents 기존 세션 지휘](../../domains/ai/agents/README.md) | 세션 3개 병렬 작업을 lead가 등록부만 보고 재지시 → 사람이 세션을 오가는 횟수 0 |
| E2 **[적용 2026-09-13]** | **추론 전 필터 계층** — 커맨더센터 `/api/ask` 컨텍스트(약 5천 토큰·하드캡 25,000자)를 "질문 유형별 필요 패널만" 선별하는 결정론 필터를 앞에 둔다(RohOnChain 계층 ②). 비싼 모델은 통과분에만. | ai/agents 트레이딩 규율(계층 분리) | ask 1건당 컨텍스트 자수 전/후 · 정답률 회귀 0 |
| E3 **[적용 2026-09-13 — reviewer/producer ProviderFamily 필수화(JS+Rust), verify 10/10]** | **"누가 채점했나" 열** — Team OS 검수 기록·봇 성과 보고에 채점 주체(제작자≠검수자, 모델 계열) 필수 열. "어떤 봇도 자기 산출을 채점하지 않는다"의 기계화. | 동일 | 열 누락 산출물은 완료 게이트 불통 |
| E4 **[승인]** | **아카이브 → 그래프 메모리** — Team OS 아카이브를 "보고서 파일 더미"에서 개체·관계·provenance 그래프로 누적(Extract→Resolve→Assemble→Query→Repeat; 새 산출은 기존 그래프에 병합). scope-recall식 **스코프 경계**(프로젝트 밖 기억 미회수) 포함. 저장은 기존 SQLite 색인 확장(외부 OpenViking·AGPL 미도입). | ai/agents 메모리 항목 3계열 | "지난달 STOCKBOT 사이징 결정 근거"를 그래프 질의 1회로 엣지 인용과 함께 회수 |
| E5 **[적용 2026-09-13]** | **커맨더센터 design.md 1파일** — 토큰·타이포·간격·금지 패턴·우선순위 순서 5요소를 `control/web/design.md`로 고정, 이후 화면 작업은 이 파일을 읽고 한다(Vercel 구조 차용). 대화 탭·세션 카드는 aicss.dev 패턴(thinking·tool call·stream·diff) 참조. | [create/web design.md 계열](../../domains/create/web/README.md) | 신규 화면 PR이 design.md 외 색·간격 값을 쓰지 않음(grep 0) |
| — | **적용 실측 요약(2026-09-13 5팀 병렬)**: 커맨더센터 doctor PASS(6 ok)·`/api/ask` 컨텍스트 9,280→3,813자(달력 질문)·`/api/sessions` 12세션(alive 4) — 단 라이브 4600은 재기동 전 구버전. **Agent OS 원장 이벤트 0건·집합체 0**(주체 4명뿐) = "agentOS 작업이 안 이루어진다"의 원장 수준 확인 → 원장에 쓰는 경로 자체가 비어 있음(E4 이전 선행 과제, 승인 대상). | — | — |
| E6 | 경쟁 GUI(Paseo·Hermes Studio·OpenClaw)는 **도입 아님** — "세션 카드·진행·결과·모바일" 요구사항 벤치로만 | ai/agents 관찰절 | — |


> **§E·§G 적용 실측(2026-09-13, 커맨더센터)**: **E1** = `GET /api/sessions`(server.py `build_sessions`·`agent_os_ledger`) + 홈 탭 `sessionsCard()` — 소스는 `~/.claude/projects/*/*.jsonl`(cwd·gitBranch·첫 지시·마지막 응답·mtime)와 Agent OS 원장 SQLite read-only 직독. **폴링 없음**(버튼 요청 시 1회). 실측: 최근 24h 세션 12건·살아있음 4건, Agent OS 원장은 **이벤트 0건**(주체 4명만 = 부트스트랩 이후 기록된 작업 없음 — '커맨더센터의 agentOS 작업이 안 이루어진다'의 실체). **E2** = `pick_context_blocks()` 키워드 표로 절 선별, 미매칭이면 전 절(fail-open). 실측 '이번 주 남은 일정' 9,280자 → 3,813자(-59%)·정답 유지, 미매칭 질문은 9,281 → 9,280자(회귀 0). 응답 메타 `context_chars_before/after`·`context_topics`. **E5** = `control/web/design.md` 신설(기존 DESIGN.md 는 시스템 아키텍처 문서라 성격이 달라 보강 대상이 아님) — app.css 실값 추출·발행 클래스·금지 패턴·체크리스트 5요소. **G3** = doctor `check_kill_authority` — crypto 는 데스크 API 가 아니라 `data/auto_trade_runtime/runtime.sqlite3` `authority_versions` 행을 read-only 로 직독(레지스트리 `bot.authority_db` 선언), stockbot 은 상태 JSON 직독. 실측 `crypto kill 독립 판독(파일 직독): 신규 진입 허용 … (epoch 69)`. **남은 조건**: server.py 라우트·doctor 는 커맨더센터 서버 재기동 후에 라이브에 반영된다(정적 파일은 이미 반영).

## §F. 주식 트레이딩 개선 (STOCKBOT)

| # | 변경 | 근거 (백과) | 검증 |
|---|---|---|---|
| F1 **[적용 2026-09-13 — flow_V2/entry/plan.md 판정표 49행, 비율 미측정]** | **진입 필터 인벤토리 → 스케일러 전환 판정표** — STOCKBOT의 이진 게이트(레짐·VIX·이평 조건) 전수를 표로: 버리는 거래 비율 → 필요 엣지 증가분(√n) → 스케일러 대체 가능 여부. **안전 불변식(kill switch·리스크 캡)은 제외**. §3-O④ 실사고(소프트 다이얼→이진 게이트 이식으로 정지)의 재발 방지. | [stocks 필터 대신 스케일러](../../domains/invest/stocks/README.md) | 표 1장 + 전환 후보별 백테스트(표본 유지 확인) |
| F2 **[적용 2026-09-13 — AGENTS.md 게이트(codex 0.154 실존)]** | **전략 연구 표준 절차 = Claude 계획 → codex 감사 → Claude 구현 → codex 감사 → 백테스트** — "코드는 돌지만 전략이 틀린" 사고(월별→일별 리밸런스) 차단. §7-0 모델독립 검수의 트레이딩 게이트화. | stocks 자동탐색+직무분리 | 다음 전략 1건에 적용, 감사 기록 2건 첨부 |
| F3 **[적용 2026-09-13 — strategy-reviewer 6·7·8]** | **홀드아웃 3요소** — strategy-reviewer 평가 설계에 ①제출 동결 후 전방 채점 ②미지 종목 포함 ③0 기준선(예측 없음=0, 나쁘면 음수) 추가(Jane Street 대회 설계) + 탐색 횟수 로그·다중검정 보정 필수. | stocks 과최적화 보강 | 리뷰어 체크리스트에 3항목 |
| F4 **[실측후]** | 도구 vetting 순서: **tsfresh**(팩터 후보 생성, 다중검정 보정 동반) → **vectorbt**(파라미터 그리드 탐색 전용, 라이선스 확인) → **gs-quant**(리스크·시나리오 함수) → **Kronos**(제로샷 예측 벤치) → **QuantMind**(리서치 인테이크 벤치) | stocks 퀀트 인프라 보강 | 각 1회 스모크 + 기존 backtester 룩어헤드 감사 |
| F5 **[적용 2026-09-13]** | **데이터 화이트리스트 후보 등재** — 한국 공공(공공데이터포털·KOSIS·public-apis-4Kr) · 미국(OpenInsider·WhaleWisdom·Finviz) | stocks 데이터 로스터 | 라이선스·딜레이 게이트 통과분만 PIPELINE Inputs |
| F6 | 셋업 어휘 추가(5 Star Zone·±4.6TR 돌파·ADX 연동 밴드·Bulkowski 통계)는 **PIPELINE 점수화 입력**일 뿐 — 라이브 배선 금지 | stocks 모멘텀 클러스터 | — |

## §G. 코인 트레이딩 개선 (CRYPTO)

| # | 변경 | 근거 | 검증 |
|---|---|---|---|
| G1 **[적용 2026-09-13 — 05_entry/research.md 판정표 74/75 코드]** | §F1 스케일러 판정표를 CRYPTO 진입 게이트에 동일 적용(§3-O④ 원 사고가 CRYPTO) | [crypto 2026-09-13 절](../../domains/invest/crypto/README.md) | 동일 |
| G2 **[적용 2026-09-13 — CHECKLIST_quant_backtest·strategy-reviewer·review_stack]** | §F2·§F3 절차 공유(백테스트 유죄 추정 4단·codex 감사 게이트) | 동일 | 동일 |
| G3 **[적용 2026-09-13]** | **리스크 봇 무협상 + 외부 점검 가능한 kill switch** 재확인 — kill switch 상태를 봇 자신의 로그가 아닌 별도 프로세스(커맨더센터 doctor)가 읽는지 확인, 아니면 배선 | ai/agents 트레이딩 규율 | doctor에 kill switch 독립 판독 항목 |
| G4 **[실측후]** | "적응형 추세추종 150+ 페어(6h 모멘텀·70/30 롱숏·레짐별 파라미터)" 논문 **서지 확보** 후에만 아이디어 등재 — 현재 `미확인` | crypto 절 | 원문 PDF 확보 |

## 폐기 기준 (이 배치에서 버린 것 — 재조사 방지)
- "$200→$14,300"·"$500→$5,110"·"$24k/month"·"1.87 Sharpe SSRN" 등 **수익·성과 스토리** 전부(생존편향·검증 불가).
- "bookmark before it's deleted/buried" 티저(본문에 내용 없음) · 인디케이터 튜토리얼(ORB·CRT·ICT 4종·22 TA 토픽·EMA+RSI) · 프로모(TradingView 스크립트·오더북 광고·무료 크레딧·한시 무료 모델).
- UI 갤러리·에피소드형 디자인 트윗 ~45건(catalog probe 대상, 지식 아님).
