# main/agents — 통일 에이전트 표준 (이식형)

> STOCKBOT_V3 + CRYPTO_PROJECT의 성숙한 서브에이전트 시스템을 **융합·최적화한 프로젝트 중립 표준**.
> 각 프로젝트는 자기 `.claude/agents/`를 두되 **이 규율·역할·검수 표준을 상속**한다(작업방식을 여기서 가져감).

## 파일
| 파일 | 무엇 |
|---|---|
| [DOCTRINE.md](DOCTRINE.md) | 공유 규율(always-on): 의도우선·사실규율·역할분업·맹신금지·안전경계·출력계약·심각도게이트·drift·skill-aware·과설계회피 |
| [ROLES.md](ROLES.md) | 역할 원형(analyst·verifier·maker·writer·publisher, lead=메인) × 방법론(explore·test-gap·parallel-impl·adversarial-review 등) + 명명규칙 + 팀 로스터 |
| [DISPATCH.md](DISPATCH.md) | **소환·분배**: 작업유형→팀→순서 매핑(코딩=researcher→coder→qa→검증…) + 소환 판단 + 병렬 규칙(3~5·중복금지·동시수정금지) + 소환 방법 |
| [REVIEW.md](REVIEW.md) | 검수 표준: deep-review 하니스(Attack→Refute→Completeness·BLIND) + 독립성 2축 + thinking-models 페르소나 + impact-class 라우팅 + 8범주 도구검증 |
| [deep-review.js](deep-review.js) | 이식형 적대검증 하니스(Workflow) · [domain-lenses.example.md](domain-lenses.example.md) 도메인 렌즈 주입 |

## 이름 규칙
`<전문>-<원형>` 소문자 — `quant-analyst`·`safety-verifier`·`onchain-analyst`·`blog-writer`. 역할=전문이면 단일어(`researcher`·`coder`·`qa`).

## 원형 (tools로 구조강제)
`lead`(메인·구현) · `analyst`(조사, RO) · `verifier`(검증, RO) · `maker`(구현) · `writer`(집필) · `publisher`(발행준비).

## 팀 (기능 매핑 — 무한 확장)
research · build · content · analyze(도메인). 새 작업 = "어느 팀 + 도메인 특화 N명" 조립.

## 프로젝트가 채택하는 법
1. **임시 spawn**: 프롬프트에 한 줄 — `이 작업: main/agents/DOCTRINE.md 규율 + ROLES.md §<역할>을 따른다(먼저 읽어라).` + 사실만 전달.
2. **코드화 에이전트**(반복 패턴 관측 시만) — 2층(DISPATCH §5): **범용 = 전역 `~/.claude/agents/<name>.md`(모든 프로젝트 자동 소환)**, 도메인 특화 = 프로젝트 `.claude/agents/`. 얇은 래퍼 = frontmatter(name·description·**tools**) + 첫 줄 DOCTRINE 참조 + 기준 SSOT 링크. 내용 중복 0. 이름 충돌 시 프로젝트가 전역 오버라이드.
3. **프로젝트가 채울 것**(도메인 슬롯): 심각도 임계 티어 내용 · review_priority 존 · red line(안전경계) · impact-class→검증자 매핑 · 훅 시크릿명. 표준은 *구조*, 프로젝트는 *내용*.

> aibrain `main/agents/` = **SSOT**(버전관리). 전역 `~/.claude/agents/`·프로젝트 `.claude/agents/` = 이 SSOT를 참조하는 **배포 인스턴스**(런타임 위치, repo 밖).
> **현재 전역 배포됨**(2026-07-02, 모든 프로젝트 소환): `researcher`(자료조사·Bash로 리서치CLI wield) · `code-reviewer`(적대 정확성 리뷰) · `test-auditor`(테스트 빈틈). 파이프라인 = [../instructions/PIPELINE.md](../instructions/PIPELINE.md).

## 포터블 규약
경로 `<project-root>`·`<skills-root>` · 호칭 `<honorific>` · 독립검증 `<indep-model>`(플러그블). 하드코딩·특정벤더·도메인용어는 프로젝트가 주입.

## 출처
융합 대상: `STOCKBOT_V3/.claude/agents/{_SHARED_DOCTRINE,_ROLE_PLAYBOOKS}` · `CRYPTO_PROJECT/pipeline/prompts/_SHARED_DOCTRINE` + `.claude/rules/codex_delegation` + `deep-review.js`(양쪽). 설계이력 = `메모/도메인_크래프트_2축_설계.md`.
