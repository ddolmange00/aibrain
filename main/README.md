# main — 통합 메인 클로드 키트 (전 프로젝트 공용)

> [버킷2] 재사용 실행 역량 — 지침·에이전트·스킬·커넥터. 프로젝트가 여기서 **작업방식을 가져간다**(계속 업그레이드).
> 두 성숙 프로젝트(STOCKBOT_V3·CRYPTO_PROJECT)에서 융합·harvest. 도메인 지식은 `../domains`, 활용법은 `../guide`.

## 구성
| 폴더 | 무엇 |
|---|---|
| [agents/AGENTS.md](agents/AGENTS.md) | **서브에이전트 표준** — 규율·역할원형·소환매핑·검수 하니스(구 DOCTRINE·ROLES·DISPATCH·REVIEW 통합) |
| [instructions/PRINCIPLES.md](instructions/PRINCIPLES.md) | **lead 행동 원칙** — 핵심5·15원칙·엔지니어링 A~I·목표계약·자가발전(구 MAIN·engineering-principles·goal-contract·self-improve-loop·holistic-refactor 통합) |
| [instructions/PIPELINE.md](instructions/PIPELINE.md) | 5단계 작업 파이프라인(자료조사→설계→구현→검수→보완, 단계별 도구·flow) |
| [instructions/repo-file-organization.md](instructions/repo-file-organization.md) | 환류 패턴(origin=project:crypto, maturity A) — 레포 파일조직·문서 거버넌스 |
| [skills/](skills/README.md) | 공용 스킬 — **핵심 작업(brainstorming·investigate/리서치·analyze·write·present + 검수=agents/AGENTS.md §4)** + 커스텀([root-cause-trace](skills/root-cause-trace/SKILL.md)·[safe-probe](skills/safe-probe/SKILL.md)) + 벤더(_vendor, 인덱스 제외) |
| [cli/](cli/README.md) | CLI/MCP 커넥터(agent-reach·exa·mcporter·insane-search·opencli·yt-dlp) |
| [plugins/](plugins/README.md) | 플러그인(Vetting 통과분) |
| [installed.yaml](installed.yaml) | 설치·검증·승격 SSOT |

## 원칙
- **skill-aware**: 커스텀 전에 설치된 스킬/커넥터 먼저(AGENTS §1 §8). 도입은 8범주 Vetting(AGENTS §4) 후.
- **덤프 아닌 큐레이션**: 이미 _vendor에 있는 것(thinking-*·brainstorming·security 등)은 재수집 안 함. 프로젝트 커스텀·융합 가치만 harvest.
- **포터블**: `<project-root>`·`<honorific>`·`<indep-model>` 변수. 표준=구조, 프로젝트=내용.
- **문서 대정리(2026-07-03)**: agents/·instructions/의 소규모 개별 파일들을 AGENTS.md·PRINCIPLES.md 2개로 통합. 새 파일은 정말 다른 성격일 때만 만든다.
