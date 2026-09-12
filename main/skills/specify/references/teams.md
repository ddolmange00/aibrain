# specify — 기획팀·서비스개발팀 편성(§3) · 장비(§4)

> [`../SKILL.md`](../SKILL.md) 의 참조 파일 — 2026-09-13 루트 라우터화로 **원문 그대로 이동**(내용 삭제 0). 새 팁은 이 파일의 해당 절에 머지(중복이면 기존 절 업그레이드·출처 접붙이기). 루트는 판정·절차 골격·포인터만.

## 3. 서브에이전트 — 기획팀·서비스개발팀 편성 지침

> **원칙**(AGENTS §9 과설계 회피): 역할마다 벤더·모델 호출문을 하드코딩하지 않는다. 아래 역할을 WorkPacket의 `requiredCapabilityIds`와 역할 계약(책임·출력·도구/출처·경계)으로 선언하고, 현재 실행 환경의 Team OS 라우터가 데이터 정책·가용성·위험·독립검수 조건에 맞는 클라우드/로컬 프로파일을 결정한다. Team OS를 사용할 수 없는 환경에서는 현재 세션의 동등한 서브에이전트 기능으로 즉석 편성한다. 병렬 3~5 제한·렌즈 orthogonal·위임 4요소(목표·출력형식·도구/출처·경계) 필수. 모든 위임 프롬프트에 한 줄 임베드: `이 작업: main/agents/AGENTS.md §1 규율 + §2 역할을 따른다(먼저 읽어라).` 검수역은 read-only이며 생산자와 다른 principal·delegation lineage를 사용한다.

### 3-a. 기획팀 (Product Discovery Team — §1 ①②③④ 담당)

| 역할 | 계열 | 단계 | 산출물(형식 고정) | 소환 요지 |
|---|---|---|---|---|
| `market-researcher` | DISCOVER | ① | 경쟁 구조 비교표·TAM-SAM-SOM(근거 링크)·Existing Alternatives | investigate 하니스 채널로 외부 fan-out. 수치는 1차 페이지 재확인, 추정치는 `추정` 라벨 |
| `user-researcher` | DISCOVER | ① | Proto-persona·페인포인트 목록(발언 verbatim·계정 수)·문제 크기 증거 | 국내 pain은 investigate §4-B 채널팩(앱리뷰·커뮤니티·FAQ). "많이 언급됨≠사실" 진위 판정 포함 |
| `reverse-planner` | ANALYZE | ① | 벤치마크 서비스의 유저플로우 복원도·역추정 PRD·역추정 KPI 트리·개선 가설 | 실제 서비스 화면·문서에서만 역추정(추측 구간은 `추정` 라벨). 산출은 개선 제안까지 |
| `spec-writer` | CREATE | ③ | T1 PRD·T3 기능명세·AC 초안 (미정은 [NEEDS CLARIFICATION] — **지어내기 절대 금지**) | lead가 확정한 문제·범위·우선순위를 입력으로 **형식화만**. 도메인 함의 누락(결제→PCI, 헬스→개인정보 등)은 답을 만들지 말고 open question으로 승격 |
| `spec-reviewer` | VERIFY | ③④ | 게이트③ 체크 findings(S0~S3): 모호어·테스트불가 AC·Non-goal 부재·기능ID 미매핑·예외 누락·**P0↔Release1↔Must 3장부 불일치** | read-only. **correctness·명시요구 영향만 flag**(gap 강박 금지 — 리뷰어는 찾으라면 만든다). fresh-context |

- **팀 흐름**: `market ∥ user ∥ reverse-planner`(병렬 3, 렌즈 orthogonal) → [**lead: Sharp Problem·Go/No-Go·우선순위 확정**] → `spec-writer` → `spec-reviewer` → [lead 최종 승인] → writing-plans로 핸드오프.
- **소환 프롬프트 4요소 예**(spec-writer):
  ```
  목표: 아래 확정 입력(문제 정의문·기능 목록·우선순위)을 T1 PRD + T3 기능명세서로 형식화.
  출력: main/skills/specify/references/templates.md의 T1·T3 형식 그대로(섹션 추가·생략 금지). 미정 사항은 [NEEDS CLARIFICATION: …]로 남기고 절대 지어내지 말 것.
  도구/출처: 확정 입력 + <프로젝트 경로>의 기존 코드·문서만. 외부 조사 금지(그건 researcher 몫).
  경계: 문제 정의·우선순위 변경 금지(lead 소관). 파일 생성은 <spec-dir>/ 안에만.
  이 작업: main/agents/AGENTS.md §1 규율 + §2 역할을 따른다(먼저 읽어라).
  ```

### 3-b. 서비스개발팀 (Service Delivery Team — §1 ⑤ 이후 담당)

기존 AGENTS §3 코딩 편성(researcher→coder→qa∥test-auditor→code-reviewer→deep-review)을 그대로 쓰되, **스펙 국면 전용 3가지를 추가**한다:

| 추가 요소 | 내용 |
|---|---|
| `ux-builder` (CREATE) | 와이어프레임→화면 실물. **소환 시 impeccable(웹 UI)·premium-design(하이엔드) 스킬을 로드**시켜 T3 화면 명세(컴포넌트ID·이벤트·예외)를 준수한 목업/실화면 산출. 화면 canonical name 유지(명세 역추적용) |
| `data-analyst` (ANALYZE) | 런칭 후 담당: 이벤트 택소노미 구현 검증·퍼널/코호트 집계·A/B 결과+재측정 계획·PMF 서베이 집계(n 병기). **인과 단정 금지**(§3-N — 측정 전 가설 라벨) |
| **스펙 추적성 계약** | coder·qa에 위임할 때 프롬프트에 명시: "모든 diff는 기능ID/AC 번호로 역추적 가능해야 하며, AC-4(non-goal guard — 범위 밖 파일·스키마·의존성 변경 없음)를 커밋 전 자가 확인". code-reviewer 검수 기준에 **AC 대비 검증**을 추가(스펙이 있는데 코드만 보는 검수 금지) |

- **팀 흐름**: `researcher`(내부 지형) → [lead: writing-plans로 계획] → `coder`(스펙 추적성 계약) ∥ `ux-builder` → `qa`·`test-auditor`(AC 전수 대비) → `code-reviewer`·deep-review(고위험) → 배포 → `data-analyst`(계기판). 안전 경계는 AGENTS §3을 상속하고, 모델 배정은 특정 모델명을 문서에 고정하지 않고 Team OS의 registry revision + inventory digest가 결속된 라우팅 결과를 따른다.
- **경계**: 구현 최종 책임은 lead(AGENTS §3 "구현 위임 금지" — coder 산출은 초안·병렬 기계작업). 실사용자 배포·과금·외부 발행은 대표님 승인 게이트(red line).

## 4. 장비 (4분류 — 호출 계약만 인라인, 상세는 도메인 README)

| 분류 | 무엇 | 호출·계약 | 언제 |
|---|---|---|---|
| 스킬 | brainstorming / investigate / writing-plans / write / impeccable·premium-design / dataviz / present | 데크 표준 호출 | 발산=① 전 · 조사=①·리서치역 · 계획=⑤ · 문체·화면·차트·제출문서=각 담당 |
| 템플릿 | [references/templates.md](templates.md) T1~T10 | 복붙 후 채움 — 섹션 임의 추가·생략 금지 | 전 단계 |
| OSS(미설치·등록만) | **OpenSpec**(`npx @fission-ai/openspec@latest init` — brownfield·Claude Code 스킬 자동생성) · **spec-kit**(`uv tool install specify-cli` — 템플릿·lean preset) | 도입은 대표님 승인 + 9범주 Vetting 후. 그 전엔 T10 자체 골격이 등가물 | 스펙을 repo 상주 SSOT로 관리하고 싶은 프로젝트 |
| 검증 근거 | [domains/create/product](../../../../domains/create/product/README.md) ⭐핵심 | 방법론 출처·함정·냉정 단서 전량 | 판정 근거가 필요할 때 |
