# 1-raw — Fable/Opus 정밀도·스킬·지침 업그레이드 (2026-07-03 수집)

> 날것 덤프. 리서처 3인(정밀도 기법·스킬/하네스 업그레이드·Claude Code 정밀화 기능) 병렬 조사. 선별 전.
> ⚠️ 정직 캐비엇: superpowers ★ 실측 ~245k(검색값 201k 오류) · VoltAgent "1000+ skills"·aggregator ★는 자기보고 마케팅(미감사) · Sentry/skill 설명은 카탈로그 요약(각 SKILL.md 미독) · "aibrain가 X 없음" 주장은 PRINCIPLES §7·AGENTS.md 로드 범위 한정(전 corpus 미grep).

## A. 정밀도·정확도 기법 (Anthropic 1차 문서 기반)
- **[A] 진척 주장 tool-result 대조**: "진척 보고 전 각 주장을 이 세션 tool 결과로 감사, 증거 있는 것만 보고" — Anthropic "조작된 상태보고를 거의 제거"(측정). 재사용 리터럴 스니펫. src: platform.claude.com/.../prompting-claude-fable-5
- **[A] fresh-context 검증 서브에이전트 > 자기비판**: 리뷰어는 diff+기준만 봄(추론과정 안 봄) → 자기 기준으로 채점. + "[X]마다 스펙 대비 서브에이전트 검증". src: prompting-claude-fable-5 · code.claude.com/best-practices
- **[A] reviewer-bias 캐비엇**: "gap 찾으라 하면 건전해도 만든다 → 모두 쫓으면 over-engineering". 수정: correctness/명시요구만 flag, 나머지 optional. src: best-practices
- **[A] semantic identifier > UUID**: tool 응답에 의미있는 필드(name·file_type, not uuid) → "검색 환각 유의미 감소". src: anthropic.com/engineering/writing-tools-for-agents
- **[A] actionable error message**: tool 에러는 올바른 호출형식+구체 개선책 제시(raw traceback 금지) → 시행착오 루프 감소. src: writing-tools-for-agents
- **[B] context rot = 길이 자체가 실패축**: Chroma(18모델, Claude4 포함) — 100% 완벽 검색·유리한 배치에도 토큰 증가만으로 추론 0.92→0.68(수백→3k토큰). lost-in-middle U자는 <50% 찰 때만. arXiv: 길이만으로 13.9~85% 하락. → 관련해도 총길이 줄여라, 정밀단계 전 <50%. src: research.trychroma.com · arXiv(2025-10)
- **[A] effort 티어 = 정밀 레버**: "코딩/agentic은 xhigh로 시작". max="비용 큰데 이득 작고 구조화출력서 overthinking". Opus4.7+ effort 엄격 준수 — "shallow면 프롬프트 우회 말고 effort 올려라". xhigh/max엔 max_tokens 크게(64k). src: platform.claude.com/.../effort
- **[A] 리터럴 지시이행 → acceptance-criteria가 정밀 결정**: "Opus4.7 리터럴 해석 — 12 acceptance criteria면 12개 체크, 모호 의도면 모호 구현". Fable5: 단계 아닌 결과+성공기준 명시. src: opus-4-7-best-practices · prompting-claude-fable-5
- **[A] anti-overengineering 가드블록(리터럴)**: 고effort는 필요이상 정리/추상. Anthropic 카운터블록: "task 넘는 기능/리팩터/추상 금지... 불가능 시나리오 에러핸들링 금지, 경계에서만 검증". 원칙5/6/7·via-negativa의 실행텍스트. src: prompting-claude-fable-5
- **[A] assessment-not-action 경계(리터럴)**: "문제 서술/생각 중이면 산출물=평가, 요청 전 수정 금지. state-변경 명령 전 증거가 그 행동 지지하는지 확인 — 패턴매치 신호가 다른 원인일 수 있다". Iron Law + "패턴매치 ≠ 근본원인" 신규 뉘앙스. src: prompting-claude-fable-5
- **[B] De-Hallucinator**: 비슷한 이름 project API 검색→실제 심볼로 반복 재프롬프트 → 없는/변형 API 환각 방지. read-before-edit의 tooling판(symbol-index). src: arxiv.org/pdf/2401.01701
- **[A] 크로스런 memory + 위생규칙(리터럴)**: Fable "이전 런 교훈 기록 시 특히 우수". "파일당 교훈 1개+상단 1줄요약, 정정AND확정접근 둘다 이유와 함께, repo/history가 이미 기록한 건 저장 금지, 중복 말고 기존 갱신, 틀린 노트 삭제". src: prompting-claude-fable-5
- **[A] reasoning-echo 위험(Fable 특정)**: "내부추론을 응답텍스트로 echo/전사/설명하라" 프롬프트 → reasoning_extraction 거부 → Opus4.8로 silent fallback(최상모델 상실). 구조화 thinking 블록 읽어라. src: prompting-claude-fable-5
- **[B] verbatim 전달 채널**: "tool 입력은 요약 안 됨 → 온전 도착". send_to_user류 tool로 정밀 산출물(정확 명령·file:line·계산값) 무손실 전달(모델 요약은 drift). src: prompting-claude-fable-5

## B. 스킬·하네스 업그레이드 (repo·문서 기반, aibrain 실파일 대조)
- **[A] anthropics/skills — skill-creator·mcp-builder**: 공식 17스킬(~158k★). skill-creator=SKILL.md 스캐폴드/검증. → self-improve §5.2 스킬자작의 정본 생성기. src: github.com/anthropics/skills
- **[A] Trail of Bits skills(언어무관 5종)**: differential-review(diff+git-history), fp-check(finding 주장 전 필수 게이트=UNPROVEN cap 강화), variant-analysis(같은 버그류 전수=원칙11), audit-context-building, static-analysis. → deep-review.js 렌즈로. src: github.com/trailofbits/skills
- **[B] Anthropic 멀티에이전트 effort-scaling**: Opus리드+Sonnet서브 = 단일Opus 대비 리서치 +90.2%(단 ~15× 토큰). 규칙: simple=1/3-10콜, 비교=2-4/10-15콜, 복잡=10+. 부정: 멀티는 "대부분 코딩"서 해로움(공유맥락/의존). → AGENTS §3에 콜예산 명문화. src: anthropic.com/engineering/multi-agent-research-system
- **[B] Anthropic context-engineering 4원시**: compaction·structured notes(200k 전 외부기억)·JIT retrieval(내용 아닌 경로/쿼리 전달)·subagent isolation. JIT=grep-first 정합, "payload 아닌 identifier 전달" 명문화·긴작업 scratchpad 교리. src: anthropic.com/.../effective-context-engineering
- **[A] superpowers 6.x 재풀**: aibrain 벤더본 stale(Jun-26). 6.x=리뷰 "싸고 엄하고 game 어렵게" ~2× 빠름/-50% 토큰 + 2단계(스펙준수→코드품질). ~245k★ v6.1.1. src: github.com/obra/superpowers
- **[B] GitHub Spec Kit**: /specify→/plan→/tasks→구현 4단계 SDD. agent-skills SDD와 중복 — /tasks bite-size chunker delta만. src: github.com/github/spec-kit
- **[B] Hooks 3티어 래더**: Command(shell)→Prompt(단일턴 LLM 보안평가)→Agent(툴 가진 서브). PreToolUse <100ms·fail-open+timeout, heavy는 SessionEnd/CI. → aibrain shell→full-subagent 사이 Prompt-tier 중간단 추가. src: code.claude.com/hooks-guide
- **[B] MCP 2025-06-18 structured output**: tool outputSchema/structuredContent(검증된 JSON) + elicitation. → 커스텀 MCP/exa·agent-reach 래퍼에 outputSchema 요구 → deep-review.js가 prose regex 아닌 JSON 기계검증. src: modelcontextprotocol.io
- **[B/A] Sentry code-review skill**: 실 stacktrace+breadcrumb+trace를 리뷰/수정에 주입(가설 아닌 실패 근거). → root-cause-trace가 실로그 먼저(원칙13). 프로젝트 telemetry 있으면 A. src: VoltAgent 카탈로그
- **[A] ToB agentic-actions-auditor**: GitHub Actions YAML의 AI-injection(PR제목·이슈·커밋이 elevated CI agent 도달) 감사. Vetting §4-2/§4-6. CI서 agent 돌면 채택. src: trailofbits/skills/.../agentic-actions-auditor
- **[B] VoltAgent/awesome-agent-skills**: 공식+커뮤니티 1000+ 스킬 인덱스(discovery). self-improve §5.4 fan-out 원천 — 단 wholesale 금지(cat-8 공급망 게이트), 개별 pin. src: github.com/VoltAgent/awesome-agent-skills
- **[A] 유휴 ollama를 <indep-model> 배선**: AGENTS §4는 2축 독립(맥락+모델) 명시하나 ollama qwen2.5-coder:7b 설치됐지만 idle → 모델독립 채널 설계됐으나 미가동(verdict가 "self-reviewed, no cross-model" 자기라벨). → deep-review.js가 고위험 시 REFUTE 렌즈 1개를 ollama로. **소유 자산으로 최고레버리지·검수계약 정직성갭 해소**(7B 저역량=권위 아닌 추론다양성). src: known:installed.yaml + AGENTS.md §4
- **[B] fan-out은 검증가능한 만큼만 + 병렬 tool-call**: 서브↑=토큰↑+리뷰부담↑. Claude Code 기본 max_threads=6·max_depth=1(중첩 off). → §3 "3-5"에 "리드가 실코드 대조가능한 만큼" + 서브에 tool-call 배치 지시. src: addyosmani.com/code-agent-orchestra

## C. Claude Code 정밀화 기능 (기능 매트릭스 — 일부 버전주장은 미검증 처리)
- **[A] 지속 지시층**: CLAUDE.md(project+user, @import, <200줄) · auto-memory(MEMORY.md 200줄 자동로드) · path-scoped rules(.claude/rules, YAML paths glob).
- **[A] 실행 게이팅**: permission modes(plan 기본화 `defaultMode:"plan"`) · allow/ask/deny 규칙 · hooks(PreToolUse/UserPromptSubmit, exit2=block) · protected paths.
- **[A] 맥락 격리**: skills(disable-model-invocation로 온디맨드) · subagents(별 컨텍스트) · MCP tool search(지연로드) · /context(로드 진단).
- **[A] 검증**: plan mode(탐색→제안→승인) · verification-before-completion(명령출력 인용 강제) · checkpoints(Esc Esc 되감기).
- **[A] 전용 에이전트**: code-reviewer(opus 하한)·test-auditor·researcher — 별 컨텍스트·증거기반.
- **[A/B] 모델·워크플로**: subagent model override(고위험 opus 고정, A) · git worktree 병렬(A) · /compact(CLAUDE.md 재로드, B) · sandbox.enabled(B) · /doctor(B).
- ⚠️ 매트릭스 일부(auto-memory 플래그명·.claude/rules·Auto Mode·managed-settings·"v2.1.200+ 검증")는 에이전트 자기보고 — 채택 전 실제 Claude Code 문서로 재확인 필요.
