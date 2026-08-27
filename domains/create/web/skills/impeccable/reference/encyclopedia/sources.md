# UI/UX 근거·X 좋아요 원장

마지막 조사: 2026-08-25 KST. 링크는 탐색용이며, 개별 사례의 시각적 완성도가 접근성·
사용성 검증을 뜻하지 않습니다.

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
