# main — 통합 메인 클로드 키트 (전 프로젝트 공용)

> [버킷2] 재사용 실행 역량 — 지침·에이전트·정석 스킬·커넥터. 프로젝트가 여기서 **작업방식을 가져간다**(계속 업그레이드).
> 두 성숙 프로젝트(STOCKBOT_V3·CRYPTO_PROJECT)에서 융합·harvest. 도메인 지식은 `../domains`, 활용법은 `../guide`.

## 구성
| 폴더 | 무엇 |
|---|---|
| [instructions/PRINCIPLES.md](instructions/PRINCIPLES.md) | **전 프로젝트 공통 작업 지침** — 기본 규칙·7단계 흐름·11개 팀 편성·금지·지침 개정 규칙. 전역 `~/.claude/CLAUDE.md`가 @import. Codex판 = [instructions/CODEX.md](instructions/CODEX.md) |
| [instructions/PIPELINE.md](instructions/PIPELINE.md) | 폐기(2026-09-14) — 흐름은 PRINCIPLES §2 |
| [instructions/repo-file-organization.md](instructions/repo-file-organization.md) | 환류 패턴(origin=project:crypto, maturity A) — 레포 파일조직·문서 거버넌스 |
| [instructions/KNOWLEDGE_FORMAT.md](instructions/KNOWLEDGE_FORMAT.md) | 지식 문서 저장 형식 — 수집물 원문 보존·status 계약·승격 항목 구조·한국어 번역 원칙(데스크앱 RAG 대상) |
| [instructions/CODEX.md](instructions/CODEX.md) | Codex 채널용 지침(모델독립 검수·구현 위임 시) |
| [agents/](agents/AGENTS.md) | **서브에이전트 SSOT** — AGENTS.md(규율·역할·소환·검수 표준) + 배포 원본 3종([researcher](agents/researcher.md)·[code-reviewer](agents/code-reviewer.md)·[test-auditor](agents/test-auditor.md)) + [deep-review.js](agents/deep-review.js) 검수 하니스 |
| [skills/](skills/README.md) | **정석 데크** — 무브 하나=정석 파일 하나(6무브 + 2군 analyze·write·present + 3군 승격 5종 fp-check·variant-analysis·writing-plans·executing-plans·skill-creator = 14 디렉터리) + 참고창고 `_vendor/`(인덱스 제외) |
| [installed.yaml](installed.yaml) | 도구 설치·검증·승격 SSOT |
| [local-ai-win.md](local-ai-win.md) | **로컬 AI 스택 운용 매뉴얼**(Windows/12GB) — ComfyUI·ollama 실행법, 모델별 VRAM 판정선(9,530MiB), VRAM 경합 정리, 함정 5종 |

## CLI/MCP 커넥터 (구 cli/ 폴더 — 여기로 통합 2026-07-04)
설치·검증·경로 SSOT = [installed.yaml](installed.yaml). 도입 전 9범주 Vetting([agents/AGENTS.md](agents/AGENTS.md) §4). 사용 워크플로 = [skills/investigate/SKILL.md](skills/investigate/SKILL.md) §4.
| 커넥터 | 용도 | 검증 |
|---|---|---|
| **agent-reach** | 멀티플랫폼 웹/소셜/영상/RSS 검색 라우터(read-only 기본) | `agent-reach doctor --json` |
| **exa** (MCP, mcporter 경유) | 시맨틱 웹검색+전문 fetch(`web_search_exa`/`web_fetch_exa`) | `mcporter call 'exa.web_search_exa(...)'` |
| **mcporter** | MCP 서버 셸 호출 진입점 | `mcporter list` |
| **wigolo fetch/cache + Browser** | 402/403/WAF/빈 SPA blocked URL 폴백 | `mcporter list` + 브라우저 연결 확인 |
| **opencli** | 브라우저 세션 재사용 트위터 검색(⚠️ 광범위 권한 — informed 승인) | `opencli doctor` |
| **yt-dlp** | 유튜브 자막·메타 | `yt-dlp --version` |

**독립검증 채널**: `codex`·`grok` CLI(현행 — 2026-07-26 정책 "자유 사용", 구 "codex MCP sunset" 서술 폐기) · 로컬 ollama `deepseek-r1:14b`(win 실측 — 모델독립·zero-exfil, 라벨 말고 추론 읽기 · mac 구세팅은 7b).
**규약**: read-only 기본 · 로그인/쿠키 채널은 task-gated+승인 · "referenced ≠ installed" 명확히.

## 🚚 새 컴퓨터 설치 (이 폴더가 이식 단위)

> 원본 경로는 전부 `~/aibrain/...`(머신 중립) — **새 머신에서 경로 치환할 것 없음**(구 `/Users/ljm` 하드코딩은 2026-08-08 제거).

### Windows 11 자동 설치 (Claude + Codex)

새 Windows 노트북에서는 저장소를 어느 경로에 clone했든 관리자 권한 없는 PowerShell에서 아래 한 줄을 실행한다. Git·Node.js LTS·uv·PowerShell 7·Claude Code·Agent Reach·OpenCLI·mcporter·Serena·Wigolo와 MCP를 설치하고, 현재 저장소를 `~/aibrain` canonical junction으로 연결한 뒤 Claude/Codex 전역 지침·스킬·에이전트와 Agent Skills 공용 디자인 클러스터를 배선하고 검증한다. Wigolo는 엔진과 MCP만 설치하며 벤더 전역 지침·중복 스킬은 제거한다.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-windows.ps1 -InstallTools
```

도구는 이미 있고 aibrain 전역 배선만 다시 구성할 때:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-windows.ps1
```

검증만 다시 실행:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-windows.ps1 -VerifyOnly
```

도구 명령 존재까지 포함한 전체 검증:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-windows.ps1 -VerifyOnly -InstallTools
```

기존 설정 파일과 제거되는 벤더 스킬은 변경 전에 `~/.aibrain/backups/<timestamp>/`로 보존한다. Codex만 사용할 때는 `-SkipClaude`를 함께 지정하면 Claude 설치·배선을 생략한다. Claude 계정 로그인은 Claude Code를 실제로 쓸 때만 필요하며 Codex에는 필요 없다. OpenCLI Chrome 확장은 광범위한 브라우저 권한이 필요한 수동 단계이므로 자동 설치하지 않는다. Codex에는 공식 내장 스킬과 이름·도구가 충돌하는 `skill-creator`, `present`를 중복 설치하지 않는다. 대신 Codex 내장 `skill-creator`, `Presentations`를 실행 표면으로 사용하고 aibrain 지침을 품질 기준으로 적용한다. 새 세션부터 전역 지침과 스킬 목록이 반영된다.

### 수동 설치 / macOS·Linux

1. `git clone github.com/ddolmange00/aibrain ~/aibrain`
2. **전역 지침**: `~/.claude/CLAUDE.md`에 `@~/aibrain/main/instructions/PRINCIPLES.md` @import 한 줄.
3. **스킬 배포(원본 링크, 사본 아님)**: `main/skills/`의 표준 세트(`_vendor`·README·`*.json` 제외)를 `~/.claude/skills/`에 링크하고, `domains/create/web/skills/` 디자인 클러스터는 Claude용 `~/.claude/skills/`와 범용 Agent Skills 경로 `~/.agents/skills/`에 링크한다. 단 Claude explicit-only 계약인 `review-animations`는 공용 경로에서 제외한다. 원본 갱신은 모든 링크에 즉시 반영되어 drift가 없다.
   - macOS/Linux: `for d in ~/aibrain/main/skills/*/; do [ "$(basename $d)" = "_vendor" ] || ln -s "$d" ~/.claude/skills/; done`; 디자인은 `~/.claude/skills/`에도 링크하고, `review-animations`를 제외한 나머지는 `~/.agents/skills/`에도 링크한다.
   - Windows: **디렉터리 junction**(관리자 권한 불요) — `New-Item -ItemType Junction -Path $env:USERPROFILE\.claude\skills\<name> -Target $env:USERPROFILE\aibrain\main\skills\<name>`
   - 이 밖의 전역 스킬 추가는 트리거 과밀 — 정석에 절로 흡수가 기본. `_vendor`는 참고창고(배포 대상 아님).
4. **에이전트 배포**: `cp main/agents/{researcher,code-reviewer,test-auditor}.md ~/.claude/agents/`
   - ⚠️ 스킬과 달리 **파일 사본**이다(Windows는 파일 symlink에 관리자 권한 필요, junction은 디렉터리 전용). 원본 갱신 시 **재복사 필수** — 동기 확인 = `diff main/agents/<name>.md ~/.claude/agents/<name>.md`(0이어야 정상).
5. **검수 하니스 배포**: `cp main/agents/deep-review.js ~/.claude/workflows/` (User 스코프 = 전 프로젝트·신규 워크트리 자동 상속 — [PRINCIPLES §7-0](instructions/PRINCIPLES.md)). 4와 동일하게 사본이므로 재복사 필요.
6. **모델 안전망**: `~/.claude/settings.json`에 `{"teammateDefaultModel": "opus"}` — frontmatter 없는/`inherit` 에이전트가 세션 모델(fable)로 떨어지는 경로를 전역 차단(PRINCIPLES §7-0 전역 강제). ⚠️ `env.CLAUDE_CODE_SUBAGENT_MODEL`은 sonnet 티어까지 덮으니 상시 사용 금지.
7. **도구**: [installed.yaml](installed.yaml) 보고 필요분만 설치(전부 필수 아님 — investigate 정석 §4가 최소 스택). `installed.yaml`의 경로·`how`는 macOS 기준 → 타 OS는 등가물로 치환.
8. **데스크톱 앱(선택)**: [../apps/aibrain-desktop](../apps/aibrain-desktop/README.md) — `npm install` 후 `npm run tauri dev`, 배포는 루트 `aibrain-setup.exe`. `aibrain` CLI = `~/.local/bin/aibrain.cmd`(루트 `aibrain.ps1` 호출 — PATH에 `~/.local/bin` 필요).

**설치 검증**(전부 통과해야 완료): 스킬 링크 14개 · `diff` 3종+deep-review.js 0 · `settings.json` 확인 · 새 세션에서 PRINCIPLES 주입 + 스킬 목록 노출 확인.

## 원칙
- **skill-aware**: 커스텀 전에 설치된 스킬/커넥터 먼저(AGENTS §1 §8). 도입은 9범주 Vetting 후.
- **덤프 아닌 큐레이션**: `_vendor`에 있는 것 재수집 안 함. 프로젝트 커스텀·융합 가치만 harvest.
- **포터블**: `<project-root>`·`<honorific>`·`<indep-model>` 변수. 표준=구조, 프로젝트=내용.
- **한 무브 = 한 파일**: 소규모 개별 파일 남발 금지 — 관련 내용은 정석 파일에 절로 머지(2026-07-03 대정리 + 2026-07-04 정석화).
