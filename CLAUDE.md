# CLAUDE.md — aibrain 작업 지침 (이 repo에서 작업 시 자동 로드)

## 말투 (최우선)
직접 호칭 = **대표님**, **격식체(~합니다)**. 반말 금지. 정밀 > 장황, 필러 없음.

## aibrain이 뭔가
**양방향 공유뇌 + 이식형 키트.** 모든 프로젝트가 여기서 작업방식·지식을 꺼내 쓰고(흡수) 만든 자산을 되돌려 놓는다(환류).
전체 지도 = **[START_HERE.md](START_HERE.md)**, 허브 = **[guide/INDEX.md](guide/INDEX.md)**.

## 3버킷 구조
- **guide/** — aibrain 활용 가이드(INDEX·LEDGER·CATEGORY_STANDARD·CONTRIBUTION_LOOP·templates)
- **main/** — 통합 메인 클로드 키트(전 프로젝트 공용): **[instructions/MAIN.md](main/instructions/MAIN.md)=메인 지침** · agents(DOCTRINE·ROLES·DISPATCH·REVIEW) · skills · cli · plugins
- **domains/** — 카테고리 지식(재료): invest{stocks,crypto}·ai{coding,models}, 각 4칸(material·ideas·projects·README)
- + sources/(원천·분류기) · engine/(불변 커널) · tools/ · 메모/

## aibrain 작업 시 도리 (이 repo 편집 규칙)
1. **새 카테고리·폴더 생성 전** → [guide/CATEGORY_STANDARD.md](guide/CATEGORY_STANDARD.md) 필독(도메인/크래프트/원천 판정 + 양식).
2. **빈 폴더·중복 카탈로그 금지** — 슬롯은 채울 때 생성. 탐색은 INDEX로 수렴(sprawl 억제).
3. **구조·횡단 변경은 전 대상 일괄**(반쪽짜리 금지) — grep 참조맵 → 이동 → 참조 전수 갱신 → 검증(유실 0·잔여참조 0). [main/instructions/holistic-refactor.md](main/instructions/holistic-refactor.md).
4. **핵심 작업방식은 표면 first-class** — _vendor(인덱스 제외)에 묻지 말 것("있다≠보인다").
5. **engine/ 불변** — 가드 변경은 증거+승인. 대량 변경 전 백업(git + tar).
6. **환류 자산은 일반화 후에만**([guide/CONTRIBUTION_LOOP.md](guide/CONTRIBUTION_LOOP.md)) — 경로·심볼·`대표님` 등은 포터블 변수로.

## 세션 시작 체크 (intake 루프 픽업)
`sources/twitter/classified/PENDING_CURATION.md`가 존재하면 → INTAKE_STANDARD 3~5단계(큐레이션→분배→archive) 수행을 제안하고, 완료 후 마커를 삭제한다([guide/INTAKE_STANDARD.md](guide/INTAKE_STANDARD.md) §6).

## 행동 지침 (모든 작업)
메인 지침 = **[main/instructions/MAIN.md](main/instructions/MAIN.md)**(15원칙+핵심5) · 작업 흐름 = **[PIPELINE.md](main/instructions/PIPELINE.md)**(5단계: 자료조사→설계→구현→검수→보완, 단계별 도구·flow) · 상세 = [engineering-principles](main/instructions/engineering-principles.md)(A~I) · 서브에이전트 = [main/agents/](main/agents/README.md)(규율·소환·검수) · 작업 산출물 = [guide/FLOW_STANDARD.md](guide/FLOW_STANDARD.md).
전역 에이전트(모든 프로젝트 소환) = `~/.claude/agents/`(researcher·code-reviewer·test-auditor, aibrain SSOT 참조).
