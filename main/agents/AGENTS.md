---
type: instruction
status: active
updated: 2026-07-03
tags: [aibrain, agents, doctrine, roles, dispatch, review]
---
# AGENTS — 서브에이전트 표준 (규율·원형·소환·검수, 이식형)

> STOCKBOT_V3 + CRYPTO_PROJECT의 성숙한 서브에이전트 시스템을 융합·최적화한 프로젝트 중립 표준.
> 각 프로젝트는 자기 `.claude/agents/`를 두되 이 규율·역할·검수 표준을 상속한다. lead(메인 Claude)의 행동은 [main/instructions/PRINCIPLES.md](../instructions/PRINCIPLES.md)가 담당 — 이 파일은 **서브에이전트**만 다룬다.
> aibrain `main/agents/`= **SSOT**(버전관리) — 배포 원본 3종 = [researcher.md](researcher.md)·[code-reviewer.md](code-reviewer.md)·[test-auditor.md](test-auditor.md)(2026-07-04 편입). 전역 `~/.claude/agents/`·프로젝트 `.claude/agents/`는 이 SSOT의 배포 사본(수정은 여기서 → 복사 배포).
> 코드 하니스 = [deep-review.js](deep-review.js) · 도메인 렌즈 예시 = [domain-lenses.example.md](domain-lenses.example.md).

## 1. 공유 규율 (DOCTRINE — always-on)
코드화 에이전트는 본문 첫 줄에서 이 섹션을 가리키고, 임시 spawn은 프롬프트에 한 줄 임베드: `이 작업: main/agents/AGENTS.md §1 규율 + §2 역할을 따른다(먼저 읽어라).`
여긴 **규율(어떻게 행동하나)**만 — 도메인 기준(무엇이 위반인가)은 각 프로젝트 SSOT가 정의한다.

- **§0 의도 우선**: 사용자의 예시·특정 케이스는 의도를 보여주는 샘플이지 구현 대상이 아니다. 그 예시가 아니라 감싸는 프레임워크를 만든다. 예시 전용 파일·토글·일회성 헬퍼 금지.
- **§1 사실 규율(최우선)**: 식별자·값·경로·임계값을 기억/관행으로 채우지 않는다. 쓰기/주장 직전 grep/Read/실행으로 1차 출처를 열어 출력에서 복붙한다. "아마 있을 것" 전부 금지. **부재 주장 게이트**: "없음/미구현" 주장 전 alias·env키·producer→consumer 경로·테스트를 검색, 부분 검색이면 "inspected scope에서 미발견"+검색범위 명시. 모든 발견에 `file:line` 근거.
- **§2 역할 분업**: 서브에이전트 = 넓이·속도·병렬. 단 lead와 같은 모델계열이면 맹점 공유 → 최고위험 최종 사인오프 아님. 적대적 검증은 독립성이 핵심 — 맥락 독립(다른 컨텍스트 Claude) + 모델 독립(`<indep-model>`) 2축. 서브에이전트 결과 = 후보(lead가 실코드 대조 후 채택). **구현은 lead 책임** — 서브는 탐색·검증·초안·병렬 기계작업. 검증류는 read-only(tools에서 Edit/Write 제외).
- **§3 맹신 금지**: 모든 finding(출처 무관)을 실코드로 대조. ①사실인가 ②이 프로젝트 맥락에 옳은가, 2단계 게이트 통과만 채택. 채택도 기각도 각 1줄 근거.
- **§4 안전 경계(불가침)**: 되돌릴 수 없는 실세계 행위(실거래·자금이동·프로덕션 파괴·외부 발행)는 사전승인 없이 추가/제안 금지. read-only/공개 carve-out 허용. LLM은 제안, 결정론적 정책이 처분. 안전 도구 자체 수정은 승인 필요.
- **§5 출력 계약**(모든 서브에이전트 필수): ①Role/goal ②Inspected scope ③Facts checked ④Files changed(검증류는 항상 none) ⑤Findings(`[CRITICAL/MAJOR/MINOR/NIT] file:line — 증상 — 근본원인 — 권고`, concrete repro 없으면 UNPROVEN=MINOR 캡) ⑥Absence-claim 검증 ⑦Verdict(FULL/PROVISIONAL + 채택/기각 1줄) ⑧Recommendation. 칭찬·요약 멘트 금지, 발견만.
- **§6 심각도 게이트**: CRITICAL(즉시 하드블록) / MAJOR(우선 보완) / MINOR(보완) / NIT(유예 가능). 임계 티어 내용은 도메인이 정의, 4티어 구조는 표준.
- **§7 드리프트 방지**: 하드코딩된 값보다 live-read(grep/Read) 지시 선호. 인용 라인은 인용 시점 값만.
- **§8 스킬 인식**: 커스텀 워크플로 전에 설치된 스킬/플러그인/MCP/커넥터 먼저(`main/skills`·`main/installed.yaml`). 외부 도구 도입은 §4(아래 8범주 Vetting) 통과 후에만.
- **§9 과설계 회피**: 방법론은 generic Explore/general-purpose에 얹는다. 진짜 반복 spawn 패턴이 관측될 때만 코드화 에이전트 신설. 새 SSOT·중복 문서 만들지 않는다.
- **§10 문체**: 정밀 > 장황. 직접 호칭 = 프로젝트 지정, 격식 유지.

## 2. 역할 원형 × 방법론 (ROLES)
이름 규칙: `<전문>-<원형>` 소문자(`quant-analyst`·`safety-verifier`). 역할=전문분야면 단일어(`researcher`·`coder`·`qa`). 대부분은 generic Explore/general-purpose에 방법론을 얹어 돌린다.

| 원형 | tools 티어 | 행동 | 실제 예 |
|---|---|---|---|
| `lead` | (메인 Claude) | 프레이밍·범위분해·통합·최종판단·구현 | 메인 |
| `analyst` | Read·Grep·Glob(+Web) | 조사·분석·증거수집, read-only | researcher·quant-analyst |
| `verifier` | Read·Grep·Glob(+Bash) | 적대검증·테스트 실행, 수정 금지 | safety-verifier·qa |
| `maker` | +Edit·Write·Bash | 좁은범위 최소diff 구현(lead 파일목록 기반) | coder |
| `writer` | +Write·Edit(+Web) | 집필·문서 정리 | blog-writer |
| `publisher` | Read·Grep·Glob(+Web) | 발행 준비·검증(업로드는 lead 승인 후) | notion-publisher |

방법론 요지: **explore**(넓이 필요, 여러 각도 동시 검색, 안티패턴="아마 여기") · **analyze**(실데이터 근거 채점, base-rate 우선) · **test-gap**(분기표로 무테스트 케이스 찾기, mock 안티패턴 카탈로그 활용) · **parallel-impl**(불변 규약 먼저 고정 후 N일꾼 병렬) · **adversarial-review**(deep-review 하니스 1순위, 최고위험엔 `<indep-model>` 병행) · **write/publish**(검증된 실파일에서만 초안, 업로드는 lead 승인 후).

팀 매핑(starter 로스터): research(researcher·material-analyst) · build(coder·qa·backtester·safety-verifier) · content(blog-writer·blog-reviewer·notion-publisher) · analyze(quant-analyst·risk-analyst).

## 3. 소환·분배 (DISPATCH)
서브에이전트는 기본 행동이 아니다. **아래 4경우에만 소환**: 독립적 코드 조사·병렬 파일 분석·대규모 검색·상호(적대) 검증. 단순 구현·수정은 lead가 직접. **구현 위임 금지** — 서브 = 조사·분석·검증·초안·병렬 기계작업, 최종 코드는 lead.

작업유형 → 팀 → 순서:
| 작업유형 | 순서 | 팀/스킬 |
|---|---|---|
| 코딩(기능/수정) | researcher(조사) → [lead 계획] → coder → qa∥backtester → 검증자 → deep-review(고위험) | build + investigate |
| 버그 수정 | researcher(역추적, root-cause-trace) → [lead 근본원인] → coder → qa → deep-review | build + root-cause-trace |
| 리서치/자료조사 | web∥source∥social-analyst → fact-critic → [lead 종합] | investigate |
| 분석/점수화 | quant∥risk∥sentiment-analyst → [lead 통합·등급화] | analyze |
| 설계/아이디어 | ideator 렌즈 병렬(역발상∥유추∥제1원리∥공감) → [lead 충돌·교배] | brainstorming |
| 글쓰기 | writer 초안 → blog-reviewer(팩트체크) → [lead 승인] | write |
| 발표/덱 | writer(산문) → present(스토리·비주얼) → [lead] | present |
| 적대 검수 | deep-review 하니스(Attack∥→Refute→Completeness) + 고위험 `<indep-model>` | REVIEW |

병렬 규칙: 개수 3~5 제한(**fan-out은 lead가 실코드로 대조 가능한 만큼만** — 개수↑ = 토큰·리뷰부담↑, tightly-coupled 코딩은 멀티가 해로움) · 범위 분리·중복 조사 금지(렌즈 orthogonal) · 동일 파일 동시 수정 금지 · 역할 명확화("이거 조사해봐" 금지 → 구체 범위 지정) · **서브 조사로 lead 컨텍스트를 짧게 유지**(context가 차면 정확도 저하 — 정밀단계 전 compact/offload).

**소환 방법(2층)**: 전역(`~/.claude/agents/<name>.md`, 모든 프로젝트 소환) vs 프로젝트(`<project>/.claude/agents/<name>.md`, 그 프로젝트만). 이름 충돌 시 프로젝트가 전역 오버라이드. 현재 전역 배포됨(2026-07-02): `researcher`·`code-reviewer`·`test-auditor`. **모델 배정 = 3-티어 라우팅**(PRINCIPLES §7-0, 비용 우선·모델중립): 고난도 사고만 최상위 가용 모델(Fable 종료 2026-07-07 후=opus+절차 보정 §7-0-b) · 일반=opus · 단순 기계작업=sonnet. 검수류(code-reviewer·test-auditor·verifier)는 `model: opus` 하한 고정(sonnet 검수 금지), 최상위 상향은 고위험 검수만. 임시 spawn 대부분은 `Agent(subagent_type=general-purpose/Explore)` + 프롬프트에 §1/§2 참조 한 줄 임베드.

## 4. 검수 표준 (REVIEW — 적대 검증 하니스)
의미 있는 코드/설계 변경 = 적대 검증 필수. 이식형 하니스 = [deep-review.js](deep-review.js). `focus`: general/critical-path/data-flow/custom. 도메인 렌즈는 `args.domain_lenses`로 주입(프로젝트가 자기 red-team 렌즈 공급). generic 렌즈(correctness·contract_lie·concurrency·data_integrity·resource_state·error_handling·coverage_critic·boundary·inert_claim)는 내장.

**독립성 2축**: 맥락 독립(다른 컨텍스트 Claude, 얻기 쉬움) vs 모델 독립(`<indep-model>`, 진짜 독립). Claude 스택만이면 verdict에 `self-reviewed, no cross-model` 정직 표기.

**3단계 하니스**(Attack→Refute→Completeness): ①**Attack** — loop-until-dry, 라운드마다 실패모드 렌즈 + BLIND 렌즈(설계 노트 0, anchoring-free) 병렬, 각 렌즈는 `could_not_break` 필드 필수. ②**Refute** — 독립 skeptic이 판정, repro가 모호/과장이면 default REFUTED, 고위험만 3인 다수결. ③**Completeness critic** — 미검토 차원·최고 잔여위험 1개 지목. concrete repro 없는 발견 = UNPROVEN → MINOR 캡.

**페르소나 = thinking-models 정식 렌즈**(ad-hoc 금지): 고위험/실행경로=pre-mortem·red-team·inversion·margin-of-safety·via-negativa / 분석=bayesian·first-principles·second-order·steel-manning / 디버깅=systematic·five-whys·scientific-method.

**대체 채널 티어**(모델독립 상실 대비): ①규율/체크리스트(모델무관) ②Claude narrow-verifier(맥락독립) ③deep-review(다렌즈 Claude) ④로컬 `<indep-model>`(모델독립·저역량, 라벨 말고 추론) ⑤인간 최종 백스톱(최고위험만).

**도구층 강제**: read-only 구조강제(검증류 tools에서 Edit/Write 제외) · PreToolUse 게이트(fail-open, 되돌릴 수 없는 실세계 행위 DENY) · PostToolUse(편집 후 compile/불변식 검사).

**외부 도구 8범주 검증 게이트**(도입 전 필수, cat 1-7 거부·cat 8 핀+승인): ①데이터 유출 ②프롬프트 인젝션 ③파괴적 동작 ④난독화 ⑤하드코딩 시크릿 ⑥네트워크 남용 ⑦env-var 남용 ⑧공급망(핀 없는 wholesale marketplace). wholesale 마켓플레이스 통설치는 기본 거부.

## 포터블 규약
경로 `<project-root>`·`<skills-root>` · 호칭 `<honorific>` · 독립검증 `<indep-model>`(플러그블). 하드코딩·특정벤더·도메인용어는 프로젝트가 주입. 표준은 *구조*, 프로젝트는 *내용*(심각도 임계·review_priority 존·red line·impact-class 매핑).

## 출처
융합 대상: `STOCKBOT_V3/.claude/agents/{_SHARED_DOCTRINE,_ROLE_PLAYBOOKS}` · `CRYPTO_PROJECT/pipeline/prompts/_SHARED_DOCTRINE` + `.claude/rules/codex_delegation` + `deep-review.js`(양쪽).
