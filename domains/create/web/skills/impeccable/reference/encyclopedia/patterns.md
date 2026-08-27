# UI 패턴 사전 — 108개

2026-08-21 X 좋아요에서 발견한 KAWAI UI Design Dictionary의 108개 명칭을
W3C APG·플랫폼 관례·실무 구현 계약으로 보강했습니다. 이름은 검색과 대화를 위한
색인입니다. **패턴을 골랐다는 것은 모양이 아니라 행동·상태·접근성을 채택했다는 뜻**입니다.

표의 `구현 핵심`은 최소 계약입니다. 복합 widget은 가능하면 검증된 native element나
Radix/React Aria 같은 접근성 primitive를 사용하고, 직접 만들 때 WAI-ARIA APG의 해당
keyboard pattern을 그대로 구현합니다.

## Navigation — 14

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Hamburger Menu | 좁은 화면의 저빈도 보조 탐색 | 핵심 목적지가 자주 쓰임 → tab bar/visible nav | button의 accessible name·`aria-expanded`; 열림 시 focus·Escape·복귀 |
| Tab Bar | 모바일의 3–5개 동급 최상위 목적지 | 깊은 계층·6개 이상 | 현재 항목 label+icon+selected state; safe area; 각 목적지 상태 보존 |
| Breadcrumb | 2단 이상 계층에서 현재 위치·상위 이동 | flat IA·단일 flow | `<nav aria-label="Breadcrumb"><ol>`; 현재 항목 `aria-current="page"` |
| Sidebar Navigation | 복잡한 desktop app의 지속 탐색 | 간단한 사이트·모바일 주 탐색 | landmark, 명확한 active, collapse해도 icon-only 이름 유지 |
| Mega Menu | 대형 사이트의 많은 링크를 범주별 탐색 | 항목 적음·모바일 | trigger button, click/keyboard 우선, heading group, focus 이동·밖 클릭 |
| Pagination | 목표 지향 검색·관리 목록·위치 복귀 | 연속 탐색 feed | 고유 URL, 현재 page, 이전/다음, 필터 유지, 결과 범위 표시 |
| Infinite Scroll | 발견형 feed·끝없는 소비 | 비교·검색·footer 접근·위치 복귀 중요 | loading announcement, manual load 대안, URL/scroll restoration |
| Sticky Header | 주 행동·문맥을 스크롤 중 유지 | viewport를 과도하게 점유 | focus/anchor를 가리지 않음, `scroll-padding-top`, compact 변화 안정 |
| Drawer | 모바일 nav·filter, 좁은 secondary panel | 긴 복합 작업 → full page/dialog | modal/nonmodal 구분, title, focus trap·Escape·trigger 복귀 |
| Command Palette | 숙련자의 빠른 검색·명령 | 초보자의 유일한 진입점 | visible alternative, Cmd/Ctrl+K, combobox/listbox semantics, recent actions |
| Segmented Control | 2–5개의 짧고 배타적인 view/mode | navigation·긴 label·다중선택 | radio group 또는 buttons; selected state; 즉시 반영 여부 명확히 |
| Tabs | 같은 문맥의 2–7개 panel 전환 | 순차 절차 → stepper; 페이지 이동 → nav | APG tablist/tab/tabpanel, arrow keys, lazy panel의 상태 보존 |
| Stepper / Wizard | 순서·의존성이 있는 복잡한 절차 | 자유 이동 가능한 설정·짧은 form | 현재/완료/오류, back·resume, 데이터 보존, 단계명과 총량 |
| Anchor Navigation | 긴 문서의 section 이동·현재 위치 | 짧은 페이지 | 실제 anchor URL, focus 가능한 heading, sticky offset, scrollspy는 보조 |

## Layout — 9

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Grid Layout | 동일 차원의 항목 비교 | 내용 길이·중요도가 크게 다름 | CSS Grid, minmax/auto-fit, DOM 순서=읽기 순서 |
| Masonry Layout | 이미지 중심 발견·높이 다양 | 순서·행 비교·키보드 이동 중요 | CSS masonry 지원 확인, visual order가 reading order를 깨지 않게 |
| Card Layout | 독립 객체가 반복·선택·이동됨 | 단순 텍스트 그룹·중첩 card | click target 명확, heading hierarchy, 전체 card link 중첩 금지 |
| Split Screen | 입력/미리보기·목록/상세 동시 작업 | 좁은 화면·두 pane 중요도 불균형 | resizable일 때 separator keyboard, mobile은 view 전환과 상태 보존 |
| Hero Section | 마케팅 첫 화면에서 약속·증거·CTA | app 작업 화면·내용 없는 과장 | 한 가치 제안, 실제 proof, 1차 CTA; viewport 높이 강제 금지 |
| Bento Grid | 크기 차이가 실제 중요도를 나타냄 | 유행 때문에 카드 크기만 다름 | 정보 우선순위가 cell span을 설명, 좁은 화면 reading order 검증 |
| Holy Grail Layout | header/main/sidebar/footer의 고전 구조 | 집중 작업·mobile | semantic landmarks, main 우선 DOM, sidebars responsive disclosure |
| Full Bleed | 이미지·지도·데이터가 폭 자체를 필요 | 긴 본문·form | 내부 readable container 병행, edge safe area, overflow 검사 |
| Sticky Sidebar | 문서 TOC·필터·요약을 문맥 유지 | 짧은 페이지·좁은 viewport | sticky boundary 명확, 자체 scroll trap 금지, main focus 가리지 않음 |

## Forms & Input — 17

공통 계약: visible label, 목적에 맞는 `type`/`autocomplete`/`inputmode`, hint와 error의
programmatic association, submit 후 값 보존, 오류 요약+inline error, 붙여넣기·password
manager 허용, blur 또는 submit 시점 검증을 기본으로 합니다.

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Text Field | 짧은 자유 텍스트·email·number | 정해진 소수 선택지 | `<label>`+native input, placeholder는 예시일 뿐 label 아님 |
| Textarea | 여러 줄 설명·메모 | 구조화 데이터 | resize 허용, counter는 limit 근처에서, 초깃값에 충분한 높이 |
| Select / Dropdown | 친숙한 단일 선택지 5개 이상 | 2–5개 → radio; 검색 필요 → combobox | native select 우선; custom은 full keyboard/typeahead |
| Checkbox | 독립적인 복수 선택·동의 | 상호 배타적 선택 → radio | fieldset/legend, checked/indeterminate, label 전체 click |
| Radio Button | 2–7개 중 하나 | 다중선택·즉시 on/off setting | fieldset/legend, 기본값의 의미, arrow key group |
| Toggle Switch | 즉시 적용되는 binary setting | submit이 필요한 form 값·파괴 행동 | switch role/native, 현재 state label, 저장 feedback |
| Slider / Range | 대략적 연속값·즉시 preview | 정밀 숫자 입력·범위가 큼 | keyboard step, min/max/current label, number input 대안 |
| Date Picker | 날짜 범위·가능일 제약이 중요 | 단순 생년·키보드 입력이 빠름 | text input 대안, locale/timezone, disabled date 이유, calendar grid keys |
| File Upload | 파일 선택·drag drop | clipboard/photo capture가 주 경로 | native input 유지, type/size/count 사전 안내, progress/cancel/error |
| Search Bar | 데이터·콘텐츠 탐색 | command 실행과 혼합 | `<search>`, submit 지원, clear button name, 결과/로딩 announce |
| Autocomplete | 큰 후보군에서 검색해 단일 선택 | 자유 텍스트 허용이 핵심 | APG combobox, active descendant, query와 selection 구분 |
| Tag Input | 작은 다중 entity 선택·생성 | 긴 문장·순서 중요한 목록 | token remove name, Backspace 예측 가능, duplicates·limits 처리 |
| OTP Input | 짧은 일회용 code | password·복구 수단 없음 | 한 input을 시각 분할하는 방식 우선, paste/autofill 허용 |
| Password Strength Meter | 새 password의 요건 피드백 | 단순 login | 구체적 요건, `aria-live` 절제, strength만으로 submit 차단 금지 |
| Color Picker | 창작 도구의 색 선택 | semantic theme 설정만 필요 | text/hex 입력, keyboard, contrast preview, recent colors |
| Inline Edit | 목록에서 짧은 값을 자주 수정 | 긴 form·고위험 변경 | 명시적 edit affordance, Enter/save·Escape/cancel, 실패 시 값 보존 |
| Multi-step Form | 길고 단계 의존적인 입력 | 짧거나 자유 순서 form | progress, back without loss, resume, 마지막 review, 단계별 오류 |

## Data Display — 13

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Table | 행 간 여러 속성 비교·정렬 | 카드형 탐색·단일 속성 목록 | semantic table, caption, scope, numeric right align, sort state |
| List View | 순차 항목·검색 결과·feed | 다축 비교 | 일관된 lanes, primary text 먼저, row action keyboard 접근 |
| Tree View | 계층 객체 탐색·선택 | 얕은 구조 | APG tree, arrow key, expanded/selected 분리, virtualized focus 보존 |
| Timeline | 시간 순 이벤트·감사 이력 | 비교가 주목적 | absolute time+timezone, group heading, 최신/과거 방향 명확히 |
| Kanban Board | 상태 간 작업 이동·WIP 시각화 | 대량 행 비교·drag 불가 환경 | button 이동 대안, board/column names, optimistic update rollback |
| Stat Card | 한 지표가 실제 결정을 바꿈 | 장식용 숫자·맥락 없는 증감 | 단위·기간·baseline·freshness, 관련 drill-down, color-only 금지 |
| Badge | count·unread 등 작은 부가 상태 | 핵심 문장·긴 label | 숫자/상태 accessible name, `99+`, 장식이면 숨김 |
| Tag / Chip | 분류·filter·선택 token | 일반 button을 pill로 꾸밈 | 역할 구분: static tag/filter checkbox/removable token |
| Avatar | 사람·팀 식별 보조 | identity를 사진만으로 구분 | name 병행, fallback initials, image alt는 중복 피함 |
| Progress Bar | 결정 가능한 진행률 | 불확정 대기 → spinner/skeleton | native progress, 현재/최대, 완료 의미, update announce 절제 |
| Skeleton Screen | 구조가 안정된 data loading | 작업 결과를 모름·짧은 대기 | 실제 layout과 pixel match, motion reduce, chrome은 즉시 표시 |
| Empty State | 유효한 0건·첫 사용·필터 결과 없음 | error/permission/loading | 원인에 맞는 copy, 가능한 다음 행동 하나, filter clear 구분 |
| Chart / Graph | 추세·분포·관계가 표보다 빠름 | 정확값 lookup·장식 | 제목·단위·범례, data table/summary 대안, color+shape/label |

## Feedback — 8

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Toast / Snackbar | 비차단적·짧은 결과, undo 가능 | 반드시 읽거나 선택 필요 | status role, 충분한 시간, focus 강탈 금지, 중요 action은 남는 표면 |
| Modal / Dialog | 배경 작업을 중단해야 하는 집중 task | 단순 정보·긴 복합 flow | native dialog/APG, label, initial focus, trap, Escape, trigger 복귀 |
| Alert / Banner | 지속되는 중요 상태·범위 넓은 공지 | 일회성 성공 | severity+icon+text, 관련 영역 근처, dismiss 후 재접근 정책 |
| Tooltip | 짧은 보조 설명·icon label 보강 | 필수 정보·interactive content | hover+focus, Escape, pointer 이동 가능, trigger와 description 연결 |
| Popover | trigger에 붙은 rich nonmodal content | workflow 차단이 필요 → dialog | Popover API/portal, outside/Escape, focus 전략, anchor 위치 fallback |
| Loading Spinner | 짧고 불확정인 국소 작업 | 전체 page skeleton·긴 작업 | accessible name/status, 버튼 폭 고정, 중복 spinner 금지 |
| Confirmation Dialog | 비가역·큰 비용 행동 | 가역·저위험 → undo | 대상·결과를 동사로, safe default focus, typed confirm은 극고위험만 |
| Notification Panel | 여러 알림의 확인·관리 | 단일 즉시 상태 | unread/read, timestamp, deep link, mark-all-read의 되돌림/확인 |

## Content — 9

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Accordion | 독립 section의 선택적 상세 | 핵심 내용을 숨김·순서형 flow | button heading, `aria-expanded/controls`, deep link 고려 |
| Carousel / Slider | 제한된 홍보·gallery, 순서가 약함 | 핵심 정보·비교·자동 회전 | previous/next, position, swipe+buttons, autoplay pause/stop |
| Lightbox | 이미지 확대·gallery 문맥 | 텍스트 중심 detail | dialog 계약, image name/caption, prev/next, zoom keyboard |
| Pricing Table | 소수 plan 비교 | 복잡한 변수·숨은 비용 | 동일 기준 행, billing period, total/renewal, recommended 이유 |
| Testimonial | 검증 가능한 사회적 증거 | 익명·가짜처럼 보이는 인용 | 출처·역할·맥락, 실제 결과, carousel 강제 금지 |
| CTA Section | 서사 끝의 한 다음 행동 | 매 section마다 반복 | 명확한 동사·결과, 1차/보조 위계, 주변 proof |
| FAQ Section | 실제 반복 질문·구매 불안 해소 | SEO용 일반론 | 질문형 heading, 직접 답, support escalation, 검색 가능성 |
| Feature Section | 기능과 사용자 결과 연결 | icon+2줄 동일 카드 나열 | problem→mechanism→outcome, 실제 UI/data, 내용에 맞는 다양한 구조 |
| Comparison Table | 공통 기준으로 option 비교 | 기준이 서로 달라 오해 유발 | sticky labels, 차이 강조, horizontal scroll, accessible headers |

## Actions — 8

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Button | 현재 문맥에서 action 실행 | 페이지 이동 → link | native button, verb label, disabled보다 reason, loading width 유지 |
| FAB | 모바일 화면의 한 가지 지속 생성 행동 | 여러 동급 행동·desktop | 48dp+, safe area, label 또는 명확한 glyph, keyboard alternative |
| Context Menu | pointer/keyboard 대상의 저빈도 보조 action | 유일한 action 경로 | Shift+F10/menu key, visible alternative, target context label |
| Action Sheet | 모바일의 짧은 선택·공유 action | 긴 form·desktop | bottom safe area, cancel 분리, destructive last+distinct |
| Split Button | 주 action+밀접한 variants | 사용자가 기본 동작을 모름 | 두 focus target, menu semantics, 마지막 선택을 함부로 기본화 금지 |
| Button Group | 관련 action·view switch | 무관한 action을 한 덩어리 | group label, focus/selected semantics, hit area 분리 |
| Swipe Actions | mobile list의 보조 action | 유일한 delete·접근성 대안 없음 | visible menu/button 대안, threshold, destructive confirm/undo |
| Pull to Refresh | touch feed의 수동 새로고침 | desktop·자동 refresh 충분 | native overscroll, progress, button/keyboard refresh 대안 |

## Mobile — 4

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Bottom Sheet | mobile의 contextual choice·detail | 긴 작업·keyboard 중심 | snap points, drag handle+buttons, focus, safe area, background modality |
| Stories | 시간 제한·순차 media | 중요한 정보·접근성 기록 필요 | pause, progress, tap zones label, reduced motion, transcript/caption |
| App Bar | 현재 화면 제목·back·주 action | 이미 system nav가 충분 | safe area, back semantics, 긴 title truncate 대안 |
| Speed Dial | 한 생성 행동의 2–5 variants | 발견성 중요·항목 많음 | expanded state, labels, focus order, outside/Escape, FAB 대안 |

## Social & Communication — 5

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Chat UI | 시간순 대화·실시간 응답 | 긴 문서 협업 | sender/time grouping, new message announce, history loading, draft 보존 |
| Comment Thread | 객체에 대한 공개/협업 토론 | 즉시 private 대화 | nesting depth 제한, reply context, moderation/report, permalink |
| Emoji Reactions | 저비용 감정·동의 신호 | 공식 결정·정확한 vote | label+count, selected state, picker keyboard, 의미를 emoji만으로 금지 |
| Feed Card | 독립 post의 발견·반응 | 비교·작업 목록 | author/time/content/actions 순서, 전체 card click 함정 금지 |
| @Mention | known people/entity reference | 자유 텍스트만 필요 | autocomplete contract, inserted token semantics, permissions visibility |

## Onboarding & Guidance — 3

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Walkthrough | 낯선 고가치 interaction을 실제 화면에서 안내 | 일반 기능 tour·강제 순서 | contextual, skip, focus target, 화면 변화에 anchor 복구 |
| Welcome Screen | 가치·권한·초기 선택을 짧게 설명 | 광고성 slide 다수 | 핵심 능력/한계, skip, permission은 필요한 순간에 |
| Progress Checklist | 여러 setup task의 self-paced activation | 단일 선형 flow | 실제 완료 상태, 가장 가치 높은 next action, 영구 dismiss |

## Media — 3

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Video Player | 시간 기반 영상 | decorative autoplay | native controls 기반, captions, transcript, keyboard, no autoplay sound |
| Audio Player | podcast·voice·music | 단순 notification sound | play/pause, seek, time, speed, transcript, media session |
| Image Gallery | 여러 이미지 비교·탐색 | 한 장 hero | semantic list, alt/caption, thumbnail selection, lightbox optional |

## Commerce — 3

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Product Card | 상품 목록의 핵심 비교 | 복잡한 사양 비교 → table | image/name/price/variant, sale 기준, link와 quick action 분리 |
| Shopping Cart | 선택 항목·수량·비용 검토 | 즉시 단일 구매 | 수량/제거 undo, 비용 breakdown, stock error, persistent state |
| Rating / Review | 경험 기반 품질 신호 | 표본·검증 맥락 없음 | count+distribution, verified/context filters, star만으로 의미 금지 |

## Advanced Patterns — 6

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Dark Mode Toggle | 사용 환경·선호에 실제 가치 | 장식용 theme gimmick | system/light/dark 3상태 고려, 즉시 적용·persist, 모든 state 대비 재검증 |
| Drag & Drop | 공간 이동·순서 변경이 direct manipulation에 유리 | 정밀·고위험·대안 없음 | keyboard/buttons alternative, drop target, live announcement, undo |
| Virtual Scroll | 수천 행의 render 성능 병목 | 작은 목록·브라우저 find/AT 중요 | stable keys/heights, focus와 aria row metadata, overscan, test AT |
| Responsive Breakpoints | page 구조가 viewport에 따라 바뀜 | component 자체 크기 문제 → container query | content-driven breakpoints, zoom/text resize, DOM order 유지 |
| Micro-interactions | 인과·상태·연속성을 짧게 설명 | 장식·고빈도 과잉 | 1 목적, interruptible, reduced motion, compositor 성능 |
| Keyboard Shortcuts | 숙련자의 반복 작업 가속 | 기본 접근 경로 대체 | discoverable list, conflict 회피, editable context 제외, remap 고려 |

## Authentication — 2

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| Login Form | 기존 계정 인증 | 가입과 한 화면에 혼합 | password manager/paste, show password, error privacy, recovery link |
| Sign Up Form | 계정 생성이 가치 전에 필요 | guest 사용 가능·필드 과다 | 필요한 필드만, terms 명확, email verify 상태, password rules 사전 표시 |

## Error & System — 4

| 패턴 | 사용할 때 | 피하거나 바꿀 때 | 구현 핵심 |
| --- | --- | --- | --- |
| 404 Page | route/resource 없음 | 권한 없음·삭제됨과 혼동 | 원인 가능한 범위, home/search/back, status code 유지 |
| Error State | 국소/화면 작업 실패 | empty/loading과 혼동 | 무엇이 실패·영향·복구 방법, retry idempotency, data 보존 |
| Maintenance Page | 계획된 전체 서비스 중단 | 일부 기능만 장애 | 정확한 범위·시간·status channel, auto retry 절제, HTTP 503/Retry-After |
| Cookie Banner | 동의가 법적·기술적으로 필요 | dark pattern·동의 전 tracking | accept/reject 동등, 목적별 선택, 저장·재설정, 지역 법은 별도 확인 |

## 패턴 선택 충돌 해결

- **dialog vs popover vs drawer**: 작업을 반드시 중단하면 dialog, trigger 문맥의 짧은
  비차단 내용은 popover, 화면 가장자리의 보조 작업면은 drawer.
- **tabs vs segmented control vs stepper**: 독립 panel은 tabs, 하나의 값/view mode는
  segmented control, 순서·완료 상태가 있으면 stepper.
- **toast vs alert/banner vs inline status**: 잠깐 알아도 되는 결과는 toast, 상태가
  지속되면 banner, 특정 field/object에 속하면 그 근처 inline.
- **pagination vs infinite scroll**: 다시 찾기·비교·위치가 중요하면 pagination,
  연속 발견이 중요하면 infinite scroll. 중간형은 Load more.
- **table vs list vs cards**: 여러 열 비교는 table, 한 축 스캔은 list, 독립 객체의
  이미지·행동 묶음은 cards.
- **skeleton vs spinner vs progress**: 구조를 알면 skeleton, 짧고 불확정이면 spinner,
  완료량을 알면 progress.

## 출처 경계

108개 분류와 이름은 [UI Design Dictionary](https://ui-design-dictionary.pages.dev/)에서
전수 확인했습니다. 구현 계약은 [WAI-ARIA APG Patterns](https://www.w3.org/WAI/ARIA/apg/patterns/),
[WCAG 2.2](https://www.w3.org/TR/WCAG22/), 플랫폼 HIG 및 본 백과사전의
[implementation.md](implementation.md)를 우선합니다. 시각 사전의 예시는 접근성 준수의
증거가 아닙니다.
