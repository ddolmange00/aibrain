---
type: research
status: active
updated: 2026-09-10
tags: [uiux, hierarchy, typography, grouping, evidence]
origin: project:crypto
maturity: B
---
# UI/UX 근거·X 좋아요 원장

마지막 주제별 조사: 2026-09-10 KST. 카탈로그 전수 확인은 2026-08-25 그대로입니다.
링크는 탐색용이며, 개별 사례의 시각적 완성도가 접근성·사용성 검증을 뜻하지 않습니다.

## 조사 범위

- `twitter-cli likes @ddolmange00 -n 200` 경로를 aibrain intake로 실행.
- 2026-08-21 UTC 동기화에서 **현재 좋아요 113개 전량 반환**, 신규 41·갱신 72.
- 2026-08-22 UTC 재개 동기화에서 최근 100개를 재확인했고 신규는 없었습니다.
- 로컬 자동 원천은 총 195개. 자동 `create/web` 31개를 전수 검토하고 `misc`,
  `ai/coding`의 디자인 오분류도 텍스트·이미지·영상으로 추가 회수.
- X는 좋아요를 누른 시각을 제공하지 않으므로 수집 시각만 확정할 수 있습니다.
- CLI 상한은 200이지만 현재 반환량이 113이어서 이 시점의 목록은 잘리지 않았습니다.

## 주장별 판정

| 주장 | 판정 | 근거 |
| --- | --- | --- |
| UI pattern은 이름만이 아니라 keyboard·state 계약이 필요 | CONFIRMED | W3C APG + GOV.UK/Material component guidance |
| WCAG 2.2를 현행 web 목표로 삼아야 함 | CONFIRMED | W3C Recommendation, 2.2 채택 권고 |
| AI interface는 능력/한계, correction, feedback, control이 필요 | CONFIRMED | Microsoft HAI + Google PAIR 독립 출처 |
| 국제화는 번역 외에 direction·locale 형식·사람 데이터 구조까지 설계해야 함 | CONFIRMED | W3C i18n 정의 + names/RTL 지침 |
| 포용적 설계는 permanent 장애만이 아니라 temporary·situational mismatch도 다뤄야 함 | CONFIRMED | Microsoft Inclusive Design + Windows 접근성 지침 |
| 실제 제품 motion 사례는 구현 아이디어 발굴에 유용 | 단일출처/영감 | 60fps.design; 효과를 보장하지 않음 |
| 특정 시각 스타일·spring token이 모든 제품을 고급스럽게 함 | 반증됨 | Open Analytics는 자사 디자인 언어라고 명시; 맥락 우선 |
| 특정 A/B 사례의 uplift가 다른 제품에서도 재현됨 | 미확인 | abtest.design은 사례 집계; 실험 원문·맥락별 재검증 필요 |
| `ui-ux-pro-max` 설치가 기존 스킬보다 항상 낫다 | 미확인 | 방대한 DB는 확인, 기존 impeccable과 중복·style reflex 위험 |

## A급 — 표준·공식 시스템

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — POUR, A/AA/AAA, focus not
  obscured, target size, dragging alternative, accessible authentication, status messages.
- [WAI-ARIA Authoring Practices Patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) —
  accordion, dialog, combobox, grid, tabs, tree 등 role/state/keyboard 예제.
- [APG Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) —
  Tab과 composite arrow navigation, roving tabindex, focus persistence.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) —
  Apple platform의 foundation·component·interaction 관례.
- [Material Design 3 Foundations](https://m3.material.io/foundations) — accessibility,
  content, token, state, layout.
- [GOV.UK Design System Components](https://design-system.service.gov.uk/components/) —
  공공 서비스에서 검증·코드화한 form/status/navigation components.
- [Carbon Design System](https://carbondesignsystem.com/) — working code, tools,
  resources, HIG가 결합된 제품 디자인 시스템.
- [Fluent 2](https://fluent2.microsoft.design/) · [Adobe Spectrum](https://spectrum.adobe.com/) —
  cross-platform components와 접근성 참고.
- [Shopify Polaris](https://polaris.shopify.com/) — commerce admin foundations,
  components, tokens. React 표면은 deprecated 표기이므로 현행 Web Components 확인.
- [web.dev Learn Accessibility](https://web.dev/learn/accessibility/) — semantic HTML,
  focus, motion, forms, automated/manual/AT testing의 구현 과정.
- [W3C Localization vs. Internationalization](https://www.w3.org/International/questions/qa-i18n.en) —
  번역과 구분되는 i18n 범위: locale 형식, bidi, localizable resource 분리.
- [W3C Structural markup and RTL](https://www.w3.org/International/questions/qa-html-dir.en) —
  HTML `dir`, logical CSS, runtime input의 `dir=auto`·`dirname` 계약.
- [W3C Personal names around the world](https://www.w3.org/International/questions/qa-personal-names.en) —
  이름 순서·구조·문자·정렬을 고정 field/validation으로 가정하지 않는 form 지침.
- [Microsoft Designing inclusive software](https://learn.microsoft.com/en-us/windows/apps/design/accessibility/designing-inclusive-software) —
  exclusion mismatch, 기능적 audience, 표준 control, high contrast·scaling·실사용자 검증.

## A~B급 — 연구·방법론

- [Nielsen 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) —
  status, real-world match, control, consistency, prevention, recognition, efficiency,
  minimalism, recovery, help.
- [Complex Application Design](https://www.nngroup.com/articles/complex-application-design/) —
  비선형 숙련 작업, working memory, tool transition, capability를 잃지 않는 clutter 감소.
- [Visual Design Principles](https://www.nngroup.com/articles/principles-visual-design/) —
  scale, hierarchy, balance, contrast, Gestalt.
- [Microsoft Guidelines for Human-AI Interaction](https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/) —
  CHI 2019 검증 절차를 거친 초기/사용 중/오류/시간축 지침.
- [Google People + AI Guidebook](https://pair.withgoogle.com/guidebook/) — autonomy,
  model alignment, safety, feedback, trust calibration.

## X 좋아요에서 승격한 실행 자료

| 원천 | 채택한 것 | 처리 |
| --- | --- | --- |
| [KAWAI UI Design Dictionary — 108 patterns](https://x.com/kawai_design/status/2087011119042814053) | 15범주 108개 명칭 전수 | [patterns.md](patterns.md)에 구현 계약을 보강해 승격 |
| [@dezainaz_ceo popup 16](https://x.com/dezainaz_ceo/status/2090671700312838418) | notice, subscribe, signup, booking, upgrade, diagnostic, calculator 등 popup의 목적별 구조 | dialog/popover 선택과 overlay pattern에 흡수 |
| [@dezainaz_ceo dashboard 16](https://x.com/dezainaz_ceo/status/2087112163752349841) | board, order table, civic portal, shifts, factory, learning matrix, map, energy, gantt, assets, hiring, support, media analytics, network, inventory | dashboard는 업종보다 task topology가 구조를 결정한다는 근거 |
| [@jakubkrehel interface-review](https://x.com/jakubkrehel/status/2087200943729164298) | diff scope, blast radius, 상태별 interface review, evidence-first severity | implementation testing과 review 계약에 흡수 |
| [Open Analytics design skill](https://x.com/uaghazadae/status/2090525353940820049) | 실제품 token·component·motion·copy를 함께 명세하는 방식 | design-system contract의 사례; OA 미감은 범용화하지 않음 |
| [ui-ux-pro-max skill](https://x.com/tom_doerr/status/2090321605322780920) | searchable catalog, stack별 구현 지침, data validation | 외부 설치 없이 방법만 참고; style DB의 평균화 위험 보류 |
| [60fps/UI resources list](https://x.com/UiSavior/status/2090486923496431675) | motion, trustworthy patterns, A/B cases, breakdowns | 아래 B급 사례 라이브러리로 등록 |
| [CSS scroll-trigger animation](https://x.com/clockmaker/status/2090571463279640837) | CSS progressive enhancement 후보 | browser support 확인 후 사용; 필수 content gate 금지 |
| [Linear graphs & punched cards](https://x.com/emilkowalski/status/2090495580577378328) | data report의 물성·layering 사례 | 특정 보고서의 visual inspiration으로만 사용 |
| [navigation bar motion](https://x.com/disarto_max/status/2090479368824836377) | shared active element, icon/label state | tab/nav microinteraction 후보; label·focus 보존 |
| [expanding tab item](https://x.com/nitishkmrk/status/2090423248307782069) | 선택 항목이 icon→label로 확장 | layout shift·target 안정성을 검증할 때만 |
| [dark mode toggle](https://x.com/insporadesign/status/2090661388154761359) | theme transition 사례 | 기능보다 장식이 앞서지 않도록 reduced motion 포함 |
| [Hugeicons clean UI](https://x.com/huge_icons/status/2090318160159559955) · [Tabler Icons](https://x.com/yamaguchidesign/status/2090335034112876758) | 일관된 icon family 후보 | 프로젝트당 한 family 원칙 유지 |
| [Generative UI Bench](https://x.com/rabi_guha/status/2090458934834532807) | generative UI의 structural validity·format 비교 문제 | leaderboard 수치는 원문 재확인 전 미등재 |
| [Open source design/taste 소개](https://x.com/AI_Caffeine/status/2084896319848820948) | AI에게 template보다 판단 기준이 필요하다는 문제 제기 | 본 백과사전의 목적에 흡수; star 수치 미사용 |
| [WebEditor 소개](https://x.com/GAZUA_KOR/status/2084907696516673554) | 브라우저에서 직접 조정하는 tight feedback loop | impeccable live 흐름과 중복, 신규 도구 미설치 |

## B급 — 사례·탐색 라이브러리

아래 원천의 전수 원장·종료 증명·검색·구현 계약은 [구현 참조 카탈로그](catalog.md)에
있습니다. 숫자는 2026-08-25 공개 열거 표면 기준이며, `partial`은 blocker와 재개 조건을
manifest에 남겼습니다.

- [60fps.design](https://60fps.design/) — 공개 leaf shot 2,022개, filter 108개. sitemap과
  Framer index 3,191 route 집합은 동일하며 표시 sequence 2,038 중 16개는 공개 leaf가 없습니다.
  인과·빈도·reduced motion·성능을 따로 검증합니다.
- [Projects by IF Pattern Catalogue](https://catalogue.projectsbyif.com/) — 공개 상세 67개.
  consent, authentication, AI capability/automation, security의 trust pattern.
- [abtest.design](https://abtest.design/) — 실제 제품 A/B 사례 47개의 가설 카탈로그.
  원 실험·segment·guardrail 확인 전 수치를 일반화하지 않습니다.
- [Design Spells](https://designspells.com/) — 상세 326개 전수와 직접 media URL. delight와
  작은 interaction 아이디어이며, title/tag만으로 보지 않은 timing을 추정하지 않습니다.
- [UXSnaps](https://uxsnaps.com/) — 2026-08-18 원본 homepage snapshot에서 화면 189개와
  lesson 943개를 복원. 현재 live route는 429이므로 그 이후 변경은 미확인입니다.
- [UI Playbook](https://uiplaybook.dev/) — 공개 component 문서 9개 전수. `radio` 1개는
  teaser-only라 구현 문서가 없습니다.
- [Inspora](https://inspora.design/) — 최신 social visual inspiration. 주소만 두지 않고 직접
  재생 검수한 항목은 [검증된 시각 표본 카탈로그](specimens.md)에 anatomy·state·motion과
  비복제 경계를 기록합니다. 공개 evidence로 복원 가능한 route 106개, 시각 검수 V1 10건이며
  전체 API/site 429와 public DB/sitemap 부재 때문에 사이트 전체성은 `partial`입니다.
- [Open Analytics Design Language](https://github.com/OpenLabs-so/oa-design) —
  pinned HEAD의 component 12·token 49·motion 9, 총 70개 구현 행. token부터 component
  source까지 연결된 특정 제품 시스템의 좋은 실물.
- [jakubkrehel/skills](https://github.com/jakubkrehel/skills) — 문서 46개 전수. accessibility, layout,
  typography, color, UI, writing을 owner로 분리한 evidence-first review 스킬.
- [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) —
  canonical CSV 4,308행 + JSON 3,519행, 총 7,827행. styles/colors/type/motion/UX/stack
  검색 자료이며 행 수는 품질 점수가 아닙니다. audited HEAD에서 upstream summary hash 4개가
  stale이므로 해당 freshness 표시는 재검증합니다.

## 좋아요 중 영감으로만 보존한 유형

luxury/minimal landing, gradient/background 모음, liquid/beam/metal borders, 3D cards,
QR reveal, speed slider, playful UI, 단일 feature section, font obsession, visual-only demo는
구현 원칙으로 승격하지 않았습니다. 프로젝트의 장면·브랜드·과업이 요구할 때만 위 링크의
원문을 다시 확인합니다. **좋아요를 눌렀다는 사실은 보편 규칙에 대한 승인과 다릅니다.**

## 갱신 규칙

- 표준 버전·platform guidance·browser support는 적용 시점에 다시 확인합니다.
- 새 좋아요는 먼저 기존 108 pattern·기초 원칙과 중복 검사합니다.
- 새 시각 효과는 최소 두 프로젝트에서 반복돼도 범용 규칙으로 자동 승격하지 않습니다.
- 수치·성공률·uplift는 1차 실험 원문이 없으면 `미확인`을 유지합니다.
- 백과사전의 규칙이 실제 사용자 test에서 반증되면 문서보다 관찰 결과가 우선합니다.

## 2026-09-10 — 정보 관계와 경계의 사용

**질문**: 카드·테두리·모서리 변경을 디자인 개선으로 오인하지 않으려면 무엇을 먼저
판단해야 하는가? 사용자 피드백은 “필요하거나 강조할 때만 박스를 사용하고, 선·배치·
폰트로도 위계를 만들라”였다. 범용화한 계약은 [product의 Layout](../product.md#layout)에
두고 여기에는 조사 증거와 채택 범위를 남긴다. origin=`project:crypto`, maturity=`B`
(실패 사례에서 일반화, 문서/판단 검수 단계; 새 규칙의 사용자 성과는 미측정).

### 방법과 최신성 경계

- 기존 sources/foundations/anti-ai/product/quieter와 UIUX Team Room 연결을 먼저 읽었다.
  이미 카드 남용 경고는 있었으나, 카드 대신 어떤 구조를 선택할지 판단하는 절차가 약했다.
  “flatter cards”·“reduce density”·운영 도구의 “glass card” 권고가 이 문제와 충돌해 수정했다.
- `investigate`·`agent-reach`를 통해 웹 검색/Exa → 저자·공식 원문 대조, 갤러리 공개 목록/
  상세, 별도 브라우저 시각 표본을 확인했다. 검색 snippet을 원문 정독으로 세지 않는다.
- `agent-reach doctor --json`: X 명시 credential 불완전, OpenCLI 확장 연결 미확인.
  로그인·cookie 추출·설치 없이 공개 검색/원문 연결로 대체했다. X 글 전체나 좋아요함을
  수집한 것이 아니다. `agent-reach check-update`: 설치 v1.5.0, 최신이라고 반환.
- catalog latest/search는 기존 등록 범위를 조회했다. latest는08-25/16일 경과 STALE를
  정상 반환했다. 이번 표본 조사로 manifest 전체나 latest 전역 날짜를09-10으로 덮지 않는다.
- 아래의 게시일, 프로젝트 표기일, 수상일, 목록 순번, 조회일은 서로 다른 값이다.
  “최신 스타일을 전부 학습했다”거나 갤러리 채택이 사용성 검증이라는 주장은 하지 않는다.

### 원문 대조와 적용 판단

| ID · 원천 | 시점·확인 수준 | 관찰 → 채택 / 차용하지 않을 것 |
| --- | --- | --- |
| H01 [Linear refresh](https://linear.app/now/behind-the-latest-design-refresh) · [공식 changelog](https://linear.app/changelog/2026-03-12-ui-refresh) | 2026-03-12, 공식 본문·비교 이미지 | 작업 본문보다 보조 내비게이션을 후퇴시키고 일관된 헤더/뷰 조작을 제공한다. 정보 밀도 보존을 명시한다. 실제 새 탭에는 둥근 모서리도 있어 “2026 트렌드=각진 디자인”의 근거로 쓰지 않는다. 동일 회사 두 페이지는 독립출처2개로 세지 않는다. |
| H02 [NN/G common region](https://www.nngroup.com/articles/common-region/) | 2020-07-12, 원문; 오래된 원리 | 경계는 관련 정보를 묶지만 남용은 복잡성을 늘린다. 공간으로 충분한 그룹은 경계를 생략하고, 관계가 모호하면 유지한다. 카드 전면 금지가 아니다. |
| H03 [NN/G visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/) | 2021-01-17, 원문; 기초 교차검증 | 색·대비·크기·그룹으로 읽기 순서를 전달한다. 글자·간격의 상대 차이를 설계하며 모든 숫자를 동등하게 굵게 만드는 처방은 채택하지 않는다. |
| H04 [NN/G cards](https://www.nngroup.com/articles/cards-component/) | 2016, 원문; 기초/반례 | 여러 관련 정보로 된 독립 단위를 묶는 카드에는 의미가 있다. 단순히 동일 종류 정보를 나열하는 데 테두리를 더하는 것은 별도 판단이 필요하다. |
| H05 [Carbon data table](https://carbondesignsystem.com/components/data-table/usage/) | 09-10 조회, 공식 문서; 개정일 미확인 | 같은 속성 비교에는 행/열, 보조 정보에는 펼침·상세, 많은 기록에는 페이지 이동을 사용한다. 무조건 card grid나 무조건 모든 상세 숨기기보다 과업에 맞춘다. Carbon의 색·모서리·모든 행높이 수치를 타 제품에 강제하지 않는다. |
| H06 [W3C 비텍스트 대비](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | 09-10 조회, WCAG2.2 해설 | 경계 없는 제어도 식별 가능한 내용과 충분한 포커스 표시가 필요하다. 제어 식별에 필요한 경계와 장식선을 구분한다. 인지 접근성상 명시 경계가 도움이 될 수 있으므로 최소 선 개수를 목표로 삼지 않는다. |
| H07 [Jakub: Details](https://jakub.kr/writing/details-that-make-interfaces-feel-better) | 본문 확인, 게시일 본문 미표기 | 제목/본문 줄바꿈, 숫자 폭, 광학 정렬을 조정한다. 저자의 shadow 선호와 이미지 outline 예시는 필요에 따른 경계 선택의 사례다. shadow로 바꾸면 항상 좋아진다는 규칙, macOS 폰트 smoothing을 Windows에 일괄 적용하는 규칙은 채택하지 않는다. |
| H08 [Jakub: Less is more](https://jakub.kr/writing/less-is-more) | 본문 확인, 게시일 본문 미표기 | 반복 사용에서 불필요한 표현이 만드는 비용을 검토한다. 단순화를 기능·데이터 삭제와 동일시하지 않는다. 과업/빈도에 따라 표현 강도를 선택한다. |
| H09 [Anthony Hobday: Notes](https://anthonyhobday.com/blog/20260411) | URL 날짜2026-04-11, 본문 날짜 미표기; 본문 확인 | 추가 요소가 늘리는 관계와 불필요한 주목을 검토한다. 타이포·배치·색의 위계와 고빈도 사용에 맞는 절제를 차용한다. 저자의 미감 판단을 실험으로 입증된 수치로 포장하지 않는다. |
| H10 [Workday + Sana 설계자 회고](https://karyll.com/projects/workday-sana) | 프로젝트 표기2026-01-07; 발행일 미확인, 본문 확인 | 타이포 위계/공간 조정과 함께 검색 이동·빈 공간·추가 스크롤에 대한 고객 반발도 기록한 사례다. “여백 확대=성공”의 반례로 사용하며 고객 피드백은 저자 보고로 표기한다. 1.125 scale을 보편 정답으로 고정하지 않는다. |
| H11 [CSS WG 회의록](https://www.w3.org/2025/11/12-css-minutes.html) | 2025-11-12 회의, 공식 본문 | 여러 배경에서 구분할 수 있는 경계에 대한 논의. 다중 경계 논의를 현재 모든 브라우저가 구현한 CSS 기능이나 채택 규격으로 오인하지 않는다. |

### X의 직접 확인 한계

- H07이 연결하는 [Jakub X](https://x.com/jakubkrehel/status/2031414681043186004)는
  직접 열기 실패. 저자 사이트 본문만 채택했고 X 댓글·반응·최신 일자는 주장하지 않는다.
- H11 관련 [Lea Verou X 설문](https://x.com/LeaVerou/status/1985123158370680869)도
  직접 열기 실패. 공식 회의 날짜를 게시물 날짜로 옮겨 쓰지 않는다.
- [GitLab UI floating borders MR](https://gitlab.com/gitlab-org/gitlab-ui/-/merge_requests/5142)
  (2025-05-05)은 조사원이 원문 확인한 반례 후보다. floating UI 분리의 필요성은 H06으로
  교차확인하며, MR 제안/댓글을 merge된 현행 표준으로 승격하지 않았다.
- Emil 코스 회고의 shadcn 임베드는 표시 날짜와 연결 게시물ID 시점이 맞지 않아 이번
  X 원문 인용 근거에서 제외했다. 유명 디자이너 이름만으로 신뢰도를 올리지 않는다.

### 디자인 모음 사이트의 현재 공개 표본

| 사이트 | 09-10 확인한 표면 | 최신성/적용 경계 |
| --- | --- | --- |
| [Awwwards SOTD](https://www.awwwards.com/websites/sites_of_the_day/) | 공개 목록: USAvionix09-09, Seasats09-08, Why Zero09-07, United Carriers09-06, Gionatan Nese '2609-05 | 날짜는 수상일이다. 마케팅/브랜드 표본의 타이포·공간·전환 관계를 관찰하되 거대한 hero·스크롤 연출을 운영 화면에 이식하지 않는다. |
| [60fps](https://60fps.design/) | 현 목록 최상단 순번2060 District,2059 Yazio,2058 Pool. 기존 카탈로그2038보다 후속 표시 확인 | 순번은 게시일이 아니다. 전체 leaf 동기화는 미실행. 신규 District offline 상세, X folder sheet, Claude voice border pulse 본문을 확인했다. |
| [District offline](https://60fps.design/shots/district-no-internet-connection-empty-state-animation) | 갤러리 상세 설명: 오류 문구·재시도 버튼과 별개인 idle 일러스트 | 상태 설명/복구행동의 안정성을 참고. 반복 애니메이션이 트레이딩 대시보드에 적합하다고 결론내리지 않는다. |
| [X folder sheet](https://60fps.design/shots/x-create-new-folder-sheet-interaction) | 저장 후 toast action→sheet→입력 단계 상세 | 추가 표면이 임시 조작 범위를 드러내는 반례. X 디자이너 게시물로 세지 않는다. |
| [Claude voice border pulse](https://60fps.design/shots/claude-voice-selection-border-pulse-interaction) | 선택 경계 상호작용 상세 | 선택 상태의 경계와 상시 장식 경계를 구분할 후보. 갤러리 설명만으로 접근성/빈도 적합성을 승인하지 않는다. |
| [Design Spells](https://designspells.com/) | 공개 shell 접근, 이번 세부 미디어 검수는 미실행 | 텍스트 fetch만으로 최신 feed 전수를 읽었다고 하지 않는다. |
| [Lapa Minimal](https://www.lapa.ninja/category/minimal/) | category 페이지·작품 링크 확인; homepage 첫 fetch 실패 후 category 성공 | “minimal” 태그는 구조/사용성의 증거가 아니다. 목록 작품 게시일 미확인. |
| [Godly Minimal](https://godly.website/websites/minimal) | category shell 접근; homepage fetch 실패 | 원문 작품과 시각 근거 확인 전 새 디자인 규칙 채택 없음. |
| [Curated](https://curated.design/) | shell/템플릿 설명 접근, 작품 목록은 loading | 최신 작품 전수 미확인. 템플릿 판매 설명을 제품 UX 연구로 쓰지 않는다. |
| [Mobbin](https://mobbin.com/) | 공개 안내/preview 페이지 접근 | 전체 유료 앱 flows·최신 화면 접근은 미확인. |
| [Pageflows](https://pageflows.com/) | homepage/blog fetch 실패 | 이번 내용 채택 없음. |

### 직접 본 시각 표본

09-10 설치된 Playwright의 격리 Chromium으로 공개 페이지/이미지를 캡처한 뒤
`view_image`로 확인했다. 원격 이미지의 로컬 복사본은 임시 검수 자료이며 재배포 자산이
아니다. 임시 폴더: `C:/Users/ddolm/AppData/Local/Temp/desk-visual-reference-XzWKZp`.

- **Linear**: `linear-product-separators.png`와 `linear-product-sidebar.png`.
  비교 이미지에서 중복 구분선을 줄인 목록/컨트롤, 활성 항목만 남기는 배경 강조를
  관찰했다. 공통 기준선·간격·선택 상태를 차용한다. 이미지 합성의 gradient와 흐려지는
  하단은 제품 UI 대비 기준이 아니며, 임의의 “섹션당 선1개” 규칙은 만들지 않는다.
- **Awwwards 목록**: `awwwards.png`. 이미지와 아래 메타데이터가 공통 열·간격으로
  묶이고 이미지+설명을 둘러싸는 외곽선은 없다. 필터·버튼에는 별도 표면이 있어
  콘텐츠 그룹과 제어 영역의 처리 차이를 볼 수 있다. 작품 thumb를 원사이트 완성
  화면 검증으로 세지 않는다. USAvionix 원사이트는 로딩 상태여서 미감 근거에서 제외했다.
- **60fps 목록**: `60fps.png`. 분류 탐색과 선택 상태를 참고하되 커다란 워드마크와
  영상 중심 여백은 도구 UI의 기본값으로 삼지 않는다. 정지 캡처로 모션 품질을 입증하지 않는다.

기존 카탈로그와 겹치는 일반 구조 표본이므로 승인 Atlas 컬렉션이나 specimen 수를
늘리지 않았다. 조사자는 원천/시점, 시각 검수자는 실제 화면, 통합자는 반례와 적용
범위를 교차 확인했다.

### 종합 판정과 저장 위치

- **교차근거 있음**: 정보 중요도를 차등화하고 공간·정렬·타이포로 그룹을 표현하되,
  필요한 common region/조작 경계를 남긴다(H01~H06). 기계적인 border 수 감소가 아니다.
- **반증됨**: 둥근 모서리/그림자/선/여백 중 한 요소가 세련됨을 보장한다는 보편 주장.
  H01에는 둥근 탭이 있고 H02/H06에는 경계의 효용이 있다.
- **반례 채택**: 업무 밀도를 낮추고 탐색 위치를 바꾸면 심미적 의도와 별개로 사용자
  작업 비용이 늘 수 있다(H10). 실제 숙련 과업을 검수해야 한다.
- **미확인/기각**: 검색된 개인 글의 “scan2배/35% 개선” 등 실험 방법 없는 수치,
  “2026에는 카드가 끝났다”는 추세 일반화, 좋아요 수=디자인 품질, gallery승인=사용성 보장.
- **실행층 반영**: SKILL→product Layout, anti-ai, foundations, quieter에 역할별로 연결.
  Team Room은 이 원장의 canonicalRef를 후보 자료로 연결한다. 외부 작품을 승인된
  Atlas 구현 예제로 자동 승격하거나, 모델 훈련·팀 성장 점수를 갱신하지 않는다.
- **검수 과업**: 같은 데이터20행 비교, 동일지표12회 관측, 다수 뉴스/선택상세, 독립
  경고·입력·dialog에서 구조 선택을 검토한다. 렌더링/접근성과 실제 사용자 실험은
  별도 증거로 기록한다. 기록 수만 늘리는 것을 학습 완료로 취급하지 않는다.

### 반영 검증

- 기존10개 파일에 조사/판단/연결을 분리 반영했고 새 연구 폴더·앱 UI·실행 서비스·모델
  설정은 만들거나 변경하지 않았다. 수정 전 파일은 임시 `uiux-hierarchy-research-r6kippmq`
  폴더에 바이트 보존했다. 기존 dirty 변경을 되돌리지 않았다.
- `skill-creator/scripts/quick_validate.py <impeccable>` 실제 실행: `Skill is valid!`.
  Markdown 신규 상대 링크9개, 연구 frontmatter/절 anchor, 공용 junction 내용 일치 확인.
  JSON/JSONL 파싱·자료 ID26개 중복 없음·기존 역할33개의 ID/배정/provider 유지 확인.
  변경 범위 `git diff --check` 통과(LF/CRLF 경고만).
- 독립 qa의 4과업 문구 검수: 비교20행→표, 같은 지표12개월→시계열, 경고/dialog→필요한
  경계 유지, 브랜드/전문 도구→밀도 구분. 차단할 모순 없음. 일반 연구 자료의 연결
  범위를 넓히지 않도록 새 Team Room 항목은 UIUX팀에만 연결했다.
- 스킬의 판단 개선을 확인한 것이며, 새 기준으로 구현한 화면의 사용자 실험이나
  모델 가중치 학습을 수행한 것은 아니다. 이번 요청은 조사와 지속 지침 반영으로 완료한다.
