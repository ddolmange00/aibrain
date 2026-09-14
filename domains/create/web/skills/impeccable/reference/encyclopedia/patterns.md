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

## 위젯 구성 문법 — 한 위젯 안에서 지키는 규칙

2026-09-15 조사. 패턴 이름을 고른 다음에도 "한 상자 안에 무엇을 몇 개 담는가"가 남습니다.
근거 범위: uxsnaps 실제 제품 화면 189건의 구조 설명 943개 전수 읽기, 층화 추출한
스크린샷 82장 내려받기, 그중 **14장 정밀 판독·픽셀 계측**, `catalog/contracts.json` 28개
계약과 `ui-ux-pro-max`의 규칙형 데이터셋 389행 대조. 아래에서 "정밀 판독 14건"은 계측한
14장을, "설명 전수"는 943개 lesson 텍스트를 가리킵니다. 근거 id 표기는 `uxsnaps:<uuid 앞 8자리> (제품)` 형식이며
원본은 `catalog/items/uxsnaps.jsonl`에서 해당 문자열로 찾습니다.

### 1. 슬롯 모델 — 위젯은 최대 4슬롯

정밀 판독 14건이 모두 같은 골격을 씁니다. 슬롯을 늘리는 것이 아니라 슬롯 안의 값을 바꿉니다.

| 슬롯 | 역할 | 개수 상한 | 위치 |
| --- | --- | --- | --- |
| 식별 | 이 위젯이 답하는 질문 | 제목 1 + 아이콘 0~1 | 좌상단 |
| 값 | 결정을 바꾸는 수치·상태 | 1 (타일) / N행 (목록) | 제목 아래 또는 우측 |
| 근거 | 단위·기간·분모·출처·신선도 | 1줄, 사실 2~4개를 `·`로 연결 | 값 바로 아래 |
| 조작 | 다음 행동 또는 드릴다운 | 1 (헤더 우측) + 행당 1 | 헤더 우측 / 행 우측 끝 |

- **헤더 우측 조작은 1개**가 상한입니다. `View all ›`(uxsnaps:c97d3562 Remote), `Manage ⌄`
  (uxsnaps:9ed71253 Deel), `Watchlist ⌄`(uxsnaps:99e2cf94 Coinbase), `See all`(uxsnaps:83a1059d Wise)
  가 각각 1개씩입니다. 정밀 판독 14건에서 헤더 우측에 조작을 2개 둔 사례는 0건입니다.
- **근거 슬롯을 비우지 않습니다.** Deel `$54.2` 아래 `USD · 1 invoice`,
  Midday `$417 across 2 accounts`·`$330 15h 35m across 2 projects`(uxsnaps:7ef7fc09),
  Slopes `Last updated: 49 minutes ago`(uxsnaps:38090354)처럼 모든 숫자가 분모를 달고 나옵니다.
- **사실 여러 개를 칩으로 쪼개지 않고 한 줄에 `·`로 잇습니다.** Strava
  `Yesterday at 8:29 PM · Garmin Forerunner 970`(uxsnaps:1118ed08), Coinbase 가격 행,
  Upwork 구인 행(uxsnaps:56b084e6)이 같은 방식입니다.

### 2. 위젯 유형별 구성 상한

| 위젯 | 안에 담는 것 | 상한 | 배치·정렬 | 근거 |
| --- | --- | --- | --- | --- |
| 통계 타일 | 라벨 / 값 / 근거 / 상태아이콘 | 4요소, 값 1개 | 라벨 위·값 아래(데스크톱 타일), 값 위·라벨 아래(모바일 3열 stat row) | uxsnaps:9ed71253, 7ef7fc09, 740df818 |
| 그룹 카드 | 헤더 + 동종 행 | 행 3~7, 그 이상은 `View all` | 행 좌측 정렬, 값·조작 우측 | uxsnaps:9ed71253(6행), c97d3562(3행), 83a1059d(3행) |
| 목록 행 | 식별자 / 보조 1줄 / 상태 / 수치 / 조작 | 레인 5개 이하(모바일 3개) | 좌→우 고정 레인, 수치 우측 | uxsnaps:efb4bf10, c97d3562 |
| 표 | 비교 가능한 속성 열 | 열 7 이하, 초과는 column chooser | 숫자·통화·날짜 우측, 텍스트 좌측 | uxsnaps:db5e806c(7레인), 99e2cf94(8레인, 데스크톱 한계) |
| 상태 배지 | 상태어 1개 | 1줄, 줄바꿈 금지 | 관련 값 바로 옆 | ui-ux-pro-max:ux-guidelines-csv-116 |
| 빈 상태 | 원인 제목 / 경계 설명 / 1차 복구 / 2차 탈출 | 4요소, 일러스트는 보조 | 실패한 영역 안에서만 | CT-STATUS-EMPTY-ERROR |
| 툴바 | 고빈도 행동 | 5 이하, 초과는 overflow | 아이콘+라벨 동일 폭 | uxsnaps:c97d3562(4타일), 83a1059d(3버튼) |

측정값(이미지 계측, ink-run 기준 ±1px):

- 통계 타일의 **값 글자 높이 : 라벨 글자 높이 = 1.7~2.2 : 1** — Deel 15:7, Midday 10:5,
  Strava 12:7. 근거 텍스트는 라벨 이하(Deel 5:7).
- 통계 타일 내부 세로 간격은 **라벨→값과 값→근거가 같습니다**(Deel 둘 다 15px).
  간격을 다르게 주어 위계를 만들지 않고, 글자 크기 대비로만 만듭니다.
- 목록 행의 **내용 높이 : 행 높이 = 0.53**(Deel 24 : 45.5). 상하 패딩 합이 행 높이의 약 47%.
- **설정 행은 반대입니다**: 라벨이 크고 현재 값이 작습니다(Upwork 우측 레일 10:5).
  지표 타일의 비율을 설정 행에 그대로 쓰면 값이 라벨을 이겨 스캔 순서가 뒤집힙니다.

### 3. 정보 3단계 상한

한 위젯 안의 세로 위계는 **제목 → 값 → 근거** 3단계까지입니다. 4단계부터는 다음이 관측됩니다.

- 4단계째는 3단계와 글자 크기가 겹쳐(대비 1.2배 이하) 위계가 아니라 잡음이 됩니다.
  1.7~2.2배 대비를 3회 적용하면 최하단 텍스트가 라벨의 0.2배로 내려가 4.5:1 대비를
  유지할 수 없습니다(ui-ux-pro-max:ux-guidelines-csv-36).
- 4단계를 담은 위젯은 좁은 폭에서 가장 먼저 줄바꿈이 일어나 배지·칩이 2줄로 밀립니다
  (ui-ux-pro-max:ux-guidelines-csv-116, -115).
- 정밀 판독 14건에서 4단계 이상이 필요한 위젯은 **전부 층의 종류를 바꾸어** 해결하고
  있었습니다. Deel `Payments tracker`는 타일(값) → 소제목(평문) → 경고 블록(틴트) →
  행(조작) 순으로 층을 바꿉니다. 같은 상자 안에서 같은 종류의 텍스트를 4단 쌓지 않습니다.

4단계가 필요하면 위젯을 나누는 것이 아니라 **층의 종류를 바꿉니다**: 값=타일, 설명=평문,
경고=틴트 블록, 행동=행. 상자를 하나 더 만드는 것은 마지막 수단입니다.

### 4. 나눌 때와 합칠 때

**합친다(그룹 카드 1장 + 행 나열)** — 아래 4개 중 3개 이상이면 행으로 나열합니다.

1. 항목들이 같은 속성 집합을 가진다(같은 열이 반복된다).
2. 사용자의 과업이 항목 간 **비교·스캔**이다.
3. 항목당 조작이 1개 이하다.
4. 항목 수가 가변이며 늘어날 수 있다.

**나눈다(항목마다 독립 표면)** — 아래 중 2개 이상일 때만.

1. 항목마다 **다른 종류의** 내용을 담는다(한쪽은 차트, 한쪽은 목록).
2. 항목이 독립적으로 선택·이동·삭제·해제되는 객체다.
3. 항목마다 **2개 이상의** 조작을 갖는다.
4. 항목이 자체 상태·권한·수명주기를 갖는다(dismiss 가능한 카드 등).

**대표 반례 — 행마다 카드는 과합니다.**
`CT-DATA-DASHBOARD`는 반응형 항목에 *"Do not turn every row into a card"*를 명시하고,
`do_not_copy`에 *"Three hero metric cards, generic sparklines, or a bento grid without an
operational question"*을 둡니다. 실제 화면에서도 같습니다.

| 화면 | 항목 수 | 실제 구현 | 카드였다면 |
| --- | --- | --- | --- |
| Fey 섹터 성과(uxsnaps:645b421b) | 11 | 1패널 11행, 행당 상태점+이름+%(우측)+인라인 막대 | 카드 11장, 세로 길이 약 3배 |
| Deel `For you today`(uxsnaps:9ed71253) | 6 | 1카드 6행, 행당 아이콘+카운트+라벨+`Review` 1개 | 카드 6장, 헤더 6회 반복 |
| Remote `Invoices and payments`(uxsnaps:c97d3562) | 3 | 1카드 3행, 상태칩+금액 우측 | 카드 3장, 금액 우측 기준선 붕괴 |
| Upwork 검색 결과(uxsnaps:56b084e6) | N | 카드 없음. 1px 구분선으로만 분리, **강조 1건만** 연한 면 | 전 항목 카드 = 강조 소멸 |
| Wise 통화 목록(uxsnaps:83a1059d) | 3 | 계좌 카드 1장 안에 통화 3행 | 통화마다 카드 |

반대로 나눈 것이 옳았던 사례: Remote `Quick actions` 4타일은 각각 **독립 실행 타깃**이고
내용물이 아이콘+라벨 2요소뿐입니다. Origin 우측 레일(uxsnaps:95cead15)의 위젯 5개는
각각 dismiss 가능하고 서로 다른 데이터 원천을 씁니다. 판정 기준 1·2·4에 해당합니다.

### 5. 데이터 표현 선택

`catalog/items/ui-ux-pro-max.jsonl`의 `charts.csv` 25행이 임계값을 정의합니다.

| 데이터 | 표현 | 조건 | 바꿔야 할 때 |
| --- | --- | --- | --- |
| 단일 현재값 | 숫자 + 근거 1줄 | 데이터 포인트 4개 미만 | 4점 이상이고 추세가 결정을 바꾸면 라인 |
| 범주 비교 | 막대 | 범주 15개 이하(세로 20 미만, 가로 20~50) | 50 초과 → 페이지네이션된 표 |
| 행 안의 추세 | 스파크라인 | 행에 이미 현재값이 있고 **모양만** 필요할 때 | 정확값을 읽어야 하면 축 있는 차트로 |
| 목표 대비 1개 | 게이지 | 목표·임계선이 실재하고 KPI가 1개 | KPI 3개 이상 → bullet chart 그리드 |
| 목표 대비 3~10개 | bullet chart | 공간이 좁고 KPI가 여러 개 | — |
| 부분-전체 | 파이/도넛 | 범주 5개 이하, 조각 차이 5% 이상 | 6개 초과 → 100% 누적 막대 |

- **스파크라인은 위젯이 아니라 행의 한 레인입니다.** Coinbase 가격 행(uxsnaps:99e2cf94)은
  `로고 | 이름+티커 | 가격 | 스파크라인 | 등락% | Buy | ★ | 핸들` 8레인 중 하나로 씁니다.
  Firecrawl(uxsnaps:e6312598)은 총계(굵은 숫자) → 곡선 → hover 상세의 3단 깊이로만 씁니다.
  `CT-DATA-DASHBOARD`의 `do_not_copy`에 있는 "generic sparklines"는 근거 없이 모든 타일에
  곡선을 하나씩 붙이는 경우를 말합니다.
- **게이지는 화면당 1개**입니다. Oura(uxsnaps:ceba1a2a)의 0~100 아크 1개, WHOOP
  (uxsnaps:54aa8552)의 3중 링 1개가 각각 화면의 유일한 게이지입니다. WHOOP은 3개 지표를
  **링 3개가 아니라 동심 링 1개**로 합치고 값·라벨 쌍 4개를 링 좌우에 배치합니다.

**0이 많은 계열** — 0을 칩으로 만들지 않습니다.

- Todoist `Completed`(uxsnaps:e954125f): 주간 7일 중 5일이 0입니다. 한 행 안에 7열을 두고
  **0은 muted 숫자 + 베이스라인의 작은 점**(높이 0 막대의 자리표시)으로, 값이 있는 날만
  막대를 그립니다. 열 구분은 1px 헤어라인, 아래에 요일 1글자. 위젯 전체가 1행입니다.
  칩 7개가 2줄을 차지하는 구성의 정반대입니다.
- Quicken(uxsnaps:db5e806c): 빈 그룹을 숨기지 않고 **접힌 한 줄 `Subscriptions $0.00`**로
  남깁니다. 범주가 존재하며 비어 있다는 사실 자체가 정보입니다.
- Midday(uxsnaps:7ef7fc09): 데이터가 없는 `Runway`는 `0`이 아니라 **`—` + `No data yet`**입니다.
  Tonal(uxsnaps:8f4607a8)의 빈 숫자 입력도 `–`입니다. **0(측정된 값)과 결측(미측정)을
  다른 글리프로 구분**합니다.
- 검색 결과 0건은 `0 results`가 아니라 원인 + 다음 행동입니다
  (ui-ux-pro-max:ux-guidelines-csv-90).

정리: 0 값 → 숫자를 유지하되 muted + 자리표시 점 / 0 그룹 → 접힌 1줄 + 소계 /
결측 → `—` + 사유 / 0건 결과 → 복구 행동.

### 6. 정렬과 그리드

- **간격 토큰은 4px 배수**, 단 모든 곳을 8px로 통일하지 않습니다. 내부 결속 < 그룹 간격 <
  섹션 전환의 3단 리듬을 유지합니다([foundations.md](foundations.md) §3).
- **라벨-값 정렬은 두 가지뿐입니다.**
  - *행형(표·목록·설정)*: 라벨 좌측, 값 우측. 값 레인의 우측 경계를 위젯 전체에서 공유합니다.
    Remote·Quicken·Coinbase·Upwork 전부 이 방식입니다.
  - *열형(통계 타일·stat row)*: 라벨과 값을 같은 좌측 기준선에 세로로 쌓거나(데스크톱),
    가운데 정렬 3~4열로 둡니다(모바일, uxsnaps:740df818 Tide / 1118ed08 Strava).
  - 한 위젯 안에서 두 방식을 섞지 않습니다.
- **우측 정렬은 자릿수 비교가 목적일 때만** 씁니다: 통화, 수량, 백분율, 기간, 날짜.
  상태어·이름·설명은 좌측 유지. 우측 정렬 수치에는 tabular numerals를 씁니다.
- **소수점 이하를 한 단계 작게** 두는 처리가 반복 관측됩니다: Monzo `£221.08`(uxsnaps:efb4bf10),
  Deel `$54.2`, Fuse 잔액(uxsnaps:8339afb7). 정수부 비교를 방해하지 않으면서 정밀도를 남깁니다.
- 반응형은 **열을 재구성**하되 카드를 줄이지 않습니다(`CT-CONTENT-COLLECTION`:
  "Recompose columns instead of shrinking cards"). 표를 모바일에서 무조건 카드로 바꾸지
  않습니다([foundations.md](foundations.md) §9).
- 칩·배지 묶음은 **한 줄에 못 들어가면 줄바꿈하거나 조작 가능한 `+n` 디스클로저**를 씁니다.
  한 줄에 욱여넣어 잘라내지 않습니다(ui-ux-pro-max:ux-guidelines-csv-115).

### 7. 상태 표현 — 색 없이도 구분되게

색은 **보강**이고 1차 신호는 형태·글자·위치입니다(ui-ux-pro-max:ux-guidelines-csv-37,
charts.csv 전 25행의 `Accessibility Notes`).

| 신호 | 사용처 | 근거 |
| --- | --- | --- |
| 채움 vs 외곽선 | 완료/미완료 단계, 선택/비선택 | Instacart 주문 단계 4개: 완료=채운 원+체크, 이후=외곽선 아이콘(uxsnaps:b2ea0340) |
| 상태어 텍스트 | 모든 상태 배지 | `Awaiting client's approval` / `Declined`(uxsnaps:c97d3562) |
| 기호·방향 | 증감, 초과/미달 | 부호 + 방향 아이콘, 적/녹만으로 표시 금지(charts-csv-13) |
| 선 스타일 | 실측 vs 예측, 계열 구분 | 실선/파선/점선 + 직접 라벨(charts-csv-1, -9) |
| 위치 | 현재 항목, 오늘 | Strava 주간 행에서 오늘만 점 추가(uxsnaps:1118ed08) |
| 글리프 교체 | 0 vs 결측 | `0` vs `—`(§5) |

**배지에 테두리를 쓰는 조건** — 아래 중 하나일 때만. 그 외에는 틴트 배경 + 상태어로 충분합니다.

1. 배지가 **선택 상태**를 나타내고 주변에 같은 모양의 비선택 형제가 있을 때
   — Vimeo 추천 플랜은 2px 외곽선 + 상단 탭(uxsnaps:b5fb166f), Quicken 선택 범주는
   2px 외곽선 + 삼각 포인터(uxsnaps:db5e806c). 배경을 채워 강조하지 않습니다.
2. 배지가 **경고·주의**이고 같은 위젯 안에 중립 형제가 있을 때
   — Deel `Payments due` 타일만 진한 테두리, 형제 `Awaiting funds`는 테두리 없음.
3. 배지 배경이 주변 표면과 비텍스트 대비 3:1을 만들지 못할 때.

경고 **블록**(여러 줄 설명)은 반대로 테두리 없이 틴트 배경을 씁니다. 테두리=경계 1개,
틴트=면 전체라는 역할 분리가 정밀 판독 14건에서 일관됩니다.

배지·칩 마크업은 의미로 고릅니다: 상태 표시는 정적 요소, 값·필터는 chip, 조작 가능하면
네이티브 button + 선택 상태 노출(ui-ux-pro-max:ux-guidelines-csv-114, -117).

### 8. 검증

- 위젯마다 답을 적습니다: 이 위젯이 답하는 질문 1개 / 값의 분모 / 다음 행동 1개.
  셋 중 하나라도 비면 위젯이 아니라 장식입니다.
- 실제 콘텐츠로 확인합니다: 0, 결측, 음수, 1,000배 큰 수, 가장 긴 실제 이름,
  항목 0·1·1000건, 200~400% 확대, 320px 폭.
- 장식(테두리·배경·아이콘·색)을 일시적으로 끄고 그룹이 읽히는지 확인한 뒤 필요한 경계만
  되돌립니다([product.md](../product.md#layout)).
- 카드 개수가 줄었다는 사실만으로 개선이라고 판정하지 않습니다. 같은 실제 데이터로
  대안 1개와 비교해 **결정에 걸린 시간·스크롤 양**을 근거로 적습니다.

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
