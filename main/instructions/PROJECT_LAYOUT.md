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

## 5. 정리 체크 (이미 있는 프로젝트 · 정리 캠페인)

1. 루트를 §1 표와 대조해 밖의 것을 옮기거나 지운다(삭제는 존재 확인 → 별도 호출).
2. `PLAN.md §1`·`STATUS.md` 존재와 커맨더센터 등록(§3)을 확인한다. **새 프로젝트 신설은 §6.**
3. `.gitignore`에 `env/ data/ logs/ *.log .venv/ .*_cache/ .serena/` 를 넣는다.
4. `AGENTS.md` 는 도메인 red line·명령어만(이 파일을 복제하지 않는다).

## 6. 새 프로젝트 시작 절차 (순서 고정)

스크립트 = `python aibrain/scripts/new_project.py --id <id> --label "<이름>" --root <경로> [--runtime python|node|none]`. **먼저 `--dry-run`.**

0. **최종 완성 형태 확정 (사람)** — "무엇이 되면 끝인가" 한 문장 + 판정식(명령·기대 수치 2~3축) + 근거 `file:line`. 근거 없는 대목은 `가정` 으로 적어 대표님 결정으로 올린다. 못 적으면 아직 시작할 때가 아니다.
1. **골격**(스크립트) — 프로젝트 폴더 · `docs/research/` · `aibrain/state/` · `.gitignore`(§5-3).
2. **계획 3파일 뼈대**(스크립트, §2) — `PLAN.md`(§0 완성 형태 · `## 1. 슬라이스 순서`) · `aibrain/state/STATUS.md`(`## 커서` = 현재/가동/다음/결정 대기) · `CHANGELOG.md`. §0 채우기는 사람.
3. **`docs/<프로젝트명>plan.html`**(사람) — 계획 화면. 파일명·절 구성·데이터 출처는 **§7**(스크립트는 호출 지점만 비워 뒀다).
4. **`~/orca/control/tasks/<id>.jsonl` 빈 파일**(스크립트) — 없으면 doctor WARN.
5. **등록**(스크립트) — `projects.json` 에 §3 대로 항목 추가. 필드는 `label`·`root`(절대·`/`)이지 **`name`·`path` 가 아니다.** 같은 `id`·`root` 면 거부(덮어쓰기 없음), 기존 줄은 한 글자도 안 바꾼다.
6. **검증**(스크립트) — `python control/doctor/doctor.py` 가 **PASS** · 새 프로젝트발 WARN 0(죽은 참조 0). 남으면 그 파일을 만들거나 등록에서 뺀다.

## 7. `<프로젝트명>plan.html` — 계획 화면 규격 (대표님 2026-09-15 지시)

목적: **완성 목표 · 큰 계획 · 세부 계획 · 진행률 · 완성된 사항(+그 규약·논리·알고리즘·근거)** 을 한 화면에서 본다.
이것이 나오면 커맨더센터 md 패널에서 같은 내용을 **뺀다**(중복 금지, §3).

파일명 = `<프로젝트명>plan.html`, 자리 = `<root>/docs/`. 예 `crypto/docs/cryptoplan.html`.
`<프로젝트명>` = **사람이 §6-0 에서 정하는 짧은 호칭**이고 `id` 에서 기계로 뽑지 않는다(실제: `quant-research`→`quant` · `agent-os`→`agentos` · `ventures-digital-products`→`ventures`). 한 번 정하면 바꾸지 않는다.
자립 정적 HTML 1장(외부 CDN·스크립트·폰트 요청 0), **120,000자 이하**(커맨더센터 문서 뷰어가 그 위를 자른다).

| 절 | 무엇을 | 데이터 출처 (이 밖은 읽지 않는다) |
|---|---|---|
| 지금 | 진행률 KPI + 커서 4줄 | `PLAN.md` §1 상태 칸 + `aibrain/state/STATUS.md` |
| 완성 목표 | 측정 가능한 최종 형태·단계별 완성 기준 | `PLAN.md` §0 산문 **원문 그대로** |
| 큰 계획 | 목표별 완성 기준 + 귀속 항목 상태 | `PLAN.md` §0 표 + §2~ ID 대조 |
| 세부 계획 | 슬라이스 표 + 열린 항목 전량 | `PLAN.md` §1 · §2~ |
| **완성된 사항** | 한 줄 + 펼치면 **왜 그렇게 만들었나**: 인용 커밋의 제목(설계 판단 원문)·변경 파일·인용 경로·확인 등급 | `CHANGELOG.md` + 그 줄이 인용한 커밋 해시의 `git log` |
| 근거 · 출처 | 조사·설계 보고서 색인 + 읽은 파일·갱신시각 | `docs/research/` |

**참고 파일 규약** — `PLAN.md` · `aibrain/state/STATUS.md` · `CHANGELOG.md` · `docs/research/` **네 곳만**. 예외 1개 = CHANGELOG 가 인용한 커밋 해시를 `git log` 로 조회해 제목·변경 파일만 붙인다. 다른 파일을 읽지 않는다 — 읽어야 하면 정본 세 파일에 먼저 적는다.
진행률 = `PLAN.md` §1 **완료 행 ÷ 전체 행**. 다른 식을 쓰지 않는다.
**없는 것은 지어내지 않는다** — 계획 3파일이 없으면 빈 화면·가짜 데이터 대신 "없음 + 만들 절대경로 + 먼저 할 일"을 표시한다.
시각 규율 = `~/aibrain/domains/create/web/design-grammar.md`(무채색 3단 + 신호색 2종은 점·막대만 · 굵기 400/500/600 · radius 6~8px · 구역당 카드 1장 · 부차 정보 접기).
검증 = 375·390·768·1280 에서 `clientWidth == 요청폭` 이면서 넘침 0·콘솔 오류 0(접은 상태·전부 펼친 상태 둘 다). `overflow:hidden` 은 면죄가 아니다.
