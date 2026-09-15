# PLAN — aibrain (열린 작업만)

> 규격 = [main/instructions/PROJECT_LAYOUT.md](main/instructions/PROJECT_LAYOUT.md) §2. **열린 것만 적는다.** 닫히면 줄을 지우고 [CHANGELOG.md](CHANGELOG.md)에 한 줄.
> 커서(지금·다음) = [aibrain/state/STATUS.md](aibrain/state/STATUS.md) · 완료 = [CHANGELOG.md](CHANGELOG.md) · 화면 = [docs/aibrainplan.html](docs/aibrainplan.html).
> 신설 2026-09-15. 이 파일 이전의 계획은 `flow/team-os/plan.md`(13 Task, 전량 닫힘)와 `.goal-lock-progress.md`가 나눠 갖고 있었다.

## 0. 큰 그림 — 무엇을 만들면 끝인가

**최종 완성 형태 (측정 가능)**

> **작업 하나를 던지면 11개 팀이 스스로 라우팅·실행·검수하고, 그 전 과정이 바이트 증거로 남아 데스크톱 앱에서 열람·재사용되는 상태.**
> 판정식 = ① `pwsh .\scripts\verify-team-os.ps1` **exit 0 + `failed: 0`** ② 역할 슬롯 **33/33 이 `unassigned` 아님** ③ scheduler·실행기가 사람 개입 없이 한 WorkPacket을 `submit → route → evidence → review → complete` 까지 통과시킨 실행 기록 1건 이상.
> 근거: ①은 [guide/TEAM_OS.md](guide/TEAM_OS.md):233 · [flow/team-os/design.md](flow/team-os/design.md):142 가 규정한 **단일 완료 게이트**. ②③은 같은 문서 :215·:192 가 "v1 범위에 아직 포함하지 않는다"고 명시한 **운영 가동 층**이며, "끝"을 게이트 통과가 아니라 실가동으로 본다는 해석은 `가정` — 대표님 확인 대상(OWN-1).

**축이 둘이다.** 위 판정식은 *제품 축*(Team OS)에만 적용된다. *창고 축*(지식·작업방식 환류)은 [README.md](README.md) §3·[guide/GUIDE.md](guide/GUIDE.md) §2 에 **종료 조건 없는 상시 루프**로 기술돼 있고, 종료 대신 **건전성 지표**로 관리한다(BP-4).

| ID | 목표 | 완성 기준 | 관련 항목 |
|---|---|---|---|
| BP-1 | Team OS 실행 계약 — 레지스트리·결정적 라우팅·append-only 원장·바이트 증거·독립 검수 | `verify-team-os.ps1` 10 스테이지 0 실패(재실행 기준) | TEAM-5 · EVAL-3 |
| BP-2 | 소비 표면 — 데스크톱 앱이 팀·교훈·아카이브·RAG를 live/stale 구분해 보여줌 | 앱 nav 항목이 전부 실런타임 데이터에 연결(조립 4층 확인) | SURF-1 · SURF-2 |
| BP-3 | **운영 가동** — scheduler + 서비스 인증 실행기 + 역할 슬롯 실배정 | 33/33 배정 · 무인 WorkPacket 1건 완주 · 클라우드 인증 경로 검증 | TEAM-1 · TEAM-2 · TEAM-4 |
| BP-4 | 창고 건전성 — 환류 자산이 전 프로젝트에 실제로 배포되고 색인·링크가 안 깨짐 | LEDGER "(전 프로젝트 대기)" 0건 · 링크 BROKEN 0 유지 | KNOW-1 · KNOW-2 |
| BP-5 | 저장소 표준 정합 — PROJECT_LAYOUT §1·§2·§3 을 자기 저장소에 적용 | 루트가 허용 목록과 일치 · 계획 3파일 존재 · 커맨더센터 등록 | STD-1~STD-5 |
| BP-6 | 스킬 데크 실측 — 발동률·성과를 수치로 순위화 | outcome-evals 15종 + trigger-evals 실측 완료 | EVAL-1 · EVAL-2 |

**완성 목표 형태 — 파이프라인 10단.** 완성 = 아래 10단이 한 줄로 이어지고 각 단의 열린 항목이 0이 된 상태.

`기준선 → 레지스트리 → WorkPacket·라우팅 → 원장·증거 → projection → 운영 명령군 → 신뢰 RAG → 소비 표면 → 통합 게이트 → 운영 가동`

1~9단은 `flow/team-os/plan.md` 13 Task 로 닫혔다(마지막 게이트 실행 2026-09-03). **10단만 층① 문서 상태다.**

## 1. 슬라이스 표

| # | 슬라이스 | 상태 | 내용 | 승인·전제 |
|---|---|---|---|---|
| T1 | Team OS v1 구현 | 완료 | 13 Task · 게이트 10 PASS/0 FAIL(2026-09-03) | — |
| T2 | 팀 명부 8→11 · 33 슬롯 정의 | 완료 | `role-links.v1.json` 11팀 × 3슬롯 | — |
| T3 | 데스크톱 팀 인텔리전스 표면 | 완료 | 팀룸·교훈·성장원장 4층 조립 확인 | — |
| T4 | **저장소 표준 정합** | 진행 중 | PLAN·STATUS·CHANGELOG·plan.html 신설(2026-09-15) → 잔여 = 루트 허용목록·미커밋 6종·등록 | 대표님 2026-09-15 지시 |
| T5 | 게이트 재실행 | 열림 | 2026-09-03 이후 커밋 다수 → `verify-team-os.ps1` 재측정 | T4 후 |
| T6 | **운영 가동(BP-3)** | 열림 | scheduler·실행기·33 슬롯 배정 | OWN-1 판정 후 |
| T7 | 데크 실측 | 열림 | outcome-evals 15종 · trigger-evals 재측정 | 주간 한도 리셋 |

## 2. TEAM — Team OS 운영

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| TEAM-1 | 운영 provision — scheduler + 서비스 인증 실행기 (v1 범위 밖으로 명시된 층) | open | `guide/TEAM_OS.md`:215 · :192 |
| TEAM-2 | 역할 슬롯 33/33 이 `assignmentStatus=unassigned` — 실배정 | open | `main/teams/role-links.v1.json` · `main/teams/README.md`:11 |
| TEAM-3 | operations 스냅샷 8 MiB 상한 → v2 checkpoint/pagination | open | `guide/TEAM_OS.md`:219 |
| TEAM-4 | 클라우드 CLI 계정 인증·유료 호출 경로 미검증 | open | `guide/TEAM_OS.md`:217 |
| TEAM-5 | 과거 over-claim 2건 원장 잔존 · `approve-execution` 미구현 · 반려 revision 아카이브 표 제외 | open | `guide/LEDGER.md`:59 |

## 3. SURF — 표면 · UIUX

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| SURF-1 | 트레이딩 UI 300 스펙시멘: 복원 vs `user-approved-only` 정책 유지 — 대표님 판정 대기 | open | `.goal-lock-progress.md`:88 |
| SURF-2 | Figma 6 core set → 6×50 category board 확장 (Starter MCP 한도 회복 후) | open | `.goal-lock-progress.md`:89 · :66 |

## 4. KNOW — 지식 · 환류

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| KNOW-1 | LEDGER "(전 프로젝트 대기)" 자산 전역 배포 미완 6건 — `repo-file-organization`·`root-cause-trace`·`safe-probe`·crypto 지식·`brainstorming` Grok·`investigate` §4-B | open | `guide/LEDGER.md`:108,112~116 |
| KNOW-2 | stocks 블록⑤ 승격 백테스트(수출입 상관·GEX) — 데이터 확보 시 | open | `README.md`:21 · `guide/LEDGER.md`:51 |

## 5. STD — 저장소 표준 · 문서

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| STD-1 | 루트 허용목록 밖 정리 — `.goal-lock-progress.md`·`인공지능 학교수업/`·`aibrain-setup.exe`·`setup-windows.ps1`·`aibrain.ps1`·`VERSION` 자리 판정 | open | `main/instructions/PROJECT_LAYOUT.md` §1 |
| STD-2 | 미커밋 6종 커밋/무시 판정 — `flow/`·`scripts/`·`evals/`·`apps/uiux-archive/`·`.goal-lock-progress.md`·한글 폴더. **완료 게이트 `scripts/verify-team-os.ps1` 이 버전관리 밖**이라 clone 에 없다 | open | `git ls-files` 0건 · `README.md`:15 |
| STD-3 | `README.md`:9 Team OS 블록 stale — "8팀·24슬롯·runtime 미provision" vs 실물 11팀·33슬롯·runtime 기록 | open | `README.md`:9 vs `guide/TEAM_OS.md`:192 |
| STD-4 | 폐기된 `main/instructions/PIPELINE.md` 참조 5건 — 역할 슬롯 `instructionRefs` 는 호출 프롬프트에 그대로 들어가 팀원에게 폐기 문서가 전달됨 | open | `role-links.v1.json`:55,472,548 · `main/skills/writing-plans/SKILL.md`:20 · `guide/GUIDE.md`:50 |
| STD-5 | 빈 디렉터리 `flow/trading-ui/` 제거 (SURF-1 판정과 함께) | open | `CLAUDE.md` "빈 폴더 금지" |
| STD-6 | 루트 `AGENTS.md` 부재 + `CLAUDE.md` 에 `@AGENTS.md` import 없음 — PRINCIPLES §7-6 과 자기 저장소가 불일치 | open | `main/instructions/PRINCIPLES.md` §7-6 |
| STD-7 | `.gitignore` 에 `.serena/`·`.pytest_cache/` 미등록 → `git status` 상시 오염 | open | `PROJECT_LAYOUT.md` §5-3 |
| STD-8 | 커맨더센터 `~/orca/control/registry/projects.json` 에 aibrain 미등록. **다른 세션 소유 — 이 계획은 등록 내용만 제공하고 파일은 건드리지 않는다** | open | `main/skills/README.md`:58 |

## 6. EVAL — 측정

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| EVAL-1 | outcome-evals 15종 실측 미완(주간 한도 소진) → 리셋 후 순위표 | open | `main/skills/README.md`:58 |
| EVAL-2 | trigger-evals 재측정 (러너 `SystemRoot` 수리 이후 유효) | open | `main/skills/README.md`:59 |
| EVAL-3 | `verify-team-os.ps1` 전체 재실행 — 마지막 기록 2026-09-03, 이후 앱·지침 커밋 다수 | in_progress | `.goal-lock-progress.md`:82 vs `git log` |

## 7. OWN — 대표님 결정 대기

| ID | 항목 | 내용 |
|---|---|---|
| OWN-1 | **aibrain 의 "끝" 정의** | §0 판정식 ②③(운영 가동)을 최종 완성 형태에 포함하는가, 아니면 `verify-team-os.ps1` 0실패까지가 v1 완료인가. 문서 근거는 ①뿐이고 ②③은 이 계획의 `가정`이다. |
| OWN-2 | **`flow/` 규약 vs PROJECT_LAYOUT §2 충돌** | `guide/GUIDE.md` §3 은 `flow/<주제>/plan.md` 를 계획 SSOT 로 규정하고, `PROJECT_LAYOUT.md` §2 는 계획을 루트 3파일로 고정한다. 둘 다 유효하면 계획이 두 곳에 산다. 한쪽을 지워야 한다(PRINCIPLES §7-4). |
| OWN-3 | **aibrain 4버킷 구조와 표준 §1 의 관계** | 표준은 "코드 패키지 1개"를 상정하나 aibrain 은 `guide/`·`main/`·`domains/`·`sources/` 4버킷이 정체성이다. 표준에 예외행을 넣을지. |
