# PROJECT_LAYOUT — 프로젝트 폴더·문서 표준 (전 프로젝트 공통, 대표님 2026-09-15 지시)

> 목적: 프로젝트가 커져도 "작업 파일·계획·지침·스킬·조사자료"가 같은 자리에 있어서 한눈에 찾고, 커맨더센터가 진행상황을 그대로 읽는다.
> 규격은 여기 한 곳. 프로젝트 `AGENTS.md`는 도메인 red line만 더한다. 새 프로젝트는 이 표대로 만들고, 기존 프로젝트는 커질 때 맞춘다.

## 1. 루트 허용 목록 (이 밖의 파일·폴더는 루트에 두지 않는다)

| 자리 | 내용 | 규칙 |
|---|---|---|
| `CLAUDE.md` · `AGENTS.md` | 지침 | `CLAUDE.md`는 `@AGENTS.md` import + Claude 전용 세부만. 크기 상한 = PRINCIPLES §7 |
| `README.md` | 무엇인가·실행·명령어 | 상태 서술은 넣지 않는다(커서는 STATUS) |
| `ARCHITECTURE.md` | 구조·프로세스·경계·데이터 계층 | 코드 미러. 역사 서술 금지 |
| `PLAN.md` | **열린 작업만** — §1 Phase/슬라이스 표 + ID 목록 | 상한 16KB. 닫히면 줄을 지우고 CHANGELOG 한 줄 |
| `CHANGELOG.md` | 완료·폐기 한 줄 기록 | 증가만 |
| `DEVELOPMENT.md` | 검증 명령·문서 규칙 | 손으로 실행하는 것만 |
| 도메인 정본 1개 | 예 `STRATEGY.md`(매매), `SPEC.md`(제품) | 프로젝트당 1개, 개정 절차를 파일 머리에 |
| `docs/research/` | 조사·감사 보고서(**계획 아님**) | `YYYY-MM-DD-<slug>/` 폴더 + 파일 머리 frontmatter(`type: research`, `status`, `owner_id`) |
| `.claude/` | rules · agents · skills · commands · hooks | 스킬북·훅은 여기만. worktrees는 검색 대상에서 제외 |
| `aibrain/` | `state/STATUS.md`(커서) · backlog · intake · engine | 커서는 STATUS 한 곳, `CLAUDE.md`에 자동 미러 |
| 코드 패키지 1개 | 예 `stockbot/` | 폴더 순서 = 흐름 순서, 패키지 `README.md` 1개씩 |
| `tests/` · `scripts/` · `config/` · `env/` · `data/` · `logs/` | 테스트·운영 스크립트·설정·비밀·영속 데이터·로그 | `env/`·`data/`·`logs/`·캐시는 `.gitignore`. 로그는 `logs/`에만 |
| `pyproject.toml`(또는 `package.json`) · `Makefile` · `.gitignore` · `.mcp.json` | 빌드·도구 | `.mcp.json`은 실제 서버가 있을 때만 |

- 세션 임시물(probe 폴더·`*.log`·스크래치)은 루트가 아니라 `logs/` 또는 세션 scratchpad. 끝나면 지운다.
- 캠페인·체크리스트·핸드오프·리포트 파일을 루트나 임의 폴더에 새로 만들지 않는다. 계획은 `PLAN.md` ID, 조사는 `docs/research/`, 완료는 `CHANGELOG.md`.

## 2. 계획 파일은 3개로 고정 (수십 개 금지)

```
PLAN.md                 §1 Phase/슬라이스 표(어느 단계가 진행 중·완료·다음) + §2~ ID 목록(무엇을 위해 어떤 세부작업)
aibrain/state/STATUS.md 현재 / 가동 / 다음 / 결정 대기 — 한 화면, 지금·다음만
CHANGELOG.md            닫힌 항목 한 줄
```
- Phase가 바뀌면 `PLAN.md §1` 행을 고치고, 세부 진행은 `STATUS.md` 커서를 고친다. 새 파일을 만들지 않는다.
- 커서 드리프트 검사(`scripts/aibrain/sync_claude_cursor.py --check` 류)가 PLAN §1 완료 행 ↔ STATUS 커서를 대조한다.

## 3. 커맨더센터 등록 (진행상황 한눈)

`~/orca/control/registry/projects.json` 의 프로젝트 항목에 반드시:
- `docs`: 루트 문서 전부(README·ARCHITECTURE·PLAN·CHANGELOG·DEVELOPMENT·도메인 정본).
- `panels`: md 패널 ①`PLAN.md` `## 1.`(Phase 표) ②`aibrain/state/STATUS.md` 커서 블록. 서비스 상태 http 패널은 있으면 추가.
- `tasks`: `control/tasks/<project>.jsonl`.
문서를 옮기거나 이름을 바꾸면 같은 커밋에서 등록을 고친다(결손 = doctor WARN).

## 4. 조사자료 적재

- 세션이 만든 조사·감사·설계 사실 보고서는 완료 시 `docs/research/YYYY-MM-DD-<slug>/`로 옮긴다(원본 file:line 근거 유지, 결론만 축약 금지).
- 외부 지식은 `~/aibrain/domains`(전역)로, 프로젝트 고유 사실은 `docs/research/`로. 둘 다에 두지 않는다.

## 5. 시작 체크 (새 프로젝트 · 정리 캠페인)

1. 루트를 §1 표와 대조해 밖의 것을 옮기거나 지운다(삭제는 존재 확인 → 별도 호출).
2. `PLAN.md §1`·`STATUS.md` 를 만들고 커맨더센터에 등록한다.
3. `.gitignore`에 `env/ data/ logs/ *.log .venv/ .*_cache/ .serena/` 를 넣는다.
4. `AGENTS.md` 는 도메인 red line·명령어만(이 파일을 복제하지 않는다).
