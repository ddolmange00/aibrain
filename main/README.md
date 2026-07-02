# main — 통합 메인 클로드 키트 (전 프로젝트 공용)

> [버킷2] 재사용 실행 역량 — 지침·에이전트·스킬·커넥터. 프로젝트가 여기서 **작업방식을 가져간다**(계속 업그레이드).
> 두 성숙 프로젝트(STOCKBOT_V3·CRYPTO_PROJECT)에서 융합·harvest. 도메인 지식은 `../domains`, 활용법은 `../guide`.

## 구성
| 폴더 | 무엇 |
|---|---|
| [agents/](agents/README.md) | **통일 에이전트 표준** — DOCTRINE(규율)·ROLES(원형×방법론)·REVIEW(검수 하니스·독립성·도구검증) |
| [instructions/](instructions/) | **[MAIN.md](instructions/MAIN.md) = 통합 메인 클로드 지침(15원칙+핵심5)** · **[PIPELINE.md](instructions/PIPELINE.md) = 5단계 작업 파이프라인(자료조사→설계→구현→검수→보완, 단계별 도구·flow)** · [engineering-principles](instructions/engineering-principles.md)(A~I) · [goal-contract](instructions/goal-contract.md) · [self-improve-loop](instructions/self-improve-loop.md) · holistic-refactor · repo-file-organization |
| [skills/](skills/README.md) | 공용 스킬 — **핵심 작업(brainstorming·investigate/리서치·analyze·write·present + 검수=agents/REVIEW)** + 커스텀([root-cause-trace](skills/root-cause-trace/SKILL.md)·[safe-probe](skills/safe-probe/SKILL.md)) + 벤더(_vendor, 인덱스 제외) |
| [cli/](cli/README.md) | CLI/MCP 커넥터(agent-reach·exa·mcporter·insane-search·opencli·yt-dlp) |
| [plugins/](plugins/README.md) | 플러그인(Vetting 통과분) |
| [installed.yaml](installed.yaml) | 설치·검증·승격 SSOT |

## 원칙
- **skill-aware**: 커스텀 전에 설치된 스킬/커넥터 먼저(DOCTRINE §8). 도입은 8범주 Vetting(REVIEW §8) 후.
- **덤프 아닌 큐레이션**: 이미 _vendor에 있는 것(thinking-*·brainstorming·security 등)은 재수집 안 함. 프로젝트 커스텀·융합 가치만 harvest.
- **포터블**: `<project-root>`·`<honorific>`·`<indep-model>` 변수. 표준=구조, 프로젝트=내용.

## 후속 (harvest 잔여)
- 일반화된 **deep-review.js 하니스** 포팅(양쪽 크라운주얼, agents/REVIEW 참조 구현).
- 노션 노하우 → DOCTRINE 정합. 프로젝트 .claude/agents 래퍼를 이 표준 상속으로 재배선.
