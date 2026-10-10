---
title: main/skills — 정석 데크 (무브 하나 = 정석 파일 하나)
summary: 스킬 데크 규칙 — 정석 한 폴더·라우터 SKILL.md·배포 매핑·트리거와 결과 품질 실측.
tags: [skills/deck]
status: active
updated: 2026-09-26
---
# main/skills — 정석 데크 (무브 하나 = 정석 파일 하나)

> **규칙: 한 작업의 정석은 한 폴더 — 루트 SKILL.md는 라우터(≤6KB: 판정·절차 골격·포인터), 상세와 새 팁은 `references/<절>.md`의 해당 절에 머지한다.** 근거 = progressive disclosure·[domains/ai/coding 스킬 설계 3원칙](../../domains/ai/coding/README.md). 새 컴퓨터 이식 = 폴더째([../README.md §설치](../README.md)).
> 발전 = 새 스킬을 늘리는 게 아니라 **이 정석을 깊게**. 완성도 팁(기획서·PPT 등)은 **해당 스킬 `references/` 파일의 절에 머지**(루트에 쌓지 않는다·새 스킬 금지). description은 "언제 쓰는지가 분명한 최단"(≤200자 목표, 워크플로 단위 트리거).

## 🎯 핵심 무브 (계속 벼리는 대상)
| 무브 | 트리거 | 정체 | 정석 파일(SSOT) |
|---|---|---|---|
| **research** 조사 | `/investigate` | 스킬·전역 배포 | [investigate/SKILL.md](investigate/SKILL.md) — 자료조사의 정석. 웹 검색 = `moli-websearch`, 본문 = `moli-webfetch` 경유 |
| **brainstorm** 발상 | `/brainstorming` | 스킬·전역 배포 | [brainstorming/SKILL.md](brainstorming/SKILL.md) |
| **coding** 구현 | 프로젝트 `PLAN.md` + `plan/<주제>.md` + `/writing-plans`·`/root-cause-trace`·`/safe-probe` | 지침+스킬 조합 | PRINCIPLES 작업 흐름 + [writing-plans](writing-plans/SKILL.md)·[root-cause-trace](root-cause-trace/SKILL.md)·[safe-probe](safe-probe/SKILL.md) |
| **검수** review | `/code-review`(내장) · 고위험 독립 검수 = `code-reviewer` 에이전트 | 내장+에이전트 | [../agents/AGENTS.md](../agents/AGENTS.md) §4 — 검수의 정석 |
| **loop** 반복 | `/loop` | Anthropic 내장 | (Anthropic 소유 — 편입만, 재구현 금지) |

## 🧭 skill vs command vs agent (혼란 제거)
- **스킬** = `/이름`으로 부르는 절차 팩. 전역 배포분(`~/.claude/skills/`)은 어느 프로젝트서든 즉시 — **SSOT는 여기, 전역은 배포 사본**(수정은 여기서 → 복사 배포).
- **내장명령** = Anthropic 제공(`/loop`·`/code-review`·`/verify` 등). 데크에 편입만, 재구현하지 않는다.
- **에이전트** = `Agent`로 소환하는 독립 일꾼. 정의 SSOT = [../agents/](../agents/AGENTS.md)(researcher·code-reviewer·test-auditor), 전역 배포 사본 = `~/.claude/agents/`.
- **지침** = 자동 로드 규범(PRINCIPLES). 무브가 아니라 항상 켜진 배경.

## 2군 — 산출물 정석 (도메인 작업용·누적 앵커)
| 무브 | 정석 파일 | 무엇 |
|---|---|---|
| analyze 분석 | [analyze/SKILL.md](analyze/SKILL.md) | 스캔→점수화→등급화→등급별 접근 |
| specify 명세 | [specify/SKILL.md](specify/SKILL.md) | 앱·서비스 기획→PRD·기능명세→MVP 컷→런칭 계기판 + 기획팀·서비스개발팀 편성(2026-08-26 신설, 지식 SSOT=domains/create/product) |
| write 글쓰기 | [write/SKILL.md](write/SKILL.md) | 블로그/보고서/기획서 — 팁은 `write/references/` 에 누적 |
| present 발표 | [present/SKILL.md](present/SKILL.md) | 슬라이드/덱·기획서 — 팁은 `present/references/` 에 누적 |

## 3군 — 승격 스킬 (2026-07-11 vendor→정석 승격 · 대표님 승인, 7계열 재편과 동시)
> 계열 = 에이전트 계열 태그(VERIFY·ORCHESTRATE 등). **주 계열 + 교차사용 태그** 방식(단일 분류 강제 금지 — 스킬은 다계열 소비재).
> **데크 각색**: 원본 팩의 미설치 의존 참조를 이 데크 등가물로 교체 — worktree=Claude Code 내장, 계획 경로=프로젝트 `PLAN.md` + `plan/<주제>.md`. 원본은 `_vendor` 보존.

| 스킬 | 주 계열 | 교차 태그 | 무엇 | 출처 |
|---|---|---|---|---|
| [fp-check](fp-check/SKILL.md) | VERIFY | — | 검수 finding을 증거 기반 TRUE/FALSE-POSITIVE verdict로 판별(3분류 accepted/rejected/uncertain의 절차 SSOT) | trailofbits(스킬 본체만 — 플러그인 agents/hooks 미설치) |
| [variant-analysis](variant-analysis/SKILL.md) | VERIFY | BUILD(디버깅) | 발견 버그의 동류 변종 전수 사냥 — root-cause-trace 종결부에서 호출 | trailofbits |
| [writing-plans](writing-plans/SKILL.md) | ORCHESTRATE | CREATE | 스펙→상세 구현계획 작성(딴 세션 핸드오프 전제, 끝에 실행 인계 절) | superpowers |

> 스킬 eval 러너(트리거·결과 품질·반복 관측)는 스킬이 아니라 도구 = [../tools/skill-eval/](../tools/skill-eval/). 스킬 작성·description 최적화 절차는 `anthropic-skills:skill-creator`.

## 프로젝트 배포 매핑 (전역 vs 프로젝트 — 2026-07-12 확장 · 대표님 지시)
- **판정 기준(대표님 2026-07-12)**: 모든 프로젝트에서 공통으로 쓰일 것 = **전역 배포(symlink)** · 특징적·개성적(도메인/프로젝트 특수) = **aibrain에 보관**(main/skills·domains)하고 필요할 때 끌어다 쓴다.
- **전역 `~/.claude/skills/` = aibrain SSOT symlink 12종**: 핵심 무브 배포분(investigate·brainstorming·root-cause-trace·safe-probe) + 2군 산출물(analyze·specify·write·present) + thinking-models(성과·확률 사고 라우터) + 승격 3종(fp-check·variant-analysis·writing-plans).
- **전역 자체 관리**(aibrain SSOT 아님): agent-reach(자체 인스톨러 — X·레딧·유튜브 등 플랫폼 채널 조회 전용) · opencli-browser · opencli-usage(setup-windows.ps1 이 GitHub 서 설치) · moli-websearch·moli-webfetch(웹 검색·본문 가져오기 고정 경로). 모델독립 교차 검토가 필요하면 `grok` CLI를 직접 쓴다(Codex는 2026-10-10 사용 중단). figma 플러그인은 디자인 작업에서만(인증 후) 쓴다.
- **프로젝트 `.claude/skills/`** = 도메인 고유만: CRYPTO(thinking-* 원자 11 + doubt-driven + observability + security-hardening) · STOCKBOT_V3(v3-quant-design·brainstorming 사본) · 그 외 프로젝트 = 필요분만.
- **끌어다 쓰기(pull) 레시피**: 공통이면 이미 전역에 있다. 특수 자산이 필요하면 `cp -R ~/database/main/skills/<s> <project>/.claude/skills/<s>`(도메인 자산은 `domains/<d>/`에서) — 프로젝트 사본은 cp라 SSOT 수정 후 재복사 필요. 채택 시 [LEDGER](../../guide/LEDGER.md) `adopted_by` 갱신.
- 규칙: SSOT는 여기(main/skills). **전역=symlink(수정 자동 전파) · 프로젝트=cp 사본**(구 "전역 cp 재배포" 서술은 폐기 — 하단 원칙 절과 통일).

## 📏 트리거 실측 (2026-07-12 도입 — 정의가 아니라 수치로 깎는다)
데크 트리거 정확도는 [trigger-evals.json](trigger-evals.json) 뱅크(**현행 67문항** — 도입 43 → 07-19 55 → 이후 확장 → 10-11 motion-video 발동 3·가드 2(id 63~67), **경쟁 모드** — 전역 로드된 실스킬 전체가 선택지)를 [../tools/skill-eval/run_deck_eval.py](../tools/skill-eval/run_deck_eval.py)로 실측한다(중립 아레나 + clean env — 부모 세션 CLAUDE* 변수 잔존 시 중첩 `claude -p` 교착, 2026-07-12 실측). **1차 사이클**: 74%(32/43) → 실패 증거 기반 description 6종 재작성 → **93%**(측정군 36/38 · 오발동 0 유지). 규칙: description 수정 = 뱅크 재측정 통과가 채택 조건(과적합 주의 — 쿼리 1개에 맞춘 수정 금지). **2차 사이클(2026-07-19, 디자인 클러스터 9종 편입 후 — 뱅크 55문항 확장: 신규 발동 7 + 가드 3)**: **가로채기 오발동 0**(기존 스킬이 신규에 트리거를 뺏긴 사례 없음, 가드 3종[백엔드 무발동·PPT→present·차트→dataviz] 전부 유지). 신규 발동 7종 중 6종 즉시 정상, `impeccable`은 영어 나열형 description이 한국어 폴리시 요청에 약해 Bash-first → **한국어 트리거 프론트로딩 + 경계 명시(럭스→premium-design·차트→dataviz) 재작성 후 3/3 통과**(id=46 재통과 + 다른 문구 56·57 일반화, 가드 3종 유지 = 과적합 아님 확인). **잔여 미발동 3종 진단(2026-07-19)**: `variant-analysis`=순수 영어 description의 진짜 갭 → 한국어 전수-사냥 트리거 추가로 **4/4 완치**. `thinking-models`=description에 트리거 이미 있고 프론트로딩해도 "매매전략 수익·성공확률 예측" 질의는 **Fable·Opus 양쪽 모두 Bash-first**(모델이 라우터 대신 직접 조사하러 감 — description 결함 아닌 모델 행동, 추가 튜닝으로 안 잡힘). `loop`=Anthropic 내장 커맨드로 **우리 SSOT에 파일 없음 = 편집 불가**. → description 레버는 여기까지가 한계, 이 둘은 모델 행동/소유권 이슈로 남김. **2026-08-22 범용 디자인 배선**: localization·RTL·글로벌 form 발동 2건과 비UI backend guard 1건(id 60~62)을 추가. 신규 Codex 세션 실측은 `impeccable`·`impeccable`·`root-cause-trace`로 **3/3 통과**. Claude 하니스 재측정은 Windows 소켓 오류로 모델 호출 전 실패해 무효(기존 디자인 3/3 기록은 유지). ⚠️ 측정 주의: weekly limit 도중 소진 시 이후 프로브가 전부 `none`으로 오염됨 → 한도 여유 확인 후 측정, 무효분은 리셋 후 `--only`로 재측정(2026-07-19 실측 교훈).

## 📐 결과 품질 실측 (2026-09-13 도입 — 트리거와 별개 축)
트리거 실측이 "발동했나"만 재는 데 반해 [outcome-evals.json](outcome-evals.json)(12종 × 대표 과업 3건 + 채점표 3~5개)은 **발동 후 산출이 그 스킬의 기준을 지켰나**를 잰다. 채점 기준은 각 SKILL.md 의 완료 정의·게이트·절차 문장에서만 인용한다(발명 금지 — `source` 필드가 그 위치). 러너 = [../tools/skill-eval/run_outcome_eval.py](../tools/skill-eval/run_outcome_eval.py) — ①실행(`claude -p`, 산출물 저장) → ②**fresh-context 채점**(두 번째 `claude -p` 에 채점표와 산출물만 제공, 스킬 본문 비공개) → ③스킬별 순위표(JSON+markdown). 최하위부터 수리하는 것이 이 뱅크의 용도다.
```
python main/tools/skill-eval/run_outcome_eval.py --out-dir <산출디렉터리> [--dry-run]
```
**측정 현황(2026-09-13)**: 조립 검증만 통과(15종·45과업·75 check, `--dry-run`). **실측은 미완** — `claude -p` 가 주간 한도 소진으로 `api_error(rate_limit)` 반환. 한도 리셋 후 15종 순위표 산출이 B3 완료 조건. **규칙(2026-09-14)**: outcome-evals는 월 1회 실측(한도 여유 확인 후)해 최하위 스킬부터 `references/` 수리 — 스킬은 구식으로 남기지 않고 측정→수리로 발전시킨다. **월 1회 자동 실행은 [control 오케스트레이터](../../../control/registry/jobs.json) jobs 등록 후보**(등록하지 않음 — 타 프로젝트 스코프). 등록하려면 `registry/projects.json` 에 aibrain 항목이 먼저 필요하다(2026-09-13 실측: 등록 프로젝트 10종에 aibrain 없음).
> ⚠️ 러너 공유 결함 1건 수리(2026-09-13): `run_deck_eval.clean_env()` 가 Windows 필수 `SystemRoot` 를 떨궈 `claude` 가 **모델 호출 전에** rc=1·stdout 0바이트로 죽었다 — 프로브 전량이 조용히 `none`(무발동)으로 기록돼 측정이 거짓 정상이 되는 경로였다(구 "Windows 소켓 오류로 재측정 무효"와 같은 계열). keep 목록에 Windows 필수 변수를 추가해 수리, stdout 11,791바이트 수신 확인. **trigger-evals 재측정도 이 수리 뒤에 해야 유효하다.**

## 🚧 무브 신설 게이트 (2026-07-05 리서치 근거 — 함부로 늘리지 않는다)
> 발전 = 무브를 늘리는 게 아니라 **기존 무브를 깊게**([no-over-engineering] 철학). 신설은 아래 3게이트를 **전부** 통과할 때만.
1. **반복 임계** — 같은 작업을 **주 3~4회 이상 같은 맥락**에서 반복하는가? (아니면 자연어로 그때그때 처리 — 정량 임계는 단일 블로그 출처라 참고값, 정신만 채용)
2. **중복 아님** — 기존 핵심 무브+2군·지침(PRINCIPLES)에 매핑 안 되는가? 절반이라도 커버되면 **신설 대신 그 무브에 절 추가**.
3. **부채 감내** — 스킬을 늘리면 **description이 글자 예산에 맞춰 잘려 매칭 정확도가 떨어진다**(리서치 확증, code.claude.com/docs/skills). 이 손실보다 이득이 큰가? auto-발동 스킬은 통제 어려움 → 예측가능 워크플로는 명시적 명령이 낫다.

게이트 1(반복 임계)의 **입력 데이터는 관측으로 만든다**(수동/월간 — 새 훅을 붙이지 않는다. Stop 훅은 `~/.orca/agent-hooks/claude-hook.cmd` 가 이미 점유): `python main/tools/skill-eval/observe_repeats.py --days 30` → 트랜스크립트에서 서로 다른 세션 3회 이상 반복된 명령 프리픽스를 [sources/inbox/skill-proposals.md](../../sources/inbox/skill-proposals.md) 에 멱등 append(판정 열은 사람이 적고 재실행해도 보존).

**비채택 기록**(재조사 방지 — 위 게이트로 거른 것):
| 후보 | 생태계 빈도 | 비채택 사유 |
|---|---|---|
| git `ship`(commit/PR/issue) | 최다(6+팩·네이티브) | aibrain=md창고 커밋 경량 + 자동커밋은 승인 원칙 위반 — 커밋은 대표님 요청 시에만 |
| `map`(codebase 이해) | 4팩 | 신설 대신 Explore·`researcher` 에이전트가 담당 |
| context/session handoff | 3팩 | MEMORY.md + 완료 보고 증거기록이 절반 커버 — 신설 이득 낮음 |
| deps/보안 감사 | 3팩 | `safe-probe` 인접 + 도메인 특수 → 범용 데크 아닌 프로젝트 QA 에이전트에 |
| refactor 전용 | 3팩 | PRINCIPLES 최소 변경 + thinking-models via-negativa가 커버 |
| docs·deploy·perf | 각 3팩 | docs=`write` 중복 · deploy=배포 프로젝트 부재 · perf=단일팩 편중(교차 약함) |

## 🗄️ 참고 창고 `_vendor/` (인덱스 제외 — 뒤지지 말고 필요분만 복사)
스킬팩 raw clone. 핵심 무브로 대개 커버, 없을 때만 해당 팩에서 하나 복사. 목록 = [skills.index.json](skills.index.json).
| 팩 | 수 | 쓸모 |
|---|---:|---|
| `superpowers` | 14 | 요건→계획→TDD→서브에이전트 자가검토(v6.1.1) |
| `cc-thinking-skills` | 39 | 사고 프레임워크 원자(전역 `/thinking-models`가 대개 커버) |
| `trailofbits-skills` | 7 | 검수 렌즈(fp-check·variant-analysis·differential-review 등) |
| `anthropics-skills` | 2 | 공식 mcp-builder 등(스킬 작성 절차는 `anthropic-skills:skill-creator`로 사용) |
| `agent-skills` | 3 | doubt-driven·observability·security-hardening (2026-08-16 crypto 사본서 회수 — 원 24종 팩은 07 정리로 소실) |

> 구 등재 5팩(mattpocock-skills 35·yao-meta-skill 11·sovereign-skills 12·most-capable-agent-system-prompt·구 agent-skills 24)은 **2026-07 정리로 실물 부재** — 2026-08-16 표에서 제거(재필요 시 LEDGER §1 행의 repo 에서 재클론).

## 원칙
- **정석 표준 절** = 언제 → 절차 → 서브에이전트(누구+지침) → **장비 4분류(명령어·스킬·MCP·CLI)** → 누적 규칙. 장비는 **호출 계약만 인라인**(트리거 조건+호출 1줄+폴백 순서), 도구 전문 복사 금지(드리프트·컨텍스트 rot). MCP 현황 = [../installed.yaml](../installed.yaml) `mcp:` 절 — **분기 1회** 트랜스크립트 tool_use 실사용 수로 `in_use`/`standby`를 재분류한다(사용 0 = standby 강등, 새 후보는 AGENTS §5 게이트).
- **핵심 무브는 표면 first-class** — `_vendor`에 묻지 않는다("있다≠보인다").
- **작업형 스킬은 여기로 수렴** — 도메인 `skills/`는 주제 고유 앱만. 도입은 [../agents/AGENTS.md](../agents/AGENTS.md) §5 외부 도구 도입 게이트.
- **전역 배포 = 표준 세트만** — 전역 스킬을 늘리면 트리거가 과밀해진다. 새 방법론은 정석 파일에 절로 흡수가 기본. agent-reach는 investigate의 소셜·영상 채널 장비로 등재.
- **전역 배포 = symlink**(2026-07-11 실물 확인·통일) — `ln -s ~/database/main/skills/<name> ~/.claude/skills/<name>`. SSOT 수정이 자동 전파돼 재배포 불필요(구 "cp 재배포" 서술은 폐기). 프로젝트 배포만 사본(cp)일 수 있음 — 그 경우만 수정 후 재복사.
