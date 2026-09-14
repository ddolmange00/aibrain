---
type: domain
status: active
updated: 2026-09-13
tags: [aibrain, domain, ai-coding]
parent: ai
---
# ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)

> Claude Code·skills·루프·서브에이전트·설정/구조 (좋아요 최다 도메인). 실행 스킬 본진 = [../../../main/skills/](../../../main/skills/README.md).

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 시니어 엔지니어링 판정 기준 11종 → [engineering-judgment.md](engineering-judgment.md)
- **정의**: "코드·설계를 무엇으로 합격/불합격 판정하나"의 조건→결정→수치 판정표. 이 README(에이전트 운용 도구·규율)와 축이 다르다.
- **핵심**: ①리뷰 우선순위(설계>기능>복잡도>테스트>네이밍>스타일>문서, 전 라인 판독, 응답 1영업일) ②변경 크기(100줄 타당·1000줄 과대·50파일 분산 금지) ③동시성(data race 정의·`-race`·리뷰로만 잡히는 축) ④에러 계약(타임아웃 의무·오탐율 0.1%→p99.9 역산·멱등성 없으면 재시도 금지·jitter) ⑤관측(4 golden signals·99.99%=연 52.56분·에러예산 성립 4조건) ⑥마이그레이션(PostgreSQL 18 rewrite/잠금 표, `CREATE INDEX CONCURRENTLY` 실패 시 INVALID 잔존) ⑦하위호환(SemVer MUST·expand-migrate-contract) ⑧성능(LCP 2.5s·INP 200ms·CLS 0.1·DORA 5지표) ⑨의존성(Scorecard 20체크 등급, Critical=Dangerous-Workflow·Webhooks) ⑩테스트(70/20/10은 본문 아닌 댓글 — 단정 금지) ⑪리팩터(전면 교체 기각·Strangler Fig).
- **근거**: 1차 출처 16건(google eng-practices·SRE book/workbook·PostgreSQL 18 docs·semver.org·web.dev·dora.dev·ossf/scorecard·go.dev·martinfowler) — URL·수집시각 전량 = 해당 파일 §12 (2026-09-15 fetch).
- **적용**: `main/agents/code-reviewer.md`·`test-auditor.md` 판정 기준으로 배선 완료 · coding·independent-review 팀 역할 슬롯 참조 대상.

### CLAUDE.md 4-rule baseline (컨텍스트가 실수의 90%)
- **정의**: Karpathy — "Claude 실수의 90%는 약한 모델이 아니라 빠진 컨텍스트에서 온다."
- **핵심**:
  - CLAUDE.md 없으면 실수율 ~41% · 4-rule baseline ~11% · 잘 짜면 ~3%(커뮤니티 인용 — 1차 측정치 재현은 미확인, 방향은 확정).
  - **2026-07-26 업그레이드**: "65줄 behavioral rules" 재유행(@dunik_7·@Av1dlive·@KyleKim84) — 요지 = 가정 명시·최소 코드·인접 리팩터 금지·성공 정의 후 루프. aibrain PRINCIPLES/CLAUDE 상속이 이미 커버.
  - **rules 분할**: `.claude/rules/*.md`로 CLAUDE.md를 상황별 자동 로드(@LearnerBR) — 전역 skill 잔뜩보다 프로젝트 rules가 컨텍스트 효율.
  - 세팅이 결과의 8할. star 수 마케팅은 무시.
  - **2026-09-13 업그레이드 — 지침은 "더 쓰기"가 아니라 "덜어내기"로 좋아진다**: ①@Raytar — CLAUDE.md 400줄→60줄로 줄이자 결과가 나아짐(Anthropic 엔지니어 2인 강연 인용 — 강연 제목·"시스템 프롬프트 80% 삭제" 수치는 `미확인`) ②**OpenAI 1차 문서**(developers.openai.com "Rethinking skills and prompts for GPT-6 Astra", 2026-09-13 fetch 대조): 지시마다 *"아직 필요한가"* 재검토 · 모델이 **자율 수행하는 행동(테스트 실행 등)에 대한 지시는 삭제**(컨텍스트 낭비) · "매 편집 전 문서 전부 읽어라" 같은 **일괄 요구 → 상황별 포인터**("서비스 경계는 X.md, 스키마 변경은 database.md") · 하위 모델용 과잉 제약어를 상위 모델에 그대로 두면 **과제약**(탐색 조기 중단) · "완료가 무엇인지·1차 구현 후 계속할지"를 앞에 정의. 위 "컨텍스트 rot" 항목과 같은 축 — **aibrain 자기적용 대상**: 전역 주입 PRINCIPLES.md(실측 52KB ≈ 세션마다 고정 소비)는 이 규칙에 정면으로 걸린다 → 실행 계획 = [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §A.
- **근거**: @sairahul1 · @mikenevermiss · @dunik_7 · @Av1dlive · @LearnerBR · @Krongggggg(Claude Code 공식 37분 운용 영상 추천, 2026-07-26) · @Raytar · @OpenAIDevs(2026-09-13 배치, 1차 문서 fetch)
- **적용**: 전 프로젝트 CLAUDE.md 상속 구조(PRINCIPLES @import) · 대형 프로젝트는 `.claude/rules/` 분할 검토

### superpowers / agent-skills — 시니어 작업순서 주입 스킬
- **정의**: 요건정의→계획→TDD→서브에이전트 자가검토를 에이전트에 심는 오픈소스 스킬팩.
- **핵심**: superpowers ~245k★(6.x = 2단계 리뷰[스펙→품질], ~2× 빠름/-50% 토큰 — 벤더본 stale, 재풀 대상) · agent-skills(Addy Osmani/Google) 품질게이트 · 안 하면 "AI 가챠".
- **근거**: github.com/obra/superpowers(v6.1.1) · github.com/addyosmani/agent-skills (A) · main/skills/_vendor
- **적용**: main/skills/_vendor (승격 인덱스 = [../../../main/skills/README.md](../../../main/skills/README.md))

### cc-thinking-skills — 39 비판적 사고 모델
- **정의**: 지표·확률·리스크·근본원인에 사고 프레임워크를 라우팅하는 스킬 세트.
- **핵심**: base-rate 먼저 · margin-of-safety · via-negativa · reversibility. PRINCIPLES §7-3 라우팅과 정합.
- **근거**: github.com/tjboudreaux/cc-thinking-skills
- **적용**: main/skills/_vendor + PRINCIPLES §7-3

### Skill 위생 — 전역 말고 프로젝트별로
- **정의**: 스킬을 전역에 잔뜩 깔지 말고 현 프로젝트에 필요한 것만 연결.
- **핵심**: 에이전트 컨텍스트 창 한정 · 공개 skill 안전성 검증 필요. 보안 분석 인용치: 공개 스킬 **26.1% 보안 이슈·5.2% 악성 의심**(2026-07-07 수집, 단일출처 — 1차출처 미확인이라 참고치. 방향은 Vetting Gate 필요성을 재확인).
- **근거**: @AI_Caffeine (26.1% 수치 출처 분석은 미검증)
- **적용**: main/agents/AGENTS.md Vetting Gate

### Fable/Opus 정밀 운용 — effort·리터럴 지시·reasoning-echo 위험
- **정의**: 최상위 Claude(현행 = Claude 5 세대: Fable 5·Opus 5·Sonnet 5)는 effort·리터럴 지시에 민감하고, 추론 재현을 요구하면 조용히 강등된다.
- **핵심**: effort는 모델별 — **Fable5=high 기본**(xhigh는 최고난도) · 구세대 측정치(Opus4.7/4.8=코딩 xhigh)는 Opus 5 재측정 전 `미검증` 참고값 · max는 구조화출력서 overthinking · shallow는 effort↑(프롬프트 우회 아님) · 결과+성공기준 명시가 정밀(리터럴 지시이행) · "추론을 텍스트로 재현" 요구 = reasoning_extraction 거부 → **silent fallback**(구 Opus4.8 실측 — 구조화 thinking 읽되 재현 요구 금지).
- **근거**: Anthropic prompting-claude-fable-5 · effort docs (1차출처 verbatim 검증 2026-07-03) · 커뮤니티 교차합의(2026-07-07 좋아요 수집 6건 — @EXM7777·@VaibhavSisinty·@0x_kaize·@masaki_aihack·@aniketapanjwani·@kemu_aii): "상위모델 판단을 파일·스킬·지침으로 추출해 하위모델에 탑재"가 Fable 종료 대응의 지배적 전략 — 본 aibrain 모델중립화(§7-0-b)와 동일 방향
- **적용**: PRINCIPLES §7-7 편입 완료 · **2026-07-07 Fable 서비스 종료 → §7-0 모델중립화(티어=역할 정의)·§7-0-b 절차 보정 신설·②③ 상시화** · **2026-07-12 Fable 5 복귀 → §7-0 T1 고난도·지휘=Fable 5 재배선, §7-0-b는 공백기 전용 보존(운용 블록은 여전히 상시)** · 이행 기록 = [sources/final](../../../sources/final/aibrain-harness-upgrades.md)

### 검증은 fresh-context 서브에이전트 (reviewer-bias 주의)
- **정의**: diff+기준만 보는 별 컨텍스트 리뷰어가 자기비판보다 우수(Anthropic 측정).
- **핵심**: 서브에이전트-refute 기본 + 중간 검증 체크포인트 · 단 "gap 찾으라"는 리뷰어는 건전해도 findings를 만든다 → **correctness·명시요구만 flag**(over-engineering 방지).
- **근거**: Anthropic best-practices · prompting-claude-fable-5
- **적용**: PRINCIPLES §7-2 적대검수 · main/agents/deep-review.js

### 환각 방지 grounding — 측정된 기법 3종
- **정의**: 환각은 "주의"가 아니라 grounding 절차로 막는다(Anthropic·연구 측정 기법).
- **핵심**: ①**진척 주장 = tool-result 대조** — 보고 전 각 주장을 세션 tool 결과에 대조, 증거 없으면 "미검증" 표기(조작 상태보고 거의 제거) ②**semantic identifier > UUID** — tool 응답에 의미 있는 필드(name·file_type)가 검색 환각 유의미 감소 ③**De-Hallucinator** — 없는/변형 API는 유사이름 실심볼 검색→재프롬프트(read-before-edit의 기계화, arXiv 2401.01701).
- **근거**: Anthropic writing-tools-for-agents · code.claude.com/best-practices · De-Hallucinator(arXiv)
- **적용**: PRINCIPLES §7-5 완료게이트·원칙 A와 정합. 자작 tool/MCP 만들 때 ② 적용

### Anthropic 리터럴 운용 블록 (원문 — 패러프레이즈 금지)
- **정의**: Anthropic이 측정해 verbatim 효과를 확인한 프롬프트 블록. PRINCIPLES §7-7③이 이 원문을 가리킨다.
- **원문**:
  - **anti-overengineering**: task 넘는 기능/리팩터/추상 금지, 불가능 시나리오 에러핸들링 금지, 경계에서만 검증.
  - **assessment-not-action**: 문제 서술/생각 중이면 산출물=평가(요청 전 수정 금지). state-변경 전 증거가 그 행동을 지지하는지 확인 — **패턴매치 신호 ≠ 근본원인**.
  - **memory 위생**: 파일당 교훈1+1줄요약, 정정·확정 둘 다 이유와 함께, repo/history가 기록한 건 저장금지, 중복말고 갱신, 틀리면 삭제.
- **근거**: Anthropic prompting-claude-fable-5 · effective-context-engineering (1차출처 verbatim 검증 2026-07-03)
- **적용**: PRINCIPLES §7-7③ (상시 편입 — 구 "Fable 사용 시만" 게이트는 2026-07-07 모델중립화로 해제)

### 에이전트 루프 운용 — 실질 vs 'Loop Engineering' 브랜드
- **정의**: "프롬프트 대신 루프를 설계한다" 흐름 — plan→build→judge 순환·정지조건·메모리·서브에이전트 분업.
- **핵심**: 실질 요소(plan/build/judge 3에이전트 순환 · 명시 정지조건+독립검증 · 메모리 파일 · 서브에이전트 분업)는 **aibrain에 이미 내재화**(PIPELINE 5단계·goal-lock·PRINCIPLES §7-2·memory). 반면 **'Loop Engineering' 브랜드**(11p PDF·Schedule→Discover→Build→Verify→Repeat)는 1차출처 미확인·신생 repo 부자연 star로 **기각**(LEDGER rejected 2026-07-07) — 새 이름에 낚여 재조사하지 말 것.
- **근거**: @sairahul1·@AnatoliKopadze·@0xMovez 등 Anthropic 토크 인용 교차 6건+(2026-06-20~25 좋아요) — 토크 원영상 1차출처는 미대조(인용 성격)
- **적용**: 기존 하네스가 커버 — 신규 작업 불요(재조사 방지 기록)

### 컨텍스트 rot — 길이 자체가 실패축
- **정의**: 완벽 검색·유리한 배치에도 **토큰 증가만으로** 추론 정확도가 하락(Chroma, 18모델·Claude4 포함).
- **핵심**: 0.92→0.68(수백→3k토큰) · lost-in-middle U자는 context <50% 찰 때만 · "무관한 것 제거"보다 강한 규칙 = **정밀단계 전 총길이 최소화**(compact·subagent offload). 위 "CLAUDE.md 90%-context" 항목을 날카롭게 하는 상위 규칙.
- **근거**: research.trychroma.com · arXiv "Context Length Alone Hurts"(2025-10)
- **적용**: PRINCIPLES §7 context 길이 임계 후보

### 위생 감사 축 — deep-review와 상보 (tech-debt 레시피)
- **정의**: 적대검수(정합성·money-loss)와 별개로 dead code·의존성 취약·doc drift·순환의존을 툴로 인벤토리하는 위생 감사 축.
- **핵심**: 9차원 file-cited 체크리스트 + 스택별 툴 오케스트레이션(Python: `vulture` dead code · `pip-audit` 의존 취약 · `madge`류 순환의존 · `ruff`). "dead code 0" 류 청산 목표를 선언이 아니라 툴 검증으로 집행. ⚠️원 레포(ksimback/tech-debt-skill 529★)는 무라이선스 — 코드 재사용 금지, 체크리스트·레시피만.
- **근거**: ksimback/tech-debt-skill (실트리 열람 2026-07-11 · STOCKBOT 좋아요 배치 vetting)
- **적용**: STOCKBOT flow_V2 S7 청산 게이트 · deep-review.js 위생 렌즈 후보

### 하네스 자동화 아이디어 3종 (instinct 학습·strategic-compact·planner 노드)
- **정의**: 2026-07-11 좋아요 배치에서 걸러낸 자가발전 루프(§5)·리서치 하네스 개선 아이디어.
- **핵심**: ①**instinct 학습**(ECC continuous-learning-v2) — 교훈을 원자 행동+confidence(0.3~0.9)로 쪼개 hook이 자동 관측·백그라운드 저비용 모델이 분석, instinct→cluster→skill로 진화(현 §5 수동 반성보다 자동·정량) ②**strategic-compact** — 임의 auto-compact 대신 논리 경계에서 /compact를 hook이 제안(§7-8 세션 분리의 자동 집행) ③**planner/reporter 노드 분리**(DeerFlow 76k★) — fan-out 조사에서 "재조사 loop-back vs 보고 진행" 결정을 명시적 planner 노드로 형식화(investigate 하네스의 종료 판정 명시화). 전부 IDEA-ONLY — 외부 SKILL.md/hook 코드는 인젝션 표면이라 미도입, 규율만 차용.
- **근거**: arabicapp/everything-claude-code(153★·MIT — "278스킬" 트윗 수치는 마케팅, 실측 ≈16스킬) · bytedance/deer-flow · STOCKBOT `flow_V2/02_external_ideas.md` §2
- **적용**: (후보) main §5 self-improve 사이클서 점진 편입 · investigate SKILL 개선 시

### 하네스 엔지니어링 커리큘럼 (무료 입문 자료 지도)
- **정의**: "모델이 아니라 껍데기(도구·메모리·정지·검증)"를 설계하는 입문 자료 묶음 — 강의 사이트·위키·실전 노트.
- **핵심**: @lucas_flatwhite 하네스 백과(위키독스)·Learn Harness Engineering(한) · @sairahul1 harness engineering 사이트 추천 · @leafmeta 하네스 진화(검증 없는 자기수정=발산). **aibrain PRINCIPLES §7이 SSOT** — 외부 커리큘럼은 온보딩/교육용, 규율 중복 신설 금지.
- **근거**: @lucas_flatwhite·@sairahul1·@leafmeta (2026-07-26 X likes)
- **적용**: 신규 세션/팀 온보딩 참고 · 규율 변경은 PRINCIPLES만

### Agent-Reach — 에이전트 웹/소셜 수집 라우터 (재확인)
- **정의**: AI 에이전트가 X·GitHub·YouTube·웹·RSS 등을 CLI로 긁는 멀티 백엔드 라우터(이미 설치·investigate 배선).
- **핵심**: 2026-07-26 좋아요에서 "에이전트 전용 전망 검색"으로 재유행(@BTCqzy1) — **신규 설치 불요**. doctor로 백엔드 상태 확인 후 사용. 약관·rate limit 준수.
- **근거**: github.com/Panniantong/agent-reach · LEDGER A행 · @BTCqzy1
- **적용**: main/skills/investigate + `agent-reach doctor`

### DeepSeek Harness (dsh) — "Everything is a Plugin" (도구, 미설치 · 공식 확인됨)
- **정의**: DeepSeek 공식 오픈소스 에이전트 하니스 — `deepseek-ai/deepseek-harness`(MIT·TypeScript·2026-08-13 공개, gh api로 공식 조직 확인). 로컬 웹UI + **Cordis** 플러그인 아키텍처.
- **핵심**:
  - 설치 = `npx @deepseek-ai/dsh web` → http://127.0.0.1:3080 · file read·code edit·command run·task delegation · OpenAI 호환 엔드포인트로 커스텀 프로바이더.
  - 설계 논문 = cordiverse/paper "A Programming Paradigm for Spatiotemporal Composability"(1저자 Yifan Shi, 북경대+DeepSeek) — 플러그인 합성을 **temporal composability**(제거 시 부작용 완전 복원 = revertible effects)와 **spatial composability**(선언적·반응적 의존성 = reactive coeffects) 2축으로 형식화, Cordis가 effect tracking·hot module replacement 제공. 플러그인 발견 규약 = GitHub 토픽 `dsh-plugin`.
  - 미검증 잔여: "133 플러그인"(실측 packages/ 54개)·"88페이지 문서"·"Claude Code hooks 무수정 인식"(`.claude`·CLAUDE.md 존재까지만 확인).
- **근거**: @Alan_Earn·@phosphenq (2026-08-16 X likes) → gh api 1차 검증(2차 패스)
- **적용**: `미적용` — Claude Code 하네스가 SSOT. 플러그인 가역성(temporal composability) 개념은 하네스 설계 참고 가치.

### 코드 그래프 컨텍스트 도구 — Graft · graphify (도구, 미설치)
- **정의**: 에이전트가 매 태스크마다 리포를 재탐독하는 "매번 첫 출근" 문제를 코드 그래프 사전 구축으로 줄이는 도구 2종.
- **핵심**:
  - **Graft**(`NanoNets/Graft` — MIT·npm `@nanonets/graft`·Node≥20·텔레메트리 없음): 리포 분석 → 구성요소별 요약·의존성·관계 Markdown 카드 생성. `npx @nanonets/graft init`로 Claude Code에 skill+MCP+hooks+상태바 연결(Cursor·Codex·Gemini 지원). 자체 벤치(툴 호출 −46%·토큰 −42% 등)는 독립검증 없음.
  - **graphify**(`Graphify-Labs/graphify` — Apache-2.0·Python): 코드+문서+SQL 스키마+PDF를 질의 가능한 지식 그래프로(`/graphify` 스킬). **로컬 결정적 AST 파싱·벡터스토어 없음·전 엣지 설명** — 코드유출 금지 지침 부합 방향.
  - 병용 발상(@NicoGarcia_IA): 아키텍처를 **사람용 인터랙티브 HTML + 에이전트용 JSON({nodes,edges,flows})** 로 이원 산출하는 프롬프트 — 문서화 산출물 설계 참고.
  - **"코드 지도 먼저 그리고 고치게 하기" 레시피**(@so_ainsight, 2026-08-05 — Codex 사례): 수정 전에 프로젝트 견취도 HTML 1장을 만들게 한다 — 부품 클릭 시 호출원·관련 테스트·근거 코드 표시 · **주역 부품 20개·추적 흐름 3~5본 상한**(첫 화면에 경계와 주 흐름) · 지도 생성 후 바뀐 부품엔 **stale 표시**. 요지 = "어디를 건드리면 뭐가 깨지나"를 먼저 말하게 하는 장치 — PRINCIPLES 원칙 4(수정 전 구조 분석)의 산출물 형식. 다이어그램 산출 스킬 실물 = `tt-a1i/archify`(MIT, 59k★ — 아키텍처·플로우·시퀀스 검증가능 다이어그램)·`cathrynlavery/diagram-design`(MIT, 38k★ — 에디토리얼 38종). 전역 `artifact-diagramming`이 이미 같은 역할 → 설치 대신 20/3~5/stale 규칙만 차용.
- **핵심 판정**: 기존 serena(LSP 심볼 그래프·설치됨)와 목적 중복 — 도입은 serena 부족 확인 후 1개만 vetting(기존 "코드 의미 그래프 로스터" 항목 게이트 동일).
- **근거**: @_guillecasaus(Graft)·@NicoGarcia_IA (2026-08-16 X likes) → gh api 검증(2차 패스) · @so_ainsight·@yozm_it·@charliejhills(2026-09-13 배치, archify·diagram-design gh api 확인)
- **적용**: `미적용` — serena 우선, 갭 확인 시 후보.

### 코드 의미 그래프 / 토큰 절감 도구 (참고 로스터)
- **정의**: 코드·문서를 그래프로 올려 탐색 토큰을 줄이는 OSS 군(CodeGraph·Graphify·headroom 등 — 리스트클 반복).
- **핵심**: "tool call -90%"류 수치는 미검증 · 방향 = 구조 인덱스+압축 후 LLM · aibrain researcher/Explore·PROJECT_FILE_INDEX와 동형 → **외부 설치 우선순위 낮음**, 필요 시 단일 도구만 vetting.
- **근거**: @opensourcelab9·@so_ainsight (2026-07-26)
- **적용**: `미적용` (필요 시 1개만 후보)

### OpenShip — 셀프호스트 배포 자동화 (B 후보)
- **정의**: 레포 연결 후 스택 인식·자체 서버 배포·브랜치 프리뷰를 노리는 오픈소스 배포기(트윗 주장).
- **핵심**: Vercel/Railway 월과금 회피 목적 · ⚠️ star·기능 미실측 · 프로덕션 시크릿·SSH 권한 표면 큼 → **승인 전 설치 금지** · create/automation 배포 축 후보로만 기록.
- **근거**: @hank_aibtc (2026-07-26)
- **적용**: `미적용` (vetting 대기)

### 스킬 설계 3원칙 — 짧은 description · 구체 트리거 · 라우터형 루트 (OpenAI 1차 문서, 2026-09-13)
- **정의**: 스킬이 "안 걸리거나·엉뚱하게 걸리거나·읽고도 못 쓰는" 세 실패를 막는 설계 규칙(OpenAI "Rethinking skills and prompts for GPT-6 Astra" 원문 대조 — 모델 무관하게 성립).
- **핵심**:
  - **description은 최단**: "언제 쓰는지가 분명해지는 선에서 가능한 한 짧게". 길게 나열하면 글자 예산에서 잘려 매칭이 떨어진다([main/skills README](../../../main/skills/README.md) 신설 게이트 3과 동일 근거).
  - **트리거는 워크플로 단위로 구체화**: "데이터베이스 작업 시" ✗ → "마이그레이션을 추가·변경할 때" ○. 넓은 범주는 오발동과 미발동을 동시에 만든다.
  - **루트 문서 = 라우터(progressive disclosure)**: SKILL.md 본문은 최소로, 상세는 하위 리소스 파일로 두고 필요한 것만 읽게 한다 — 관련 없는 지침을 강제로 읽히지 않는다.
  - **완료 정의를 앞에**: "1차 구현 후 계속 갈지·어디서 멈출지"를 명시(§4 목표계약 ⑥과 동일).
  - **성능 저하의 전형 원인 = 누적**: 스킬 파일에 팁을 계속 "절로 머지"하면 루트가 비대해져 라우터 기능을 잃는다 — aibrain 데크(`write`·`present`가 "누적 앵커")가 정확히 이 위험군. 측정은 [trigger-evals.json](../../../main/skills/trigger-evals.json) + skill-creator eval.
- **근거**: developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra (2026-09-13 fetch, 요지 verbatim 대조) · @OpenAIDevs
- **적용**: 실행 계획 [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §B (데크 전 스킬 description 재측정·루트 라우터화)

### 지식관리·문헌 도구 — llm_wiki · PapersGPT(Zotero MCP) · awesome-rss-feeds (도구, 미설치)
- **정의**: 읽을거리를 "쌓이기만 하는 PDF"에서 "질의 가능한 근거층"으로 바꾸는 로컬 우선 도구 3종 + 방법론 교과서.
- **핵심**:
  - **llm_wiki**(`nashsu/llm_wiki`, 19k★) — Karpathy "LLM Wiki" 방법론(문서→자가갱신 위키) 데스크톱 구현. 한국어 교과서 = chaek.org "LLM-Wiki for scientists"(@joonomics, 무료 — 연구실 온보딩용). aibrain 자체가 이 방법론의 수동 구현이므로 **도구 도입보다 방법론 대조**(문서 승격·중복 갱신 규칙)가 쓸모.
  - **PapersGPT for Zotero**(`papersgpt/papersgpt-for-zotero`, AGPL-3.0, 2.6k★) — Zotero 라이브러리 전체를 로컬 색인해 "이 폴더 논문들의 표본수·p-value 표로" 같은 질의에 **인용 클릭→원문 페이지 이동**. **MCP 플러그인이라 Claude Code에 직결** 가능. ⚠️ "네이티브 C++ 엔진·1,000편 수 분" 주장은 리포 언어 통계와 불일치(@sexyguy 자체 지적) — 속도 주장 미검증.
  - **awesome-rss-feeds**(`plenaryapp/awesome-rss-feeds`, CC0, 2.8k★) — AI·엔지니어링·연구기관 RSS 718개 + 핵심 200 OPML. `investigate` 외부 조사의 고정 피드 후보(agent-reach RSS 채널로 소비).
- **근거**: @sexyguy·@joonomics·@AI_Caffeine·@charliejhills (2026-09-13 배치, gh api 확인)
- **적용**: `미적용` — 논문 조사 파이프가 필요할 때 PapersGPT MCP를 Vetting Gate 후 1순위 · RSS OPML은 investigate 스텝 1.5 고정 소스 후보.

### MCP 서버 로스터 (2026-08 커뮤니티 선호 10종 — 참고)
- **정의**: 에이전트에 붙여 쓰는 MCP 서버 중 반복 추천되는 것.
- **핵심**: Playwright(`microsoft/playwright-mcp`) · GitHub(`github/github-mcp-server`) · Parallel AI(웹 리서치) · Rams · Chrome DevTools · Firecrawl · **Context7**(라이브러리 최신 문서 주입 — 환각 API 방지, 위 "grounding" 항목 ②③과 정합) · Cloudflare · Figma · Postman. aibrain 현행 = claude-in-chrome·Playwright(automation)·Figma 커넥터·wigolo(검색/fetch)로 대부분 커버 → **추가 후보는 Context7 하나**(문서 grounding). 나머지는 필요 시.
- **근거**: @dhruvtwt_ (2026-08-11) — URL 3건만 원문 확인, 나머지 이름만.
- **적용**: `미적용` — Context7은 라이브러리 API 환각이 실측되면 도입.

### 출력 절제·한국어 품질 플러그인 — i-have-adhd · fluent-korean (참고)
- **정의**: 에이전트 응답 형식을 바꾸는 소형 스킬/output-style 2종.
- **핵심**: **i-have-adhd**(`ayghri/i-have-adhd`, MIT, 43k★) — 서론·맺음말 제거, 실행 명령부터, 리스트 5개 상한, 다음 행동 1줄. PRINCIPLES §0(필러 금지·냉정 보고)와 동일 규율 — **설치 불요, 규율 이미 내재**. **fluent-korean**(`snflkd/fluent-korean`, MIT, 1.3k★, 국어학 전공자 제작) — Claude Code output-style 플러그인으로 번역투 제거. 대표님 격식체 규율과 충돌 여부 실측 전 미도입.
- **근거**: @yozm_it·@hmmmmmm1458 (2026-08 배치, gh api 확인)
- **적용**: `미적용` — fluent-korean은 output-style 충돌 테스트 후 판단.

### 2026-09-13 좋아요 관찰 (비등재·게이트)
- **Ponytail**(@_guillecasaus — "코드 생성 80~94% 감소, 쓰기 전 기존 기능·표준 라이브러리 존재 확인 강제") — 원 리포 **미확인**(gh 검색은 포크·벤치 리포만). 규율은 PRINCIPLES 원칙 3·§7-6 via-negativa와 동일 → 도구 아닌 **hook 아이디어**로만 실행 계획 §A.
- **vibe-coding-prompt-template**(PRD→기술설계→AGENTS.md 순서 템플릿) — `specify` 스킬이 커버, 신규 없음.
- **reverse-skill**(APK·펌웨어 역공학 스킬) — 용도 밖, 미등재.
- **약관·보안 경계(전부 reject)**: codex-chatgpt-web(Codex↔ChatGPT 웹 브릿지로 한도 우회) · codebuddy "DeepSeek v4 무제한" · Ox Alpha·Solar Pro 4 한시 무료 · ChatGPT 구독으로 이미지 생성하는 Claude 스킬 — [../models](../models/README.md) "무료 API 우회툴 = APPROVAL 경계" 게이트 동일.
- **Codex "기존 세션 지휘" 오케스트레이션**은 [../agents](../agents/README.md)에 등재.
