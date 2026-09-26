# PLAN — aibrain (열린 작업만)

> 규격 = [main/instructions/PROJECT_LAYOUT.md](main/instructions/PROJECT_LAYOUT.md) §2. **열린 것만 적는다.** 닫히면 줄을 지우고 [CHANGELOG.md](CHANGELOG.md)에 한 줄.
> 커서(지금·다음) = [aibrain/state/STATUS.md](aibrain/state/STATUS.md) · 완료 = [CHANGELOG.md](CHANGELOG.md) · 화면 = [docs/aibrainplan.html](docs/aibrainplan.html).

## 0. 큰 그림 — 무엇을 만들면 끝인가

aibrain 은 지식·작업방식 창고다. [README.md](README.md) §3·[guide/GUIDE.md](guide/GUIDE.md) §2 에 **종료 조건 없는 상시 루프**로 기술돼 있고, 종료 대신 아래 목표별 **완성 기준**으로 관리한다.

| ID | 목표 | 완성 기준 | 관련 항목 |
|---|---|---|---|
| BP-2 | 소비 표면 — 데스크톱 앱이 팀·교훈·아카이브·RAG를 live/stale 구분해 보여줌 | 앱 nav 항목이 전부 실런타임 데이터에 연결(조립 4층 확인) | SURF-1 · SURF-2 |
| BP-4 | 창고 건전성 — 환류 자산이 전 프로젝트에 실제로 배포되고 색인·링크가 안 깨짐 | LEDGER "(전 프로젝트 대기)" 0건 · 링크 BROKEN 0 유지 | KNOW-1 · KNOW-2 |
| BP-5 | 저장소 표준 정합 — PROJECT_LAYOUT §1·§2·§3 을 자기 저장소에 적용 | 루트가 허용 목록과 일치 · 계획 3파일 존재 · 커맨더센터 등록 | STD-1~STD-8 |
| BP-6 | 스킬 데크 실측 — 발동률·성과를 수치로 순위화 | outcome-evals 15종 + trigger-evals 실측 완료 | EVAL-1 · EVAL-2 |

## 1. 슬라이스 표

| # | 슬라이스 | 상태 | 내용 | 승인·전제 |
|---|---|---|---|---|
| T2 | 팀 명부 8→11 · 33 슬롯 정의 | 완료 | `role-links.v1.json` 11팀 × 3슬롯 | — |
| T3 | 데스크톱 팀 인텔리전스 표면 | 완료 | 팀룸·교훈·성장원장 4층 조립 확인 | — |
| T4 | **저장소 표준 정합** | 진행 중 | PLAN·STATUS·CHANGELOG·plan.html 신설(2026-09-15) → 잔여 = 루트 허용목록·미커밋 판정·등록 | 대표님 2026-09-15 지시 |
| T7 | 데크 실측 | 열림 | outcome-evals 15종 · trigger-evals 재측정 | 주간 한도 리셋 |

## 2. SURF — 표면 · UIUX

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| SURF-1 | 트레이딩 UI 300 스펙시멘: 복원 vs `user-approved-only` 정책 유지 — 대표님 판정 대기 | open | `docs/research/2026-09-03-trading-ui-forge/progress.md` "다음 액션(갱신)" 1 |
| SURF-2 | Figma 6 core set → 6×50 category board 확장 (Starter MCP 한도 회복 후) | open | 같은 문서 "다음 액션(갱신)" 2 |

## 3. KNOW — 지식 · 환류

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| KNOW-1 | LEDGER "(전 프로젝트 대기)" 자산 전역 배포 미완 6건 — `repo-file-organization`·`root-cause-trace`·`safe-probe`·crypto 지식·`brainstorming` Grok·`investigate` §4-B | open | `guide/LEDGER.md` "(전 프로젝트 대기)" 행 |
| KNOW-2 | stocks 블록⑤ 승격 백테스트(수출입 상관·GEX) — 데이터 확보 시 | open | `README.md` §0 열린 작업 · `guide/LEDGER.md`:51 |

## 4. STD — 저장소 표준 · 문서

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| STD-1 | 루트 허용목록 밖 정리 — `인공지능 학교수업/`·`aibrain-setup.exe`·`setup-windows.ps1`·`aibrain.ps1`·`VERSION` 자리 판정 | open | `main/instructions/PROJECT_LAYOUT.md` §1 |
| STD-2 | 미커밋 판정 — `apps/uiux-archive/`·한글 폴더 커밋/무시 | open | `git status` |
| STD-5 | 빈 디렉터리 `flow/trading-ui/` 제거 (SURF-1 판정과 함께) | open | `CLAUDE.md` "빈 폴더 금지" |
| STD-6 | 루트 `AGENTS.md` 부재 + `CLAUDE.md` 에 `@AGENTS.md` import 없음 — PRINCIPLES §7-6 과 자기 저장소가 불일치 | open | `main/instructions/PRINCIPLES.md` §7-6 |
| STD-7 | `.gitignore` 에 `.pytest_cache/` 미등록 → `git status` 상시 오염 | open | `PROJECT_LAYOUT.md` §5-3 |
| STD-8 | 커맨더센터 `~/orca/control/registry/projects.json` 에 aibrain 미등록. **다른 세션 소유 — 이 계획은 등록 내용만 제공하고 파일은 건드리지 않는다** | open | `main/skills/README.md`:58 |

## 5. EVAL — 측정

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| EVAL-1 | outcome-evals 15종 실측 미완(주간 한도 소진) → 리셋 후 순위표 | open | `main/skills/README.md`:58 |
| EVAL-2 | trigger-evals 재측정 (러너 `SystemRoot` 수리 이후 유효) | open | `main/skills/README.md`:59 |

## 6. OWN — 대표님 결정 대기

| ID | 항목 | 내용 |
|---|---|---|
| OWN-2 | **`flow/` 규약 vs PROJECT_LAYOUT §2 충돌** | `guide/GUIDE.md` §3 은 `flow/<주제>/plan.md` 를 계획 SSOT 로 규정하고, `PROJECT_LAYOUT.md` §2 는 계획을 루트 3파일로 고정한다. 둘 다 유효하면 계획이 두 곳에 산다. 한쪽을 지워야 한다(PRINCIPLES §7-4). |
| OWN-3 | **aibrain 4버킷 구조와 표준 §1 의 관계** | 표준은 "코드 패키지 1개"를 상정하나 aibrain 은 `guide/`·`main/`·`domains/`·`sources/` 4버킷이 정체성이다. 표준에 예외행을 넣을지. |
