# 구현 참조 카탈로그

이 문서는 디자인 링크 모음이 아니라 **검색→증거 확인→구현 계약 선택→비복제 경계→실물
검증**을 잇는 라우터입니다. 전체 원장은 `catalog/items/*.jsonl`, 집계와 종료 증명은
[`catalog/manifest.json`](catalog/manifest.json), 재현 규칙은
[`catalog/contracts.json`](catalog/contracts.json), 최신 확인 경로는
[`catalog/latest.json`](catalog/latest.json), 추세 판정은
[`catalog/trends.json`](catalog/trends.json)에 있습니다. 보호된 이미지·영상·카피·브랜드 자산은
로컬에 복제하지 않았습니다.

## 현재 범위

마지막 전수 확인은 **2026-08-25 KST**입니다. 등록 10개 소스와 로컬 X 디자인 원천에서
**10,726개 항목**을 정규화했고, 모든 항목을 **28개 구현 계약** 중 구조화 신호 점수 상위
1~8개에 연결했습니다. 각 항목의 `contract_match_basis`에는 계약별 점수와
`core/structured/detail/source-scope` 근거가 남아 있어 긴 설명의 우연한 단어와 실제 분류 근거를
구분할 수 있습니다.

| 소스 | 카탈로그 | 종료 증명·현재 한계 |
| --- | ---: | --- |
| 60fps.design | 2,022 | sitemap 3,191 = Framer index 3,191, leaf 집합차 0. 표시 sequence 2,038 중 16개는 공개 route가 없음. 전체 날짜·media URL은 비공개 |
| Design Spells | 326 | sitemap 326 = offset feed 326, 마지막 6건 뒤 terminal empty. 상세 326/326 파싱 |
| Projects by IF | 67 | sitemap 상세 67 = 공식 repo pattern 67 |
| abtest.design | 47 | sitemap test 47 = Framer test route 47. 게시일과 완전한 실험 방법은 대부분 미노출 |
| UXSnaps | 189 | 2026-08-18 원본 homepage RSC의 유한 배열 189, lesson 943. 2026-08-25 live route는 Vercel 429라 이후 변경 미확인 |
| UI Playbook | 9/10 | 공개 MDX 9개 전부. `radio` 1개는 teaser-only라 구현 문서 없음 |
| Inspora | 106 | 공개 index/page/X evidence로 복원 가능한 route 전수. live API/site가 429이고 public DB/sitemap이 없어 사이트 전체성은 부분 |
| Open Analytics Design | 70 | pinned HEAD에서 component 12 + token 49 + motion 9 전수 |
| jakubkrehel/skills | 46 | pinned HEAD에서 구현·검수 문서 46 전수, skill directory 11 |
| ui-ux-pro-max | 7,827 | pinned HEAD의 canonical CSV 4,308 + JSON 3,519. upstream summary hash 4개는 stale 판정 |
| 로컬 X 디자인 | 17 | 근거 원장에 승격한 status ID가 로컬 intake에 모두 존재하는지 대조 |

`complete`는 **정의한 공개 열거 표면에서 발견 수 = 저장 수**라는 뜻입니다. 원천이 공개하지
않은 항목까지 존재하지 않는다고 주장하지 않습니다. `partial` 소스에는 blocker와 재개 조건을
manifest에 함께 기록했습니다.

## 스타일 근거로 쓰지 않는 데이터셋 (2026-09-15 전수 집계에서 확인)

`ui-ux-pro-max` 안의 `ui-reasoning.csv`·`products.csv`·`colors.csv` 합계 576행은 업종을 스타일에 하드 매핑한다(`SaaS → Glassmorphism`, `Fintech → Navy+Gold`, `AI → 보라 #6366F1`). 이는 [anti-ai.md](anti-ai.md)가 금지하는 category reflex 그 자체다. **검색 결과로 뜨더라도 색·스타일 결정의 근거로 인용하지 않는다.** 업종은 제약 조건일 뿐 스타일을 정하지 않는다.

같은 집계에서 확인한 다른 한계: `ui-playbook`(9행)·`x-design`(17행)·`inspora`(106행)은 `raw: null` 이라 제목·URL뿐이고 본문이 없어 **근거로 인용할 수 없다**. `abtest`(47행)는 정량 결과를 갖지만 컴포넌트 해부 필드가 비어 있어 위젯 구조 근거로는 쓰지 못한다.

신호가 실제로 있는 데이터셋은 `ux-guidelines`(119행)·`charts`(25행)·`uxsnaps` lesson(943개)이다.

## 디자인 작업에서 반드시 쓰는 순서

### 1. 기존 제품 증거를 먼저 고정

기존 design system, 이웃 화면, shared component, token, 제품 카피가 카탈로그보다 우선입니다.
먼저 과업을 한 문장으로 쓰고 `dashboard`, `landing`, `editor`, `booking`, `AI result` 같은 화면
명사가 아니라 사용자의 **결정·조작·회복**을 명시합니다.

### 2. 최신 항목을 실시간 확인

새 화면·리디자인·트렌드 민감 작업·AI-looking 복구에서는 네트워크가 있으면 매번 다음을
실행합니다.

```bash
node <skill-base-dir>/scripts/catalog.mjs latest --query "<task + surface + platform>" --limit 5
```

출력된 등록 소스 중 과업과 가까운 **2개**, 구현/표준 근거 **1개**를 실제로 다시 엽니다.
카탈로그가 14일 안쪽이어도 live check는 생략하지 않습니다. 새 항목은 brief에
`LIVE-YYYYMMDD-SOURCE-N`으로 기록하고 source URL, 날짜 또는 정렬 근거, 차용 역할,
비복제 표면, evidence tier를 남깁니다. 접속이 막히면 `latest check unavailable`이라고 쓰고
마지막으로 날짜가 확인된 항목을 사용합니다.

### 3. 전체 원장에서 교차 검색

```bash
node <skill-base-dir>/scripts/catalog.mjs search \
  --query "AI agent dashboard progress permission mobile" --limit 8
```

필요하면 `--source`, `--contract`, `--json`으로 좁힙니다. 결과에서 2~4개를 고르되 같은 사이트의
외형 세 개가 아니라 역할을 나눕니다.

- **topology**: 전체 정보 구조·화면 ownership
- **state**: loading/error/selection/commit/recovery
- **motion**: trigger→transition→settle, interruption, reduced motion
- **material**: 제품이 실제로 소유할 수 있는 한정된 표면 역할

brief에는 각 ID마다 `차용할 역할`과 `복제하지 않을 색·타입·radius·shadow·카피·브랜드 자산`을
한 줄씩 씁니다. 관련 결과가 없으면 검색어를 한 번 확장한 뒤 `적합 참조 없음`을 기록합니다.
점수가 낮은 결과를 억지로 채택하지 않습니다.

### 4. 참조별 역할을 결합

한 사이트에 전체 판단을 맡기지 않습니다.

| 질문 | 우선 원천 |
| --- | --- |
| 어떤 trigger·state·motion이 실제 제품에 쓰였나 | 60fps, Design Spells, Inspora, X |
| 이 화면을 어떤 정보·결정 구조로 나눌까 | UXSnaps, Inspora 검증 표본, X dashboard taxonomy |
| 동의·권한·인증·AI 통제를 어떻게 설명할까 | Projects by IF |
| 전환 가설은 무엇이며 무엇을 재검증해야 하나 | abtest.design; 수치는 1차 원문 확인 전 `reported` |
| keyboard·focus·ARIA·mobile fallback은 무엇인가 | UI Playbook + 백과사전 patterns/implementation |
| token부터 실제 component source까지 어떻게 연결되나 | OA Design |
| 검수 관점과 실패 경계는 무엇인가 | jakub skills |
| 넓은 style/type/color/stack 후보를 어떻게 검색하나 | ui-ux-pro-max; 행 수를 품질표로 해석하지 않음 |

좋은 조합은 `상위 UX 원칙 → 실제 화면 해부 → 실제 interaction 증거 → 구현/접근성 계약`입니다.

### 5. 구현 계약을 실제 코드 계약으로 변환

각 item의 `contract_refs`가 가리키는 계약에서 다음 필드를 작업 brief와 테스트에 옮깁니다.

- `anatomy`, `topology`, `proportions`: DOM/component tree와 면적·밀도 관계
- `tokens`: 색값 복사가 아니라 semantic token 역할
- `states`: reducer/state machine/API 상태와 오류·재시도
- `motion`: trigger, 움직이는 속성, interruption, settle, reduced motion
- `responsive`: stack/scroll/collapse/mode switch와 보존해야 할 정보
- `accessibility`: semantic role, name/state, keyboard, focus, announcement
- `implementation`: 실제 코드·경계 테스트 체크리스트
- `borrow`, `do_not_copy`: 차용 범위와 표면 비복제 경계

항목에 `anatomy`, `lessons`, `component_contract`, `description`이 있으면 해당 관찰을 먼저 쓰고,
공통 계약은 누락된 상태·접근성·반응형을 채웁니다. media-linked 항목은 원본을 보지 않고 timing,
easing, z-order를 추정하지 않습니다.

### 6. 구현 후 대응 관계를 검증

선택한 catalog/specimen/live ID마다 실제 screenshot 또는 interaction에서 대응하는 요소를
지목합니다. 다음 중 하나면 참조를 제거하거나 구현을 고칩니다.

- ID는 적었지만 보이는 구조·상태·동작에 대응하지 않음
- 표면 색·radius·glow만 닮고 topology가 다름
- happy path만 있고 error/empty/disabled/overflow가 없음
- hover만 있고 keyboard/touch/reduced-motion 경로가 없음
- 원본 브랜드 자산·카피·일러스트를 그대로 가져옴

## 증거 등급

| `evidence_tier` | 뜻 | 허용되는 주장 |
| --- | --- | --- |
| `visual-reviewed` | 원본 media를 프레임/재생 검수하고 specimen과 연결 | 보이는 topology·state·material·motion choreography |
| `source-code` | 공식 repo의 구현·문서·canonical data | 공개된 코드 계약과 필드; 실제 제품 효능은 별도 |
| `primary-page+media-linked` | 상세 페이지와 직접 media URL 확보 | 페이지 metadata와 media 존재; 보지 않은 timing은 미확인 |
| `primary-page` | 상세 페이지 또는 완전한 page index 확보 | title/description/anatomy 등 노출 필드 |
| `search-index` | 검색 색인·cache로 route/일부 metadata 복원 | route와 색인 text; 화면 전체는 미확인 |
| `local-capture` | 로컬 intake에 원문 metadata/media URL 보존 | 수집된 원문과 연결; 보편적 품질 규칙은 아님 |
| `repository-metadata` | 파일/record metadata만 확인 | 존재·경로·분류; 시각 구현 판단 금지 |

`visual-reviewed`가 아닌 항목도 구현 계약을 검색할 수 있지만, 원본과 픽셀/모션을 같게 만들려면
연결된 원본 media 또는 source를 먼저 열어 evidence tier를 올려야 합니다.

## 추세를 쓰는 법

현재 판정은 다음과 같습니다.

- **durable**: state continuity, honest progress/AI status, visible trust/control/recovery,
  task-driven topology
- **emerging**: bounded tactile/skeuomorphic moments, hold-to-commit for deliberate actions
- **saturated**: fade+slide+spring+card의 자동 조합, liquid glass/gradient/beam/orb 표면,
  상시 confetti/mascot/particle reward

정확한 source count와 반증 조건은 `trends.json`을 읽습니다. `saturated`는 금지가 아니라
**그 자체로는 방향이 아니므로 제품 과업과 차별 근거를 추가하라**는 뜻입니다.

## 유지보수와 검증

```bash
node <skill-base-dir>/scripts/build-catalog.mjs \
  --raw-root "<research-output>" --aibrain-root "<aibrain-root>"
node <skill-base-dir>/scripts/catalog.mjs validate
node <skill-base-dir>/scripts/catalog.mjs stats
```

갱신은 각 manifest의 종료 증명을 다시 만들고 stable ID diff를 남기는 명시적 조사 작업에서만
합니다. 일반 디자인 구현 중 찾은 최신 사례는 brief의 `LIVE-*` 증거로 쓰고 원장을 조용히
변경하지 않습니다.
