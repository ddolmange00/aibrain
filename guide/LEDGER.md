---
type: ledger
title: 자산 원장 (Asset Ledger — 양방향)
status: active
updated: 2026-08-16
tags: [aibrain, ledger, bidirectional, ingest, contribute]
note: "양방향 단일원장. origin=external(외부 흡수) | project:X(프로젝트 환류). 출처/자산/방향/maturity/adopted_by 추적. unlike 대신 '흡수 태그'(계정 안전). Dataview 없어도 읽히는 plain 표."
---

# 자산 원장 (Asset Ledger — 양방향)

> **양방향 공유뇌의 단일 원장.** 외부서 들어오는 것(INGEST)과 프로젝트가 내놓는 것(CONTRIBUTE)을 **한 곳**에서 추적한다(찾을 곳 둘 만들지 않음 — sprawl 억제).
> - **`origin`**: `external`(외부 like/repo/paper 흡수) | `project:<name>`(프로젝트가 만들어 환류).
> - **`adopted_by`**: 이 자산을 꺼내 쓴 프로젝트 목록(양방향 가시성 — 누가 쓰는가).
> - **`status`**: `absorbed`(자산화 완료) · `pending`(처리대기) · `context`(배경, 자산화 안 함) · `rejected`(hype/오탐 기각).
> - **`maturity`**: A 검증됨 / B 사용가능 / C 초안 / D 아이디어.

---

## 1. INGEST — 외부 → library → 프로젝트 (origin=external)

> 이 행들의 좋아요는 "차용됨"=흡수 태그. (대표님 지시로 unlike 안 함 — likes 유지, 여기 기록으로 대체.)

| 출처(like 핸들/repo/paper) | origin | 도메인 | 아카이브 자산 | maturity | adopted_by(먹이는 모듈) | 일자 |
|---|---|---|---|---|---|---|
| obra/superpowers | external | ai-coding | main/skills/_vendor/superpowers | B | crypto (전역 워크플로) writing-plans·TDD·self-review (v6.1.1 재풀 2026-07-03) | 2026-06-26 |
| addyosmani/agent-skills | external | ai-coding | main/skills/_vendor/agent-skills (⚠️ 원 24종 팩은 07 정리로 로컬 소실 — 2026-08-16 crypto 사본에서 핵심 3종[doubt-driven·observability·security] 회수. _vendor 는 git 미추적이라 fresh clone 에 없음) | B | crypto `.claude/skills` observability·security·doubt-driven | 2026-06-26 |
| tjboudreaux/cc-thinking-skills | external | ai-coding | main/skills/_vendor/cc-thinking-skills | B | crypto thinking-systems·feedback-loops·second-order·ooda | 2026-06-26 |
| mattpocock/skills | external | ai-coding | main/skills/_vendor/mattpocock-skills | B | (대기) 도메인모델·스펙·프로토타입 | 2026-06-26 |
| AlexZio00/sovereign-skills | external | ai-coding | main/skills/_vendor/sovereign-skills | B | goal-lock·scope·pre-push (대부분 기보유) | 2026-06-26 |
| yaojingang/yao-meta-skill | external | ai-coding | main/skills/_vendor/yao-meta-skill | C | (대기) 스킬 작성 메타 | 2026-06-26 |
| trailofbits/skills | external | ai-coding | main/skills/_vendor/trailofbits-skills (선별 5) | A | 검수 렌즈 fp-check·variant-analysis·differential-review·audit-context-building·static-analysis → deep-review.js 후보 | 2026-07-03 |
| anthropics/skills | external | ai-coding | main/skills/_vendor/anthropics-skills (선별 2) | A | 공식 skill-creator(SKILL.md 정본 생성)·mcp-builder | 2026-07-03 |
| @XAMTO_AI (UZI-Skill) | external | stocks | 카드·원본 2026-07-03 제거 | B | (참고) 66인 평가단·22차원 설계패턴 | 2026-06-26 |
| @Bitcoin188/@AYi_AInotes | external | stocks | 카드·원본 2026-07-03 제거 | B | (참고) 멀티마켓 자동분석 구조 | 2026-06-26 |
| @tom_doerr (shashankvemuri/Finance) | external | stocks | 카드·원본 2026-07-03 제거 | B | (참고) 150+ 퀀트 스크립트·지표·포트폴리오 | 2026-06-26 |
| ai-models likes (무료 LLM) | external | ai-models | domains/ai/models/material/awesome-freellm-apis.md (README.ko 본문 인라인) · 원본 archive(2026-07-03 제거) | A | crypto `/indie-review` provider 후보 (Groq 등) | 2026-06-26 |
| kunchenguid/no-mistakes | external | tools | main/installed.yaml: no-mistakes | A | (전역 도구) | 2026-06-26 |
| stanford-oval/storm | external | research | main/installed.yaml: knowledge-storm | B | (리서치 도구) | 2026-06-26 |
| The-Swarm-Corporation/AutoHedge | external | stocks | main/installed.yaml: autohedge(venv) | C | (참고만, 실거래 금지) | 2026-06-26 |
| jackwener/opencli | external | ai-coding | main/installed.yaml: opencli + Chrome ext | B | crypto 자료수집 long-tail twitter search | 2026-06-27 |
| Panniantong/Agent-Reach | external | webtools | main/installed.yaml: agent-reach + main/skills/investigate/SKILL.md §4·§4-A(웹 리서치 스택) | A | crypto 웹/소셜/영상/RSS 검색(twitter·github·youtube·exa·web). **2026-07-09 업그레이드**: §4-A 유튜브 1급 승격(검색→랭크→자막→인용 레시피) + 무자막 Whisper 폴백 개통(groq-key + venv yt-dlp 2026.07.04 — `--js-runtimes` 미지원 구버전 교체). 실증=불장단타왕 4영상 자막 정독→traders_crypto §1-12 | 2026-06-16 |
| exa.ai (mcp.exa.ai) | external | webtools | main/installed.yaml: exa-mcp (mcporter) | A | crypto 시맨틱 웹검색(web_search_exa/web_fetch_exa) | 2026-06-16 |
| fivetaku/insane-search | external | webtools | main/installed.yaml: insane-search(disabled) | C | Windows/Codex 실행 계약 불일치로 비활성. blocked/WAF는 wigolo fetch/cache→Browser 폴백 | 2026-06-16 |
| PRD·기능명세·MVP 방법론+양식(Lenny·PR/FAQ·IEEE830·EARS·기능명세10항목·LeanCanvas·RAT·스토리맵·MoSCoW/RICE/Kano/WSJF·AARRR — 1차출처 전수) + spec-driven OSS 실측(OpenSpec·spec-kit A급, BMAD memlog 패턴) | external | create-product | domains/create/product/README.md(⭐지식) + main/skills/specify/(SKILL.md 절차·팀편성 + references/templates.md T1~T10) | B | aibrain(원본) · 전 프로젝트 대기(전역 배포) | 2026-08-26 |
| PM 커리큘럼 3종 역할분해(스파르타 /pm·/md 8모듈+3프로젝트, FastCampus AI PM/PO 16파트 — 기획→UX→MVP→런칭 9역할·게이트·위임경계) | external | create-product | main/skills/specify/SKILL.md §1~§3(파이프라인·기획팀·서비스개발팀 편성) | B | aibrain(원본) | 2026-08-26 |
| KnockOutEZ/wigolo | external | webtools | main/installed.yaml: wigolo(installed·검증, MCP ✔ Connected) + **main/skills/investigate §4(호출계약·규칙 SSOT)** | B | investigate 엔진(검색·페치·크롤·캐시·추출·유사·변경감지) — AGPL-3.0·beta. **벤더가 심은 전역주입 58줄+스킬 710줄은 노하우만 §4로 증류 후 제거**(엔진=장비, 절차=우리 SSOT). SearXNG py3.13 fix. 실설치·라이브검증 2026-07-17 | 2026-07-17 |
| iOfficeAI/OfficeCLI | external | create | main/installed.yaml: OfficeCLI(installed·검증 v1.0.136) · domains/create/slides/README | B | Word/Excel 에이전트 조작 갭(PPT 기보유). ~/.local/bin/officecli·파괴적동작 백업게이트. 실설치 2026-07-17 | 2026-07-17 |
| bradautomates/claude-video | external | create | domains/create/video/README(키프레임 추출 카드) | B | 프레임추출 델타만 흡수(다운로드·전사 기보유). /watch 통합=미채택(과설계) | 2026-07-17 |
| 창의성·완성도 레버 연구(VS arXiv 2510.01171·Self-Refine 2303.17651·2405.00492·2512.05858·2602.20408·2503.23327) + GitHub 스윕(BislanB Kill-the-Default·avinashchby 6기법) | external | ai-coding | **PRINCIPLES §7-1·§7-5 "탁월성 패스"(A+ 기준·관습해 명명·항목별 자기채점) + main/skills/brainstorming §2·§5(VS 분포발산·Kill-the-Default·페르소나 교정·생성선택 분리)** — 스킬 설치 0건, 기법만 fold | B | 전 프로젝트(전역 @import·symlink 경유). 미채택: oblique(무작위자극 기보유)·gochal·devils-advocate·superpowers 추가흡수(§7 동형 중복). Anthropic 공식 ideation 스킬 0건 확인 | 2026-07-19 |
| 산업부 수출입 동향·CBOE 감마레벨·TradingAgents | external | stocks | domains/invest/stocks/ideas/market-data-edges.md | B | (검증 대기) stocks PIPELINE Inputs 후보 | 2026-07-02 |
| 발표·집필 근거배치(PPTAgent **PPTEval** 3축[Content·Design·Coherence] EMNLP2025 · **Kobak** PubMed 1,500만 초록 초과어휘 Science Advances 2025 · Wikipedia AI Cleanup 스톡표현·서식표지 · 국립국어원 김순영 2012 번역투 4구조 · Duarte Big Idea·Minto 귀납병렬 · Carbon/Primer/USWDS 토큰 · HBR 결정5유형) + 도구 스윕(reveal.js·beautiful-html-templates·NomaDamas/k-skill·Awesome-design-md) | external | ai-coding+create | **main/skills/present**(§1 Big Idea·§2 액션타이틀 강제함수·§3 타입스케일/8pt 토큰·§4 QA 게이트·§4b 배점표 역설계·반론지도·감점 체크리스트) · **main/skills/write**(스톡표현군·한국어 hedge/종결어미·em-dash·번역투 4구조·개조식 판정) | B | 전 프로젝트(전역 symlink). **외부 스킬 설치 0** — 기법·수치만 fold, k-skill/OfficeDex/Eraser 는 미검증 후보로만 명기 | 2026-07-22 |
| @ddolmange00 X likes 전량 배치 (418 스캔·392 keep·26 폐기·unlike 418) | external | stocks+ai+create | **졸업**→ domains/invest/stocks ⭐(TradingAgents 군·마켓데이터 로스터·TensorTrade·UZI 패턴·과최적화) · ai/coding ⭐(CLAUDE.md·하네스 커리큘럼·Agent-Reach 재확인·CodeGraph 로스터·OpenShip B) · ai/agents ⭐(Graph/Loop·Premortem·자가성장 경계) · ai/models ⭐(오픈웨이트 관찰) · create/web·automation 관찰절 · market-data-edges ② 업그레이드. raw inbox stub | B | STOCKBOT/CRYPTO 구조 벤치·하네스 온보딩(설치 0·외부 skill 0) | 2026-07-26 |
| @ddolmange00 X likes 배치 (sync 100·신규 81 전수검수 → 2차 원문확보 패스로 보류 전량 해소: **최종 승격 48·폐기 33·보류 0** — inbox status 필드에 판정 기록. 2차 패스 성과 = 서지 확정 5건[TSMOM JFE·arXiv 2608.12283·Stanford MS&E448·Bloch SSRN·Quantpedia]·리포 gh api 검증 5건·트윗 주장 반증 4건·이미지 판독 32장. **unlike 집행 완료 2026-08-17: 81/81 성공·실패 0** — §3 관례[absorbed 기록 선행→unlike], 미검토 73건은 좋아요 유지) | external | stocks+ai+create | **졸업**→ stocks ⭐(퀀트 인프라 4종 vnpy·Qlib·OpenBB·ArcticDB · 리스크 배분 · 모멘텀/VCP 클러스터 · SMC/ICT 절차 · 파라미터 치트시트 · 엔트로피 아이디어) · ai/agents ⭐(트레이딩 에이전트 규율[자가치유 5원칙·intelligence tax] · OpenSandbox · Obsidian Mind 머지 · 하네스 재확인) · ai/coding ⭐(dsh) · create/web ⭐(public-apis·shadcndashboard). 기법 수치 전부 미검증 표기 | B | STOCKBOT/CRYPTO 벤치(설치 0) · 보류 22건 = 2차 원문 확보 패스로 해소 중 | 2026-08-16 |
| @ddolmange00 X likes 배치 2026-09-13 (sync 200·신규 112 · status=inbox 225건 전수검수 → **승격 90·폐기 135** — inbox status 필드 기록 · 1차출처 = gh api 리포 30건 + OpenAI 스킬 가이드·Vercel design.md 원문) | external | ai+stocks+crypto+create | **졸업**→ ai/coding ⭐(CLAUDE.md 덜어내기·**스킬 설계 3원칙**·지식관리 도구·MCP 로스터) · ai/agents ⭐(메모리 3계열·Hermes 자가개선 패턴·**기존 세션 지휘**·계층 분리/외부 kill switch) · ai/models ⭐(llmfit·OmniRoute) · invest/stocks ⭐(**필터 대신 스케일러**·**자동탐색+직무분리 백테스트**·**데이터 로스터**·과최적화/인프라/모멘텀/문헌 보강) · invest/crypto(절) · create/web ⭐(**design.md 계열**·에이전트 UI·Cloudflare Pages) · create/automation ⭐(Scrapling·수집 레시피) · **실행형 = sources/final/x-likes-2026-09-system-upgrades.md §A~G** · 부수: intake.py status 우선순위 버그 수정+테스트 | B | 대표님 지시 7축(AI작업·스킬·플러그인·환경·Agent OS/커맨더센터·주식·코인) 업그레이드 입력 · 설치 0·외부 skill 0 | 2026-09-13 |
| **데크 스킬 루트 라우터화 + description 압축**(§B1·B2 — 대표님 2026-09-13 지시): present·investigate·brainstorming·write·specify 루트 17~26KB → ≤6.2KB, 원문은 `references/` 15파일로 무손실 이동 · 15종 description 104~486자 → 104~175자 · 데크 README "한 파일에 전부/누적 앵커" 규칙 개정 · run_deck_eval.py Windows 결함(select on pipe·인코딩) 수정 | project:aibrain(세션) | ai-coding | main/skills/{5종}/references/ · main/skills/README.md · skill-creator/scripts/run_deck_eval.py · 근거 = domains/ai/coding 스킬 설계 3원칙 | B | 전역 symlink(~/.claude/skills·~/.codex/skills) 자동 전파. **재측정 미완**(주간 한도) — trigger-evals 62문항 ≥93% 확인 후 A | 2026-09-13 |
| **X likes §[즉시] 18건 전부 적용**(대표님 2026-09-13 지시 — 5 opus 팀 병렬 + lead 직접 5건): aibrain(A3 PIPELINE 코드지도·B5 완료정의 15/15·D3 크롤러UA·F5 Inputs 후보·B3 outcome-evals 뱅크+러너·B4 observe_repeats·A2 pre-write 훅·D2 feeds.opml 71건) · 커맨더센터(E1 /api/sessions·E2 ask 필터 −59%·E5 design.md·G3 kill 독립판독) · Team OS(E3 ProviderFamily 필수, verify 10/10) · STOCKBOT(F1 판정표 49행·F2 codex 게이트·F3 리뷰어 3항목) · CRYPTO(G1 판정표 74/75·G2 4단+홀드아웃) | project:aibrain(세션) | ai+invest+ops | sources/final/x-likes-2026-09-system-upgrades.md(항목별 상태) | B | 코드 변경은 커맨더센터·agent-os만, 봇 코드 0 · **미측정**: 스킬 결과 품질·트리거(주간 한도)·필터 유지율 r(분모 부재) · 발견: Agent OS 원장 이벤트 0건 / crypto 관리 레인 예외 1,888건 | 2026-09-13 |
| **Agent OS 인제스천 경로 + 8787 대시보드 리디자인 + 커맨더센터 재기동 + STOCKBOT 게이트 유지율 계측**(대표님 2026-09-13 2차 지시): agent-os `work submit/evidence/review/complete/status` CLI(기존 이벤트만·POST 없음, node --test 109/109·verify-team-os 10/10, 실런타임 원장 0→12 이벤트) · public/ 3파일 표 기반 재설계(impeccable 스킬 실로딩 테스트 통과, 데스크톱·375px·콘솔 0) · control 재기동(/api/sessions 라이브) · stockbot `trade/learn/gate_funnel.py`+`scripts/report_gate_funnel.py`(관측 전용 62줄, 스캔 단계 r 은 reject_records 로 즉시 산출: universe 0.184·scout 0.459·rank_quota 0.283; 진입 단계는 재기동 후 표본) | project:aibrain(세션) | ai+ops+stocks | guide/TEAM_OS.md 인제스천 절 · agent-os/src/cli.mjs · agent-os/public · stockbot flow_V2/entry/plan.md | B | 잔여: `independentOfProducer`가 같은 계열이어도 true(계약 결함, 화면에 경고 표시) · review rejected/approve 미구현 · stockbot 재기동 전 진입단계 표본 0 · trigger-evals 재측정은 CLI 계정 한도로 무효 | 2026-09-13 |
| **Agent OS 잔여 3건 완결**(2026-09-13 3차): `ReviewRejected` 이벤트(v2, EVIDENCE_SEALED→IN_PROGRESS·재봉인 revision 가드) · `work propose-promotion/approve/promote` CLI · 독립성 실비교(independent-*·high/critical 같은 계열 = fail-closed, 그 외 정직 false) · Rust 미러·골든 동기 · 대시보드 반려 라벨 | project:aibrain(세션) | ai-agents | agent-os/src/{contracts,state-machine,domain,projections,cli}.mjs · aibrain-desktop agent_os_operations.rs · guide/TEAM_OS.md | B | node 111/111 · cargo 98 · verify-team-os 21/0 · 실런타임 12→18 이벤트(최초 정직한 independentOfProducer=false) · STOCKBOT 재기동(04:27, 계측 코드 적재) · 잔여: 과거 over-claim 2건 원장 잔존·approve-execution 미구현(라우팅이 external-write 거부)·반려 revision 아카이브 표 제외 | 2026-09-13 |
| **AGENTS §3-b 원장 인제스천 규율**(대표님 2026-09-13 지시): 팀 소환 = `work submit` 착수 → evidence → review → complete 4단계를 §7-1 동원 슬롯·§7-5 완료 게이트에 결합, principal 매핑·분배표→패킷 필드·위험도 판정·명령 1세트·consumer_wiring 렌즈 + 양식 2종(main/agents/ledger/) | project:aibrain(세션) | ai-agents | main/agents/AGENTS.md §3-b · main/instructions/PRINCIPLES.md §7-1·§7-5 · main/agents/ledger/*.template.json | B | 자기적용 실증: 이 작업을 패킷으로 제출 → 원장 18→24 이벤트, work status valid=true(operations-knowledge 팀 라우팅) · 잔여: 실행기·스케줄러 부재라 4호출은 lead 수동, 경로는 Windows 백슬래시 필수 | 2026-09-13 |
| Google TimesFM (+OI 가이드) | external | crypto | (2026-07-03 제거) | B | (검증 대기) crypto 변동성 feature 후보 | 2026-07-02 |
| **serena** (oraios/serena 26k★, codebase MCP 선정) | external | ai-coding | main/installed.yaml: installed(serena) | **A** | ✅ aibrain 실설치·스모크 검증(v1.5.3, 크로스파일 참조검색 성공). **대형 실코드 프로젝트**가 `serena setup claude-code`로 배선. 로컬 LSP·외부전송0. 채택 시 프로젝트명 추가 | 2026-07-04 |
| RAG 대안(cocoindex 10.6k★·claude-context 12k★·codebase-memory-mcp·understand-anything[2026-07-07 좋아요 @sexyguy·@daniel_mac8 추가]) | external | ai-coding | main/installed.yaml: codebase_mcp_candidates.rag_alternatives | C | (미설치·미검증) serena로 부족(개념검색·중복탐지)할 때 재평가. claude-context 기본경로=코드 외부전송 주의 | 2026-07-04 |
| dzhng/skills — explore-unknowns(미지 4분면 워크) | external | ai-coding | main/skills/brainstorming/SKILL.md §프로세스1 절 흡수(파일 설치 아님·기법만) | B | (전 프로젝트 — brainstorming 경유) | 2026-07-07 |
| 기각 2건(status=rejected): sherlockholmesyes/fable-agent-orchestration(repo·계정 404 — 허위/하이프) · "Loop Engineering" 프레임워크(Anthropic 1차출처 미확인·신생 repo 부자연 star — 바이럴 의심) | external | ai-coding | 없음 — 재조사 방지 기록 | — | (기각 — §7-2 근거 검증서 걸러짐, 2026-07-07 좋아요 배치) | 2026-07-07 |
| @donsan_4 눌림매매 전업 X 아티클 2건 | external | stocks | STOCKBOT_V3 `flow_V2/02_external_ideas.md` §1-A1 (⚠️ 2026-08-16 실측: 이 파일은 stockbot flow_V2 재편으로 부재 — 아래 4행 포함 5행의 추적 경로 끊김. 흡수 자체는 stockbot 코드에 반영 완료 상태로 추정되나 문서 소재 재확인 필요) | A | stockbot S3 D3 눌림목 3-tier 매트릭스 + `PULLBACK_MOMENTUM_LEADER` 스캔 신설(급등일-되돌림 눌림 — V3 부재 확인) | 2026-07-11 |
| virattt/ai-hedge-fund v2 (61k★·MIT) | external | stocks | STOCKBOT_V3 `flow_V2/02_external_ideas.md` §1-A2 | A | stockbot S3 `Signal` 단일 인터페이스(conviction[-1,1]+thesis+abstain·date-as-of lookahead 계약화). PEAD·조직도는 기보유 수렴(중복 차용 안 함) | 2026-07-11 |
| BigBeluga HVP S/R Zones (TradingView) | external | stocks | STOCKBOT_V3 `flow_V2/02_external_ideas.md` §1-A3 | B | stockbot S1 levels 거래량 임계 피벗 게이트 + 종가 돌파 S/R 역할 반전(기존 VAP/level_map 중복 대조 선행) | 2026-07-11 |
| ksimback/tech-debt-skill (529★·무라이선스→아이디어만) | external | ai-coding | STOCKBOT_V3 `flow_V2/02_external_ideas.md` §1-A4 | B | stockbot S7 위생 감사 레시피(9차원+vulture/pip-audit/madge) — deep-review 상보(위생 인벤토리 축) | 2026-07-11 |
| 2026-07-11 좋아요 배치 참고/기각: 참고=Kronos(AAAI·GPU/KR-finetune 별도트랙)·vnpy.alpha(cs 팩터 수렴확인)·RL regime 3×3 표(arxiv 2605.27848 — 해석가능 lookup 원칙)·DeerFlow planner 노드·ECC instinct+strategic-compact(self-improve 개선 후보) / 기각=nose(실레포 미확인)·355 skills·215 library·SNS MCP·last30days 통짜(유료 API 게이트)·크립토 3종(ccxt·hyperliquid·tavily) | external | stocks·ai-coding | STOCKBOT_V3 `flow_V2/02_external_ideas.md` §2~§3 — 재조사 방지 기록 | — | (참고/기각 — 트윗 과장 대비 실레포 검증) | 2026-07-11 |
| 2026-07-11 배치 US 승계분: US 소스맵 9종(Finviz·FRED 등)·BostonRob regime 사이징 오버레이(vol×VWAP 정렬 → 유닛 ±1·전략 불변)·ZorveX 포트폴리오>전략·Heston(옵션 진출 시) | external | stocks | STOCKBOT_V3 `us_flow/research.md` §15 | B | stockbot us_flow(§7 소스·§8 최적화 입력·shadow 실측 게이트) | 2026-07-11 |
| 2026-07-11 배치 ai-coding 승계분: 위생 감사 축(tech-debt 9차원+vulture/pip-audit 레시피)·하네스 자동화 3종(instinct 학습·strategic-compact·planner 노드) | external | ai-coding | `domains/ai/coding/README.md` 백과사전 항목 2건 | B | (후보) deep-review 위생 렌즈·main §5 self-improve·investigate 개선 | 2026-07-11 |

### 1-d. 파킹된 마켓플레이스 플러그인 (2026-07-10 /doctor 정리 — 활성 context엔 무익, 해당 도메인 프로젝트서 재활성)
> 크립토·기본 세션에선 0회 사용 → 스킬 목록 부풀림만 유발해 user scope(`~/.claude/settings.json`)에서 **비활성**. 유실 아님 — 아래대로 재활성. 재활성 = `/plugin` 또는 `enabledPlugins`에 `<plugin>@claude-plugins-official: true`.

| 플러그인 | 무엇(스킬수) | 재활성 트리거(어느 작업) | 상태 |
|---|---|---|---|
| fiftyone@claude-plugins-official | 컴퓨터비전 데이터셋(임베딩 시각화·모델평가·zoo·중복탐지, 16) | **CV/이미지 데이터셋 큐레이션** 프로젝트 착수 시 | 비활성(파킹) |
| huggingface-skills@claude-plugins-official | ML 학습·호스팅(LLM/LoRA trainer·transformers·spaces·gradio·datasets, 22) | **LLM 파인튜닝·HF Hub·모델 배포** 작업 시 | 비활성(파킹) |
| github@claude-plugins-official | GitHub MCP/명령(스킬 없음) | `gh` CLI를 Bash로 이미 사용 → 중복. 대량 GH 자동화 시만 | 비활성(중복) |
| duckdb-skills@claude-plugins-official | 로컬 파일 SQL 분석(query·convert-file·read-file·attach-db·s3-explore, 9) | **유지·활성** — crypto trade_log/백테 CSV/ledger 즉석 SQL 분석에 유용(가져옴) | ✅ 활성 유지 |

### 1-b. 이번 세션 crypto 수집 흡수분 (origin=external, 출처=웹/논문)
| 출처 | origin | 자산 | maturity | adopted_by(프로젝트 모듈) |
|---|---|---|---|---|
| microsoft/qlib (MIT) | external | crypto intake §GitHub | B | crypto ① 시장분석 IC가중·effective_breadth |
| bfolkens/py-market-profile | external | crypto intake §GitHub | B | crypto ③ confluence_zone_map VPVR |
| 논문 #1 Microstructure alpha (Frontiers) | external | crypto intake §논문 | A | crypto 학습루프·backtest 과적합 가드 |
| 논문 #2 Order flow and crypto returns | external | crypto intake §논문 | A | crypto ② CVD transitory/permanent 분해 |
| 논문 #9/#10 HMM regime | external | crypto intake §논문 | B | crypto ① regime_classifier 4-state |
| @MMT_Official_ (버킷 CVD) | external | crypto intake §부록 | B | crypto ② CVD trade-size 버킷 분해 |
| @CryptoReviewing (청산클러스터) | external | crypto intake §부록 | B | crypto ③ liquidation heatmap 타게팅 |
| Coinalyze / Coin Metrics API | external | crypto intake §데이터소스 | A | crypto ① observe feature (무료 배선) |

---

## 1-c. CONTRIBUTE — 프로젝트 → library → 타프로젝트 (origin=project:X) ★양방향 신규

> 프로젝트에서 만든 자산이 cross-project 유용하면 **일반화**(프로젝트 특수성 제거)해서 여기 등재 → 타프로젝트가 `adopted_by` 에 추가하며 채택. 절차·도리 = [GUIDE.md](GUIDE.md) §2.

| 환류 자산 | origin | 위치 | maturity | adopted_by(채택 프로젝트) | 일자 |
|---|---|---|---|---|---|
| **드론 다중분광 원격탐사 AI 사례 전문(공모전 종료 수확)**: 6편 7,199줄 — SfM·정사합성(짐벌 없는 기체, 3트랙 비교·2실패 근본원인·Docker 제거 실패) · 반사율 보정/밴드정합(두 식 왕복·절대반사율 실패 1/50~1/100 원인 미규명) · 분할모델(3-상태 라벨·ignore 설계·결함 6종) · **평가방법론**(정답 3종 순위 역전 · 이진화 붕괴 AUC 0.8991→0.4991 · 지표 이름≠재는 것[남조류 0.90 vs 엽록소 0.35] · 면 정답 부재 시 질문 전환 · ODM 재학습 실패 4후보 소거 · §21 도메인 무관 이전 11항) · 파이프라인(506→293초·**캐시 실패 9건과 뿌리 3개**·§14 일반원리 12항) · 오탐/스컴(심할수록 더 잘 빠지는 구조) | project:kwater-algae | domains/ai/ml ⭐ + domains/ai/ml/projects/drone-multispectral-algae/ (README+01~06) | B | kwater-algae(원본 — 1수역·1프로젝트 검증, 타 수역·기체 일반화 미검증) | 2026-09-13 |
| **LLM 근거층 데이터 처리 환류(예선 종료 수확)**: 신규 4항목 — 문서 코퍼스 데이터 모델(원본 봉인·좌표 표·튜플 숫자·다중 시간·버전 그래프·coverage 거절) · 결정론 라우팅 우선(LLM 도구선택 708건 5.45s·0% 응답 실측) · 수치 답변 계약(배율·요청 단위·거짓 전제·숫자 가드) · 대량 QA 성장 루프(원천 확증 정답 978/978·능력 축 뱅크·쿼터 즉시거절만 백오프). in-place 보강 — RAG(Dense 채택은 miss 분해 후·충분성 판정기·주입 복호문 차단) · 평가 계약(평가자 경로로 검증·Gold 신뢰 등급·2인 승인) · LLM 출력 계약(강제 Function Call transport·citation enum·content-free 단계 로그) | project:미래에셋AI공모전 | domains/ai/ml ⭐ · domains/ai/agents ⭐(LLM 출력 계약) | B | 미래에셋AI공모전(원본 — 운영 서버·대량 QA 실측, 타 프로젝트 원본 무변경) | 2026-09-11 |
| 정보 관계→위계→필요한 경계 선택: 카드 사각형화만으로 개선 판정 금지, 비교/시계열/목록상세 우선, 읽기 여백과 낭비 공간 구분. 최신 표본·X 접근한계·반례와 실행 스킬/팀 연결 | project:crypto | domains/create/web/skills/impeccable/reference/{product.md,encyclopedia/sources.md} · main/teams 연결 색인 | B | aibrain UIUX 지침 반영; crypto 후속 화면 적용/사용자 효과 미검증 | 2026-09-10 |
| 두 봇 닫힌 뼈대 HTML 지도(11층 확정·칸 누적·명령 템플릿) | project:aibrain | domains/invest/atlas/ | B | aibrain(원본) · crypto·stockbot 명령 진입 | 2026-08-18 |
| 레포 파일조직 거버넌스(앱/도메인/스크립트 분리·frontmatter·sprawl hook) | project:crypto | main/instructions/repo-file-organization.md | A | crypto (원본) · stockbot(대기) | 2026-06-27 |
| 모델-독립 로컬 검수 `/indie-review` (ollama deepseek-r1·외부0·유출0) | project:crypto | crypto scripts/llm/independent_review.py | B | crypto(원본) · **stockbot(흡수 2026-06-27, groq 제거·로컬전용 단순화·urllib)** | 2026-06-27 |
| 검수 자급 교훈: 외부 무료 LLM=frontier 미달(GLM408·qwen약함·gptoss reasoning-dump)+Claude Code classifier가 repo 코드송출 hard-block(api.cloudflare.com 포함·승인무관)→**로컬 ollama만 유효**. deep-review 강화(loop-until-dry·멀티보트·NIT skip 토큰폭발 교정) | project:stockbot | stockbot .claude/workflows/deep-review.js·memory reference-codex-free-alternative-20260627 | A | stockbot(원본) · crypto(참고) | 2026-06-27 |
| 안전 hook 물리집행(PreToolUse 실거래코드도입 DENY·PostToolUse py_compile 자동검증·fail-open·trade-inert) | project:crypto | crypto .claude/hooks/{pretooluse_safety_gate,posttooluse_pycheck}.py | A | crypto(원본) · **stockbot(흡수 2026-06-27·KIS 맞춤[ENABLE_TRADING 하드코딩+시크릿 리터럴 도입 DENY]·.claude 자기보호는 CI가 담당하는 stockbot 철학 반영)** | 2026-06-27 |
| `root-cause-trace` 스킬 — 증상 아닌 근본원인 추적(데이터흐름 역추적 + mtime/경로/런타임 probe 대조, 표면패치 차단) | project:crypto | main/skills/root-cause-trace/SKILL.md (일반형) · crypto .claude/skills/root-cause-trace (원본) | B | crypto(원본, 2026-06-21 L-0003 도출) · (전 프로젝트 대기) | 2026-07-02 |
| `safe-probe` 스킬 — 진단 probe를 라이브 상태 오염 없이 실행(broker/store/logger 상태-영속 컴포넌트 인스턴스화 전 적용) | project:crypto | main/skills/safe-probe/SKILL.md (일반형) · crypto .claude/skills/safe-probe (원본) | B | crypto(원본, 2026-06-21 L-0001 사고 도출) · (전 프로젝트 대기) | 2026-07-02 |
| 코인 매매 지식 베이스: 참고문헌100선·차트분석11원칙(PDF)·5채널 리서치(클래식/코인 트레이더·온체인·오더플로·센티먼트매크로) — 프로젝트 구현상태 제거 일반화 | project:crypto | domains/invest/crypto/{references,research} (원본 docs/ 삭제·이관) | A | crypto(원본) · (전 프로젝트 대기) | 2026-07-04 |
| `brainstorming` 스킬 Grok 연계: `<indep-model>` 슬롯을 발산(2단계)·red-team(4단계)에 실배선(모델-독립 병렬 발산 + 적대 pre-mortem, invoke-grok resolve). 단일모델 렌즈 상관 깨기 | project:crypto | main/skills/brainstorming/SKILL.md §헤더·프로세스2·4 | B | crypto(원본, 2026-07-09) · (전 프로젝트 대기, SuperGrok 있으면 즉시) | 2026-07-09 |
| `investigate` 스킬 §4-B **국내 소비자·제품 pain 리서치 채널 팩**: App Store RSS·**Play(google-play-scraper)**·YouTube·지식iN→a-ha 대체·네이버·국내커뮤니티·공식FAQ(브라우저 렌더)·뉴스 병렬 fan-out + 팩트체크 규율(진위 판정·"이미 있는 기능 오해" 필터). 한국 제품 문제입증을 한 번에 깊이 | project:primer-hackathon | main/skills/investigate/SKILL.md §4-B | B | primer-hackathon(원본, 2026-07-10 카페증 실전 검증) · (전 프로젝트 대기) | 2026-07-10 |
| **7계열 에이전트 체계 재편**(DISCOVER/ANALYZE/BUILD/VERIFY/CREATE/OPERATE/ORCHESTRATE × 접미사=권한 계약 · verifier 어휘 폐기→reviewer(변경diff)/auditor(전수감사) · 경계규칙 "조사=결함verdict 금지" · 개명기준="어휘계약 위반 여부"). 근거=외부 3트랙 조사(공식+커뮤니티 8축 수렴)+2-lens REFUTE(보완 13건 반영). 개명 실물: crypto safety-reviewer→safety-auditor(31파일)·stockbot v3-* 2종 정규화 | project:crypto(세션) | main/agents/AGENTS.md §2·§3 | A | crypto·stockbot_v3(동시 적용 2026-07-11) · 전역 3종 재배포 | 2026-07-11 |
| **vendor 스킬 승격 5종**: fp-check(finding TRUE/FALSE-POSITIVE 판별)·variant-analysis(동류버그 전수사냥=원칙11 물질화)·writing-plans/executing-plans(계획 세션 핸드오프)·skill-creator(스킬 정량 eval). trailofbits·anthropics 팩 installed.yaml 등재 누락 봉합. 전역 배포=symlink 통일. agent-reach 복권(대표님 결정) | external(_vendor)→승격 | main/skills/{fp-check,variant-analysis,writing-plans,executing-plans,skill-creator} | B | 전역(symlink) · 전 프로젝트 즉시 가용 | 2026-07-11 |
| **트리거 정확도 실측 하니스**: trigger-evals.json(45문항 경쟁모드 뱅크)+run_deck_eval.py(실스킬 경쟁·혼동행렬). 데크 description 실측 튜닝 74%→93%→100%(Fable5). 교차모델 발견: Opus4.8=Bash-first(스킬 under-trigger)는 모델행동이지 description결함 아님 | project:aibrain(세션) | main/skills/{trigger-evals.json,skill-creator/scripts/run_deck_eval.py} | A | 전역(symlink) · description 수정=재측정 통과가 채택조건 | 2026-07-12 |
| **매매 도메인 에이전트 템플릿 3종 + 전략생성팀**: quant-analyst·onchain-analyst(ANALYZE read-only, base-rate·과최적화·꼬리위험)·strategy-reviewer(VERIFY 적대반증: 룩어헤드[전략+엔진]·홀드아웃소진·레짐·**사이징 파산=S0**). 팀 편성=발산→접지→백테→반증. 도메인 특화=전역 아님, 프로젝트 pull. 적대검수 7건 반영(MAJOR: 홀드아웃p-hacking·사이징파산·엔진룩어헤드·Bash표면) | project:aibrain(세션) | domains/invest/agents/{quant-analyst,onchain-analyst,strategy-reviewer,README} | B | **crypto**(2026-07-12 각색 흡수: onchain-analyst 신규[spec+wrapper]+CHECKLIST 홀드아웃예산·quant_reviewer premise_audit 렌즈, drift audit PASS) · **stockbot_v3**(2026-07-12 각색 흡수: strategy-reviewer 4갭 신규[생존편향·레짐·사이징파산S0·premise]+quant-reviewer 꼬리/스큐 렌즈) — quant-analyst는 양쪽 기존 커버로 pull 불필요(중복 회피) | 2026-07-12 |
| **고급 UI 디자인 스킬 클러스터 9종** (⚠️ 2026-08-16 정정: "전역 symlink 9종" 주장이 실물 0이었음 — 당일 junction 9종 실배선·setup-windows.ps1 편입으로 채택 기록을 실물화; **2026-08-22 범용화**: Claude 9종 + `~/.agents/skills` 공용 8종, Claude explicit-only `review-animations`만 공용 제외): impeccable v3.9.1(pbakaus — Anthropic frontend-design 확장판: 22커맨드·절대금지 패턴·AI-slop 테스트·로컬 detect 엔진. **각색**: impeccable.style phone-home 1줄 차단 + `npx impeccable` allowed-tools 제거) · premium-design(luukalleman Kinetic Luxe — 에디토리얼·럭스 13컴포넌트+토큰/모션 규칙) · web-design-guidelines(vercel-labs — UI 준수 감사, 런타임에 vercel 가이드라인 raw fetch) · emilkowalski 6종(improve/review/find-animation·apple-design·emil-design-eng·animation-vocabulary — create/web 큐레이트 기록분 실설치). **비채택(C)**: nodfe/web-design-skill·ckw-design(기설치 frontend-design·impeccable과 중복)·cc-polymath elegant-design(구식·중복)·gregorymm design-review(web-design-guidelines와 중복)·AIDesigner(유료 MCP·자사홍보 출처) | external | domains/create/web/skills/ (SSOT 9폴더) | A~B | Claude 9종 junction + Agent Skills 호환 모델 8종 공용 junction · 기설치 frontend-design 플러그인·artifact-design·dataviz와 상보 | 2026-07-19 |
| **impeccable UI/UX 선택형 백과사전**: @ddolmange00 현행 X likes 113건+로컬 195건 중 디자인 31건 전수 판정 → KAWAI 108패턴·15분류를 상태/keyboard/접근성 계약으로 보강하고 foundations·anti-AI·implementation·UX process·다국어/RTL/글로벌 form/포용적 설계·근거 원장을 조건부 로딩으로 배선. W3C WCAG/APG/i18n·Apple·Material·GOV.UK·Carbon·Polaris·Fluent·Spectrum·NN/g·Microsoft HAI/Inclusive·Google PAIR로 교차검증, 외부 스타일 DB는 설치하지 않고 판단 규칙만 흡수 | external(X+official) | domains/create/web/skills/impeccable/reference/encyclopedia* · domains/create/web ⭐ | A~B | impeccable 사용 프로젝트 — 새 설계/패턴/UX/i18n 요청에서 필요한 장만 로드 | 2026-08-22 |
| **aibrain-desktop**(Tauri v2 데스크톱 앱 — 대시보드·로컬 RAG 질문[ollama aibrain 모델]·지식지도·수집함 검토·의미검색) + 루트 `aibrain-setup.exe` | project:aibrain | apps/aibrain-desktop | B | aibrain(원본 — create/app "Tauri 우선" 권고의 실증 사례) | 2026-08-16 |
| **AIBrain Team OS v1 기반**: 11개 팀 capability/provider registry · 불변 WorkPacket · 결정적 라우팅 · append-only 원장/CAS/멱등 · 실제 바이트 증거 · 독립 검수 · 팀별 아카이브 · 신뢰 기반 RAG/버전 임베딩. 현재 runtime·scheduler·provider 실행과 24개 역할 배정은 미구축이며 앱 기본 홈에 운영 화면을 노출하지 않음 | project:aibrain+agent-os | guide/TEAM_OS.md · flow/team-os/ · scripts/verify-team-os.ps1 · ../agent-os/{config,src,test} | B | aibrain·agent-os(원본); 운영 provision과 실행 배선 대기 | 2026-09-01 |
| **main/local-ai-win.md**(Windows 12GB 로컬 AI 운용 SSOT — VRAM 판정선 9,530MiB·모델 실측·함정 5종) + intake 파이프(sources/twitter — X 좋아요 멱등 수집·status 검수 계약) + KNOWLEDGE_FORMAT(지식 저장 형식) | project:aibrain | main/local-ai-win.md · sources/twitter/ · main/instructions/KNOWLEDGE_FORMAT.md | A(local-ai 실측)·B | aibrain(원본) · 전 프로젝트(로컬 LLM 운용 시) | 2026-08-16 |
| **2026-08-16 형제 프로젝트 수확 배치**: 엔진 master 복원 검토 → **재폐지**(대표님 2026-08-17 "필요하면 하고 아니면 말고" → 소비자 0 실측[stockbot=독립 포크·crypto 루프 은퇴·검증기 부재]으로 삭제 — 중립화 복원본은 git 7593e36 에 보존, 재구축 시 그 커밋에서) · hook 엔지니어링 계약+세션부트 주입(stockbot 실물) · `git add -A` 동시-writer 사고 클래스(crypto+stockbot 독립 2회) · LLM 출력 계약·운영 CLI/다이얼(ai/agents ⭐) · RAG 설계 원리·평가 계약(ai/ml ⭐ — 미래에셋 공모전) · 런치 보안 체크리스트(create/web ⭐ — dongnefriends) · RFC/구현계획 구분·Global Constraints(writing-plans) · probe 사후검증(safe-probe) · DOC_PLACEMENT 델타 3종(repo-file-organization E~G) · agent-skills 3종 회수 | project:{crypto,stockbot,미래에셋,dongnefriends,coupangwings,가계부} | 각 열거 위치 | A~B | aibrain 편입 — 타 프로젝트 원본 무변경(read-only 수확) | 2026-08-16 |
| **§3-O 배선완결 원칙 전수 배선**(2026-07-20~26 환류분의 미배선 소비자 7건 봉합 — 라벨 중복 N×2→N/O · §3-O 강제지점 신설 · investigate 스텝1.5→§7-8① 승격 · stale `A~I` 로더 4곳 · 검수 렌즈 문서-코드 쌍) | project:aibrain(세션) | ai-coding | **PRINCIPLES §3-O·§7-5 배선자문·§7-8①⓪** · **AGENTS §4 consumer_wiring·§8 지식인식** · **deep-review.js**(consumer_wiring 렌즈 + error_handling FALSE-NORMAL 하위렌즈, 3세트 배선) · **code-reviewer.md**(렌즈 추가·전역 재배포) · **root-cause-trace**(조용한폴백·숨김금지·실가동 계열) | A | 전 프로젝트(전역 @import·symlink·agents 3종 사본) · 자기적용 실증 = 이 배치 자체가 "생산자만 만들고 소비자 미배선" 클래스의 전수 봉합 | 2026-07-26 |

---

## 2. pending 종결 (2026-07-07 소진 완료 — 구 "미흡수 좋아요" 백로그)

> 06-26·07-02 배치 잔여 pending(~85건)은 **2026-07-07 전수 재검토로 종결**. 방법: twitter-cli likes 최대 도달분(200건, 2026-06-18~07-06)에서 당일 기처리 100건 제외한 100건 전수 분류(대표님 지시 "이참에 싹 정리").
> - **신규 흡수 2 + 후보 1**: 에이전트 루프 운용 실질/브랜드 구분([ai/coding ⭐](../domains/ai/coding/README.md)) · 스윙 셋업 차트 아카이브([stocks ⭐](../domains/invest/stocks/README.md)) · understand-anything(§1 RAG 후보 행 추가).
> - **중복 확인 30건+(추가 조치 없음)**: superpowers·agent-skills·cc-thinking·mattpocock·yao-meta·no-mistakes·STORM·UZI·AutoHedge·산업부 수출입·freellm·yt-dlp·firecrawl 계열·subagent 5-level(@dani_avila7)·3단 크로스 루프(@Krongggggg)·CLAUDE.md 4-rule(@mikenevermiss)·Skill 위생(@AI_Caffeine)·most-capable-agent-system-prompt 등 — 기존 §1 행·도메인 ⭐항목·installed.yaml이 커버(20건 표본 grep 대조 2026-07-07). 단 shashankvemuri/Finance·TimesFM은 §1 행의 처리 기록만 남고 원본은 07-03 정리로 제거된 상태(재필요 시 §1 행에서 재수집), CBOE GEX는 ⭐가 아닌 [stocks ideas/market-data-edges](../domains/invest/stocks/ideas/market-data-edges.md)에 있음.
> - **기각/부적합**: 'Loop Engineering' 브랜드(§1 rejected)·매매 수익주장(EMA50 월2천만·$300→$14k 등, 생존편향)·ToS 우회(무료 Claude 프록시·웹쿼터 MCP 터널)·하이프 리스트글·유료 note 팔이.
> - **잔여 종결**: 2026-06-18 이전 좋아요는 likes API 도달 불가(200건 한도) + 원천 상세(`sources/twitter/classified/`) 07-03 제거 — 핵심은 두 차례 큐레이션(06-26·07-02)에서 이미 도메인 README로 추출됐으므로 **재개 없이 종결**. 필요 시 트위터 likes 페이지에서 직접 재수집.

---

## 3. 운영 루프 (양방향)

**INGEST (외부→):**
1. **신규 자료 유입**: [sources/](../sources/README.md) 2단계 파이프(GUIDE §4) — inbox→최종(지식형=domains 직행 졸업·실행형=final/).
2. **흡수 판정**: 자료가 아카이브 자산으로 들어가거나 프로젝트에 차용되면 → §1에 행 추가(origin=external, status=absorbed).
3. **태그 + unlike(관례 갱신 — owner 2026-07-11)**: 흡수/기각 판정이 LEDGER에 기록된 **검토 완료 배치는 좋아요 취소(unlike) 집행**(owner 지시 — 좋아요함 = 미검토 inbox 역할 유지). 구 관례("unlike 안 하고 absorbed 기록으로 대체")는 override. absorbed 기록이 선행 조건(기록 없이 unlike 금지).
4. **pending 소진**: 새 작업이 특정 도메인을 건드릴 때 §2 해당 도메인 pending 을 꺼내 흡수.

**CONTRIBUTE (프로젝트→) ★신규:**
5. **환류 판정**: 프로젝트에서 만든 것(스킬·hook·도리·방법론·패턴)이 cross-project 유용? → 자문(도리=GUIDE.md §2).
6. **일반화 + 등재**: 프로젝트 특수성 제거 → `main/instructions/`(범용) 또는 `domains/<d>/`(도메인특화) 배치 → §1-c 행 추가(origin=project:X).
7. **채택**: 타프로젝트가 꺼내 쓰면 그 행 `adopted_by` 에 프로젝트명 추가(양방향 가시성).

## 4. 프로젝트가 "필요한 정보 싹 가져오기" (개인 RAG 쿼리 예)

- *"crypto 진입신호 방법론 필요"* → §1-b의 ②CVD(버킷·transitory/permanent)·③청산클러스터·논문#2.
- *"독립 코드검수 도구 필요"* → §1 awesome-freellm-apis(provider) + `/indie-review`(로컬 deepseek-r1).
- *"새 프로젝트 워크플로 비계 필요"* → §1 superpowers·agent-skills·sovereign-skills 카탈로그 + 실제 승격본 `main/skills/<name>/SKILL.md`.
- *"퀀트 지표/포트폴리오 코드 필요"* → §1 qlib 등.
- *"레포 파일조직·문서 거버넌스 필요"* → §1-c repo-file-organization (project:crypto 환류).

> Obsidian Dataview 설치됨 → INDEX.md 가 이 frontmatter/표를 쿼리해 양방향 대시보드 자동생성.
