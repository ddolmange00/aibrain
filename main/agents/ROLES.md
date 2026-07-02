---
type: instruction
status: active
updated: 2026-07-02
tags: [aibrain, agents, roles, playbooks]
---

# 역할 원형 × 방법론 (ROLES — 방법론 SSOT)

> DOCTRINE가 *어떻게 행동하나(규율)*면, 여긴 *그 역할을 어떻게 잘 하나(방법론)*다. V3 `_ROLE_PLAYBOOKS` + CRYPTO 로스터 융합.
> **대부분은 generic Explore/general-purpose에 방법론을 얹어 돌린다 — 신규 코드화 에이전트가 아니다**(과설계 회피, DOCTRINE §9).
> spawn 시 임베드: `이 작업: main/agents/DOCTRINE.md 규율 + ROLES.md §<역할>을 따른다(먼저 읽어라).` + **사실만 전달**(내 결론 주입 금지 = anchoring 차단).

## 이름 규칙: `<전문>-<원형>` 소문자
- `quant-analyst` · `safety-verifier` · `onchain-analyst` · `blog-writer`. 역할=전문분야면 단일어(`researcher`·`coder`·`qa`).
- 원형 접미사로 tools 티어·행동이 예측된다(아래).

## 역할 원형 (tools로 구조강제)
| 원형 | tools 티어 | 행동 | 실제 예 |
|---|---|---|---|
| `lead` | (메인 Claude) | 프레이밍·범위분해·통합·최종판단·**구현** | 메인 |
| `analyst` | Read·Grep·Glob (+Web) | 조사·분석·증거수집, read-only | researcher·quant-analyst·material-analyst·media-planner |
| `verifier` | Read·Grep·Glob (+Bash) | 적대검증·테스트 실행, **수정 금지** | safety-verifier·quant-verifier·qa·backtester·blog-reviewer |
| `maker` | +Edit·Write·Bash | 좁은범위 최소diff 구현(lead 파일목록 기반) | coder |
| `writer` | +Write·Edit (+Web) | 집필·문서 정리 | blog-writer·doc-curator |
| `publisher` | Read·Grep·Glob (+Web) | 발행 준비·검증(**업로드는 lead가 승인 후**) | notion-publisher |
> ⚠️ frontmatter `tools`는 경로 스코프 Write 미지원(flat allowlist). Write 보유 에이전트는 경로경계를 "본문 규약 + 사후 Files-changed 감사 + protected_paths 훅"으로 강제.

---

## 방법론 (원형별)

### §explore — 탐색·레퍼런스 매핑 (analyst / Claude Explore, 병렬)
- **언제**: "X 어디 있나"·호출부 추적·영향범위. 독립성 불필요·**넓이** 필요.
- **방법**: 여러 각도 동시 검색(이름·alias·문자열·import·producer/consumer). 한 grep 0건 ≠ 부재(§1). 못 찾으면 "inspected scope 미발견 + 검색어".
- **출력**: `file:line` 목록 + 1줄 요지 + 검색범위. **안티패턴**: 파일 통째 붙여넣기(메인 컨텍스트 보호가 spawn의 존재이유)·"아마 여기"(추정).

### §analyze — 자료·지표 분석 (analyst)
- **언제**: 스캔결과 점수화·판단, 자료 채굴→아이디어. **방법**: 실데이터 근거로 채점(§1), base-rate 우선(Bayesian), 도메인 채점기준은 프로젝트 SSOT.
- **출력**: 증거 기반 판단 + `file:line`/수치. **안티패턴**: 측정 전 결론·라벨 신뢰.

### §test-gap — 테스트 빈틈·거짓위안 사냥 (verifier / general-purpose)
- **방법**: (1) 분기표로 입력·상태·시간·데이터가용성 경우의 수 → 어느 케이스가 무테스트. (2) **거짓위안 탐지**: 통과하지만 assert 약함/fixture가 위험경로 못 태움/tautology/이름이 약속보다 적게 검증. (3) **테스트 안티패턴 카탈로그**: mock 행위테스트·프로덕션 test-only 메서드·불완전 mock(스키마 형상 미러 안 함)·의존성 미이해 mock·사후 통합테스트. (4) 빈틈은 **failing-test 스케치**(입력→assert)로 구체화(작성은 lead).
- **출력**: 우선순위 미커버 경로 + 스케치 + 거짓위안 지목. **안티패턴**: "테스트 더 필요"만.

### §parallel-impl — N파일 동형 병렬 기계작업 (maker ×N)
- **방법**: (1) **불변 규약 먼저 고정**(시그니처·네이밍·import)해서 N산출 동형. (2) 각 일꾼이 **이웃 코드 Read**해 스타일·idiom 맞춤(추정 금지). (3) lead가 pytest/ruff로 통합검증(맹신 금지)·충돌 조정.
- **출력**: 파일별 변경요지 + 규약 준수. **안티패턴**: 규약 없이 제각각·이웃코드 안 읽고 생성.

### §adversarial-review — 적대 검수 (verifier, deep-review 하니스 우선)
- **방법**: 1순위 **deep-review 하니스**(REVIEW.md) — 다관점 렌즈 → refute → completeness. `args.context`엔 **계약·불변식만**(결론 주입 금지). 페르소나 = **thinking-models 정식 렌즈**(ad-hoc 금지). 최고위험엔 `<indep-model>` 병행(모델독립). lead가 confirmed 전부 ground-truth 후 채택.
- **출력**: confirmed(심각도순 `file:line`+repro) + refuted(오탐, 기각사유) + 잔여위험/모델독립 표기. **안티패턴**: 단발 1렌즈·refute 없이 채택.

### §write / §publish — 집필·발행 (writer / publisher)
- **write**: 검증된 실파일에서만 초안(비밀·오해소지 금지). 발산 시 겹치지 않는 thinking-models 렌즈. **publish**: 준비+검증만, **업로드는 lead 승인 후**.

---

## 팀 = 기능/크래프트 매핑 (무한 확장 뼈대)
새 작업 = "어느 팀 + 도메인 특화 몇 명" 조립. 이름은 규칙대로 자동.
| 팀 | 목적 | starter 로스터 (원형) | 크래프트 |
|---|---|---|---|
| **research** | 조사·자료수집 | researcher(analyst)·material-analyst·web/source/social-analyst | investigate |
| **build** | 구현·검증 | coder(maker)·qa(verifier)·backtester(verifier)·safety-verifier·quant-verifier | (eng) |
| **content** | 집필·발행 | blog-writer(writer)·blog-reviewer(verifier)·media-planner(publisher)·notion-publisher·doc-curator(writer) | write/present |
| **analyze(도메인)** | 점수화·판단 | quant-analyst·risk-analyst·sentiment-analyst·onchain-analyst | analyze |
> lead = 항상 메인 Claude. 도메인 특화(onchain-analyst 등)는 해당 도메인 기준을 물려 확장.
