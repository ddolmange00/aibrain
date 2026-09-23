# animate.motion-grammar — 모션 문법 (실측 기반)

> [animate.md](animate.md)의 수치 부속서. "부드럽게·자연스럽게" 같은 형용사 대신 **무엇을 · 몇 ms · 어떤 커브로 · 왜**만 적는다.
> 재질(글라스) 구현 계약은 [materials.md](materials.md), 절제 판정은 [quieter.md](quieter.md)에 있다. 여기서는 **모션**만 다룬다.

## 0. 근거와 측정 방법

| 항목 | 수 |
|---|---|
| 집계한 카탈로그 행 | 2,689 (`60fps` 2,022 · `designspells` 326 · `uxsnaps` 189 · `inspora` 106 · `jakub-skills` 46) |
| 실제 내려받아 계측한 영상 | 138 (designspells 124 · inspora 10 · 60fps 4) |
| 계측한 모션 에피소드 | 756 |
| 눈으로 프레임 분석한 클립 | 65 |

계측 방법: 각 영상을 100fps(10ms 해상도) 그레이스케일로 디코딩 → 프레임 간 평균 절대차 `d(t)` → 기준선 `median(d)` + `4×MAD`를 넘는 구간을 **모션 에피소드**로 분리(60ms 미만은 노이즈로 버림). 에피소드마다 지속 시간과 **에너지 중심(centroid)** — 모션 에너지가 구간의 어느 지점에 몰려 있는지 — 을 계산했다.

측정의 한계(그대로 적는다): `d(t)`는 화면 **전체**의 변화량이라 여러 요소가 동시에 움직이면 합성된다. 따라서 centroid 절대값을 단일 요소의 속도 곡선으로 읽으면 안 된다. **태그 간 차이와 분포의 한쪽 쏠림**만 근거로 쓴다.

---

## 1. 언제 움직이는가 / 언제 안 움직이는가

**실측된 제1원칙은 "정지"다.** 138개 실제 제품 녹화에서 화면이 실제로 움직이는 시간은 **중앙값 15%** (p25 3% · p75 29%). 123/138 클립이 재생 시간의 절반 미만만 움직인다. 연속한 두 모션 사이의 **정적 구간은 중앙값 560ms**. 초당 모션 에피소드는 **0.48개**.

→ 잘 만든 화면은 대부분의 시간 동안 **멈춰 있다**. 모션을 넣는 센스의 8할은 넣지 않기로 한 결정이다.

### 판정 규칙 (위에서부터 적용, 먼저 걸리는 것이 답)

| # | 조건 | 판정 | 근거 |
|---|---|---|---|
| 1 | 키보드/단축키로 촉발됨 | **움직이지 않는다** | 하루 100회 이상. 모션이 지연으로 인지된다 |
| 2 | 사용자가 하루 수십 회 본다 (호버·리스트 탐색·탭 전환) | 움직인다면 **≤150ms, transform/opacity만** | 빈도가 높을수록 짧고 옅게 |
| 3 | **위치·소속이 바뀐다** (파일이 어디로 갔나, 이 카드가 어느 화면이 됐나) | **반드시 움직인다.** 공간 설명이 목적 | `designspells:file-gets-tossed-into-the-library-when-downloading-a-file-in-arc` 240ms · `…link-gets-tossed-into-the-tab-switcher…chrome` 220ms |
| 4 | 요소가 **생기거나 사라진다** (모달·시트·토스트·메뉴) | 움직인다. 없으면 깨진 것처럼 보인다 | `…channel-header-expands-into-a-menu-when-tapped-in-slack` 250ms |
| 5 | **입력에 대한 즉답 피드백** (누름·토글·에러) | 움직인다. 100–160ms | `…floating-action-button-animations-in-slack` 170ms |
| 6 | **손가락/커서가 직접 끌고 있다** | 이징 없이 **1:1**로 따라간다. 릴리스 후에만 물리 | `…interactive-zipper-in-flashbacks-onboarding` · `…paper-like-interaction-when-flipping-pages-in-books` 850ms |
| 7 | 값을 기다리는 중 (로딩·처리) | 움직인다(루프). 단, **대기 자체를 연장하지 않는다** | Discord 할로윈 로더 560ms 루프 |
| 8 | 위 어디에도 안 걸리고 "예뻐서" | **움직이지 않는다** | — |
| 9 | 8에 걸렸지만 **평생 1~2회 보는 순간** (온보딩 완료·첫 보상·기념일) | 예산을 몰아준다. 500–1500ms 허용 | `…transition-animation-when-completing-an-activity-on-strava` 1,520ms · `…tap-to-crack-open-unlocked-gems-on-opal` 730ms |

### 움직이는 것은 하나뿐이다

바뀐 것만 움직이고 나머지는 붙박이로 둔다 — 실측 클립 전반의 일관된 패턴이다.

- `designspells:animated-isometric-illustrations-in-airbnbs-filters` 380ms — 탭을 바꾸면 **일러스트만** 다시 그려지고, 바로 아래 가격 히스토그램은 1px도 움직이지 않는다.
- `designspells:like-and-view-count-animation-in-youtube` 890ms — 바뀐 **자릿수만** 굴러가고, 같은 자리의 숫자와 옆 날짜 컬럼은 정지. `font-variant-numeric: tabular-nums` 필수.
- `designspells:hourly-weather-changes-visualized-via-a-time-slider-in-not-boring-weather` — 스크럽하면 **배경 장면**이 반응하고, 읽어야 할 큰 숫자는 애니메이션 없이 값만 교체된다.
- `designspells:the-tab-counter-turns-into-a-smiley-after-exceeding-99-tabs-in-chrome` 180ms — 뷰가 통째로 바뀌어도 하단 `+` 버튼은 제자리에 고정되고 양옆 레이블만 교체된다. **고정 앵커**가 방향 감각을 유지시킨다.

---

## 2. 지속 시간 표

실측 분포(756 에피소드): **p10 70ms · p25 120ms · p50 240ms · p75 400ms · p90 830ms · p95 1,402ms**.
1,000ms 이하 에피소드의 72%가 **350ms 이하**에 들어온다.

태그별 실측(중앙값, n≥19):

| 태그 | n | p25 | **중앙값** | p75 |
|---|---|---|---|---|
| Transition (화면 전환) | 60 | 220 | **280** | 415 |
| Button | 68 | 110 | **200** | 680 |
| Animation (일반) | 329 | 120 | **220** | 320 |
| Skeuomorphic | 168 | 110 | **230** | 402 |
| Dynamic Island | 60 | 155 | **275** | 467 |
| Apple | 72 | 100 | **230** | 392 |
| Desktop | 244 | 110 | **210** | 360 |
| Mobile | 464 | 140 | **260** | 402 |
| 3D | 71 | 125 | **320** | 890 |
| 404 / 장식 미니게임 | 32 | 77 | **135** | 242 |
| Confetti | 23 | 225 | **450** | 2,065 |
| Reward / Gamification | 19 | 145 | **850** | 1,480 |

### 요소별 권장값 (실측 + 관찰 프레임에서 확정)

| 요소 | enter | exit | 근거 |
|---|---|---|---|
| 버튼 누름 `:active` | **100–160ms** | 즉시 복귀 | Slack FAB 170ms |
| 아이콘 모프 1스텝 | **60–90ms** | — | `designspells:unlock-animation-in-monzo` 150ms에 2~3스텝 · `…icon-morphing-animations-in-telegram` 140ms |
| 툴팁·작은 팝오버 | **125–200ms** | **100–150ms** | 실측 p25 120ms 대역 |
| 드롭다운·메뉴·셀렉트 | **180–250ms** | **140–180ms** | Slack 채널 메뉴 250ms · Chrome 컨텍스트 메뉴 220ms |
| 리액션/툴바 바 (항목 스태거 포함) | **250–320ms** 전체 | **150ms** | `designspells:reactions-menu-animation-in-apple-messages` 190ms 컨테이너 + 이모지 6개 |
| 모달·바텀시트 | **250–400ms** | **200–280ms** | `60fps:family-sequence-of-sheets-morph-interaction` 컨테이너 200ms + 내용 크로스페이드 ~480ms |
| 화면 push/pop 전환 | **280–400ms** | **240–320ms** | Transition 태그 중앙값 280ms · Apple Mail 폴더 이동 370ms |
| 공유 요소 모프(썸네일→전체) | **300–500ms** | **250–400ms** | `designspells:morphing-transitions-in-untitled` 270ms 코어 + 블러 마스킹 |
| 리스트 항목 1개 등장 | **180–260ms** (간격은 §5) | **120–180ms** | — |
| 스켈레톤 → 실제 콘텐츠 | 스켈레톤 **투명도만** 페이드 150–250ms | — | 코퍼스 skeleton/shimmer 언급 3.2%뿐 — 드물게 쓴다 |
| 지도/카메라 재구성 | **700–1,100ms** | — | `designspells:smooth-transitions-when-viewing-alternative-routes-in-waze` 1,050ms. UI 상태가 아니라 **공간 재정위**라서 예외 |
| 숫자 티커 | **600–900ms** | — | `60fps:x-money-intro-sequence-animation` 720ms · YouTube 890ms |
| 축하(컨페티·보상) | **450–1,500ms** | 페이드아웃 300ms | Confetti 중앙값 450ms · Reward 850ms |

**exit은 enter의 60–75%.** Slack FAB 수축 관찰: 항목들이 트리거로 이동하는 **도중에 이미 투명해져서** 착지 장면이 보이지 않는다 — exit을 짧게 느끼게 하는 실제 기법이다.

**500ms 초과가 정당한 4가지뿐**: (a) 손가락이 끌고 있는 중, (b) 지도·카메라 재정위, (c) 평생 1~2회 보는 축하·온보딩, (d) 마케팅 설명 애니메이션. 그 밖의 UI에서 500ms는 결함이다.

### 교차 확인 — transitions.dev 모션 토큰 척도 (2026-09-23 수집)

[transitions.dev](https://transitions.dev)(Jakub Antalik)의 전환 32종이 함께 쓰는 척도다(저장소 `Jakubantalik/transitions.dev` · `skills/transitions-dev/_root.css`). 위 실측 표와 독립된 출처인데 거의 같은 자리에 떨어지므로 **기본값으로 그대로 써도 된다.** 토큰은 숫자가 아니라 **용도로** 고른다 — 300ms 짜리 모달 닫힘도 "모달 닫힘"이면 `quick`(150ms).

| 토큰 | 값 | 용도 |
|---|---|---|
| stagger | 40ms | 항목 간 시차 |
| micro | 80ms | 툴팁 등장 지연 · 흔들기 한 구간 |
| quick | 150ms | 모달·드롭다운 **닫힘** · 텍스트 교체 · 툴팁 등장 |
| fast | 250ms | 모달·드롭다운 **열림** · 아이콘 교체 · 탭 이동 · 페이지 슬라이드 |
| medium | 350ms | 패널·토스트 닫힘 |
| slow | 400ms | 패널 열림 · 스켈레톤 → 내용 · 입력 지우기 |
| very-slow | 500ms | 강조 순간 · 배지 등장 · 텍스트 리빌 · 성공 체크 |

- 곡선: `smooth-out cubic-bezier(0.22,1,0.36,1)` = 열림·닫힘·페이지·크기·위치(거의 전부) · `ease-in-out` = 교체·리빌 · `ease-out` = 툴팁 · `linear` = 쉬머·펄스·스피너 · `cubic-bezier(0.34,1.36,0.64,1)` = 배지 팝 · `cubic-bezier(0.34,3.85,0.64,1)` = 호버 해제 복귀에만.
- 거리: 텍스트 교체 4px · 흔들기 6/8px · 배지·페이지 슬라이드 8px · 텍스트 리빌 12px · 체크 배지 30px.
- 배율: 모달 0.96 · 드롭다운 열림 0.97 / 닫힘 0.99 · 툴팁 0.98 — **면이 작을수록 덜 줄인다.**
- 흐림: 교체·스켈레톤·숫자 2px · 페이지·텍스트 리빌 3px · 성공 체크 8px — 교체 순간을 흐림으로 이어 붙인다(§4 `filter: blur()` 20px 이하 안).

위 실측 표와의 대조: 툴팁 열림 125–200 ↔ 150, 닫힘 100–150 ↔ **50**(나타날 때만 80ms 지연, 사라질 땐 즉시) · 드롭다운 180–250/140–180 ↔ 250/150 · 모달 250–400/200–280 ↔ 250/150 · 스켈레톤은 **한 번만** 펄스(1,000ms, 최저 투명도 0.5)한 뒤 400ms 흐림 걷힘으로 내용 공개. 두 출처 모두 **닫힘이 열림보다 짧다.**

전환별 대표값(같은 저장소):

- 숫자 교체(number pop-in): 자리당 500ms · 8px · **자리 간 70ms** · 흐림 2px · `cubic-bezier(0.34,1.45,0.64,1)`(살짝 넘침). 값을 읽는 자리에서는 넘침을 없앤다(§3).
- 굴러가는 자릿수(spinning counter): 1,400ms · 칸 30px · 도는 동안 흐림 3px · 자리 간 90ms · `cubic-bezier(0.16,1,0.3,1)`.
- 툴팁: 지연 80ms · 등장 150ms · 사라짐 50ms · 0.98 · **트리거 사이를 옮길 때는 닫았다 열지 않고 160ms 로 미끄러진다.**
- 토스트: 열림 350 · 닫힘 250 · 16px · 0.97 · 흐림 2px. 쌓인 배너: 깊이마다 6% 축소 · 40% 흐려짐 · 흐림 1→2px · 12px 엿보기.
- 에러 흔들기: 6px + 넘침 4px, 구간 80/60ms, 3초 유지 뒤 280ms 복귀.
- 텍스트 스트리밍: 단어 간 60ms · 350ms · 흐림 1px — 단어가 흐림 속에서 선명해진다.

---

## 3. 이징 커브

### 실측: 뒤로 쏠린 모션은 9%뿐

756 에피소드의 에너지 중심 분포 — **앞쏠림(<0.45) 324건 · 대칭(0.45–0.55) 365건 · 뒤쏠림(>0.55) 67건(8.9%)**.
텍스트 코퍼스(2,022건)에서도 `ease-out`/감속 어휘 269건 대 `ease-in`/가속 어휘 14건 — **19:1**.

각 커브가 이 지표에서 내는 값(계산값, 비교 기준용):

| centroid | 커브 |
|---|---|
| 0.143 | `cubic-bezier(0.16, 1, 0.3, 1)` ease-out-expo |
| 0.167 | `cubic-bezier(0.23, 1, 0.32, 1)` 강한 ease-out |
| 0.170 | `cubic-bezier(0.22, 1, 0.36, 1)` ease-out-quint |
| 0.188 | `cubic-bezier(0.32, 0.72, 0, 1)` iOS 드로어 |
| 0.200 | `cubic-bezier(0.25, 1, 0.5, 1)` ease-out-quart |
| 0.331 | CSS `ease` |
| 0.374 | CSS `ease-out` (기본) |
| 0.484 | `cubic-bezier(0.77, 0, 0.175, 1)` 강한 ease-in-out |
| 0.500 | `linear` |
| **0.626** | **CSS `ease-in`** ← 실측 분포에서 사실상 비어 있는 영역 |

읽는 법: 실측 중앙값 0.466은 화면 전체 합성값이라 단일 커브로 환산하지 않는다. 결론은 **분포가 `ease-in`(0.626) 쪽을 비워 두고 앞쏠림·대칭에 몰려 있다**는 것이다. Transition 태그 0.422 · Button 0.439로, 사용자가 방금 조작한 것일수록 더 앞으로 쏠린다.

### 사용 규칙

```css
--ease-out:      cubic-bezier(0.23, 1, 0.32, 1);   /* 들어옴·피드백·사용자 조작 직후 */
--ease-out-soft: cubic-bezier(0.25, 1, 0.5, 1);    /* 큰 표면(시트·모달) */
--ease-in-out:   cubic-bezier(0.77, 0, 0.175, 1);  /* 화면 안에서 A→B로 이동 */
--ease-drawer:   cubic-bezier(0.32, 0.72, 0, 1);   /* 드로어·바텀시트 */
--ease-exit:     cubic-bezier(0.4, 0, 1, 1);       /* 나감 — 가속해서 사라진다 */
```

| 상황 | 커브 | 이유 |
|---|---|---|
| 들어옴(enter) | `--ease-out` | 첫 프레임에 이미 움직여 있어야 "반응했다"고 읽힌다 |
| 나감(exit) | `--ease-exit` 또는 `--ease-out` 짧게 | 나가는 것은 **끝을 볼 필요가 없다**. 가속해 사라지면 전체가 빨라 보인다 |
| 화면 안 이동·레이아웃 | `--ease-in-out` | 출발·도착이 둘 다 화면 안이라 양쪽 감속이 필요 |
| 색·호버 | CSS `ease`, 120–160ms | 위치가 안 바뀌므로 커브가 드러나지 않는다 |
| 스피너·마퀴·진행바 | `linear` | 등속이 아니면 맥박처럼 보인다 |
| 홀드-투-컨펌 | 누름 `linear` 길게 / 릴리스 `--ease-out` 200ms | **비대칭**: 결정은 느리게, 시스템 응답은 빠르게 |

**`ease-in`을 UI enter에 쓰지 않는다.** 같은 300ms라도 사용자가 가장 주시하는 첫 80ms를 비우기 때문에 더 느리게 느껴진다.

### 스프링을 쓸 조건

코퍼스 2,022건 중 **946건(46.7%)** 이 스프링·물리 어휘를 쓴다 — 드문 기법이 아니다. 단, 쓰는 자리가 정해져 있다.

| 쓴다 | 쓰지 않는다 |
|---|---|
| 드래그·스와이프 릴리스 후 관성 | 툴팁·드롭다운 등 빈도 높은 UI 크롬 |
| 중간에 방향이 바뀔 수 있는 제스처 (속도가 이어져야 함) | 텍스트가 든 패널의 등장 (글자가 흔들려 읽기 방해) |
| Dynamic Island처럼 "살아 있어야" 하는 형태 변화 | 값·수치를 읽는 컴포넌트 |
| 축하·보상 | 폼·결제·업무용 밀도 높은 화면 |

```js
{ type: "spring", duration: 0.4, bounce: 0.15 }              // UI 기본 — 거의 안 튄다
{ type: "spring", duration: 0.5, bounce: 0.25 }              // 드래그 릴리스
{ type: "spring", mass: 1, stiffness: 320, damping: 30 }     // 물리 파라미터로 쓸 때(동등)
```

`bounce`는 **0.1–0.25**. 0.3을 넘으면 장난감이 된다. 값을 읽는 컴포넌트에는 `bounce: 0`.

CSS 트랜지션과의 결정적 차이: 스프링은 중단될 때 **속도를 유지**하고, `@keyframes`는 0에서 다시 시작한다. 빠르게 반복 촉발되는 것(토스트 추가, 토글 연타)은 keyframes가 아니라 transition 또는 스프링으로 만든다.

---

## 4. 무엇을 애니메이션하는가

### 기본: `transform` · `opacity`

레이아웃과 페인트를 건너뛰고 컴포지터에서 처리된다. `width`·`height`·`top`·`left`·`margin`·`padding`은 매 프레임 레이아웃을 다시 계산시킨다 — 리스트 안에서 하면 형제 전부가 재계산된다.

`transform`의 % 값은 **자기 크기 기준**이다. 높이를 모르는 시트·토스트는 `translateY(100%)`로 숨긴다. 픽셀 하드코딩 금지.

### 예외로 허용되는 속성 — 비용과 조건

| 속성 | 비용 | 쓰는 조건 | 실측 근거 |
|---|---|---|---|
| `filter: blur()` | 페인트. Safari에서 특히 비쌈 | **20px 이하**, 면적을 한정. 크로스페이드가 어색할 때 두 상태를 섞는 용도 | 코퍼스 5.2%. `designspells:morphing-transitions-in-untitled` — 원형 미니 플레이어 → 사각 커버 모프 중간에 블러를 넣어 형태 변화를 감춘다. `…interactive-zipper-in-flashbacks-onboarding` — 로고가 blur → sharp로 등장 |
| `clip-path: inset()/polygon()` | 컴포지팅 가능. 형태 보간 비용만 | 와이프·리빌·비교 슬라이더. **전환 자체를 덮어서 하드 컷을 감추는** 용도 | 코퍼스 36.7%. `designspells:aperture-animation-when-opening-your-camera-within-raycast` 550ms 조리개 · `…transition-animation-when-completing-an-activity-on-strava` 1,520ms 유기적 와이프 |
| `backdrop-filter` | 매 프레임 배경 재샘플링. 가장 비쌈 | 작은 떠 있는 층에만. 애니메이션은 **등장 시 1회**, 스크롤 연동 금지 | §6 |
| `box-shadow` | 페인트 | 값 애니메이션 대신 그림자 레이어의 `opacity`를 바꾼다 | — |
| `height` | 레이아웃 | 직접 쓰지 않는다. `grid-template-rows: 0fr → 1fr` 또는 FLIP. **패딩은 안쪽 요소에** — 0fr 트랙에 패딩이 있으면 잔여 높이가 남아 끝까지 닫히지 않는다 | transitions.dev accordion |
| `mask-position` | **합성 안 됨** — 매 프레임 다시 그리고, 필터 체인 안이면 필터까지 CPU 에서 재실행 | 쓰지 않는다. 면을 정적으로 칠하고 **같은 색 커튼을 `transform` 으로 옮기면** 눈에는 같고 합성만으로 끝난다 | transitions.dev 홈(2026-09-23) |

### 재생·정리 규칙 (transitions.dev "흔한 실수")

- `transition: all` 금지 — 움직일 속성을 나열한다. 관계없는 스타일 변경이 딸려 움직이지 않게.
- 같은 애니메이션을 다시 재생: 클래스 제거 → `void el.offsetWidth`(리플로) → 재추가. 에러 상태(`.is-error`)와 흔들기(`.is-shaking`)는 클래스를 나눠야 흔들기만 다시 돈다.
- 닫힘 클래스(`.is-closing`)는 닫힘 시간 뒤에 반드시 지운다 — 남으면 다음 열림이 닫힘 배율에서 튄다.
- 움직이는 조각에 건다 — 배지는 트리거가 아니라 점에, 페이지 전환은 컨테이너가 아니라 각 섹션에.
- 탭 알약의 **첫 위치**(첫 칠·리사이즈)는 transition 없이 쓴다 — 아니면 0 에서 날아온다.
- 포인터 기울임은 기울지 않는 바깥 래퍼에서 좌표를 읽는다 — 기우는 면에서 읽으면 가장자리가 커서 밑으로 빠져 깜빡인다.
- 셰브런은 `d` 경로 보간 대신 `scaleY(-1)` 로 뒤집는다(모바일 Safari·Firefox 는 `d` 보간 불가).

### 라이브러리 함정

Framer Motion의 `x`·`y`·`scale` 축약 prop은 메인 스레드 `requestAnimationFrame`으로 돈다. 페이지 로딩·스크립트 실행 중에 프레임을 떨군다. 하드웨어 가속이 필요하면 `transform: "translateX(100px)"` 전체 문자열로 쓴다. 미리 정해진 애니메이션은 **CSS**(메인 스레드 밖)가 항상 이긴다.

CSS 변수를 부모에 쓰면 자식 전체가 스타일 재계산된다. 드래그 중 `--swipe-amount`를 컨테이너에 쓰지 말고 해당 요소의 `style.transform`을 직접 갱신한다.

### `scale(0)` 금지

현실에서 아무것도 무(無)에서 나타나지 않는다. `scale(0.94–0.97)` + `opacity: 0`에서 시작한다.
**예외 하나**: 브랜드 마크가 점에서 화면을 채우는 스플래시 — `designspells:animated-launch-screen-when-opening-the-luma-app` 290ms. UI가 아니라 브랜드 순간이고 앱당 1회다.

### 원점(transform-origin)

팝오버·메뉴·시트는 **트리거에서** 자란다. Radix `var(--radix-popover-content-transform-origin)`, Base UI `var(--transform-origin)`.
**모달은 예외** — 트리거에 묶여 있지 않으므로 `center` 유지.
`designspells:id-by-amo-automatically-closes-itself-after-youve-caught-up-with-all` 310ms — 앱이 홈 화면의 **자기 아이콘 위치로** 수축한다. 원점이 틀리면 즉시 가짜로 보인다.

---

## 5. 스태거·오케스트레이션

### 간격

| 항목 수 | 간격 | 총 스태거 |
|---|---|---|
| 2–4개 | **30–40ms** | ≤160ms |
| 5–8개 | **40–60ms** | ≤480ms |
| 9–12개 | **30–40ms** (간격을 줄인다) | ≤480ms |
| 13개 이상 | **12개까지만 스태거**, 나머지는 지연 0으로 동시 등장 | ≤500ms |

관찰 근거: `designspells:reactions-menu-animation-in-apple-messages` — 이모지 6개가 약 **35ms 간격**으로 좌→우, 컨테이너 확장 포함 총 ~300ms. `designspells:icons-animate-into-their-new-positions-when-toggling-the-privacy-pane-on-ios` 310ms — 라벨 → Camera → Microphone → Location 약 40–60ms 간격. `60fps:monopoly-go-fix-property` — 카드 5장이 ~300ms 안에 딜링(약 60–70ms 간격).

**총 스태거 시간 상한 500ms.** 넘으면 마지막 항목이 "늦게 온 것"으로 읽힌다. 스태거 중에도 입력은 절대 막지 않는다.

```css
.item { animation: enter 220ms var(--ease-out) backwards;
        animation-delay: calc(min(var(--i), 11) * 45ms); }
```

### 순서 규칙 (3본)

1. **표면 먼저, 내용 나중.** 컨테이너가 먼저 자리를 잡고 내용이 뒤따른다.
   `designspells:profile-menu-open-animation-in-transit` 730ms — 초록 면이 곡선으로 쓸고 들어온 **뒤에** 내용이 페이드인.
   `designspells:tap-to-crack-open-unlocked-gems-on-opal` 730ms — 파편이 터지고 젬이 드러난 뒤 **약 300ms 늦게** 제목·버튼이 등장.
2. **나가는 것이 들어오는 것보다 먼저 끝난다.** 겹치는 구간을 100–150ms로 제한한다. `60fps:family-sequence-of-sheets-morph-interaction` — 컨테이너 높이가 변하는 동안 옛 내용/새 내용이 크로스페이드로 겹친다.
3. **크로스페이드가 어색하면 덮어서 감춘다.** 두 상태가 동시에 보이는 것이 문제의 원인이므로, `clip-path` 와이프나 블러로 겹침 구간을 없앤다(Strava 와이프 · [untitled] 블러 모프).

### 스태거를 쓰면 안 되는 곳

- 스크롤로 섹션이 통째 나타날 때. 리스트가 아니다. (§7)
- 이미 화면에 있던 항목의 재정렬 — 동시에 움직여야 같은 리스트로 읽힌다.
- 데이터 테이블 행.

---

## 6. 글라스/재질 — 반경(radius)까지

구현 계약(불투명도·`@supports`·`prefers-reduced-transparency`)은 [materials.md](materials.md)에 있다. 여기서는 **빈도·판정·반경**만 더한다.

### 실측: 글라스는 예외지 기본값이 아니다

`60fps` 2,022건 중 frosted/glass/translucent 어휘 **9건(0.45%)**, `Liquid Glass` 태그 **18건(0.89%)**. 합쳐 **1.3% 미만**.
그 9건이 쓰인 자리: 스플래시 카드, 피커 컨테이너, 체크박스 컨테이너, 문지르기 오버레이, 페이지 뒷면, 히어로 일러스트, 풍선, 호흡 오버레이. **본문 텍스트를 담는 컨테이너는 하나도 없다.**

### 판정 규칙

| 층 | 글라스 | 값 |
|---|---|---|
| **조작 층** — 콘텐츠 위에 떠 있는 바·툴바·시트 손잡이·컨텍스트 메뉴 | **쓴다** | `blur(12–24px)` · 배경 `rgb(255 255 255 / 0.60)` · 상단 `1px solid rgb(255 255 255 / 0.40)` |
| **스크림** — 모달 뒤 배경 | **쓴다** | `blur(8–20px)` + 동시에 `rgb(0 0 0 / 0.25–0.4)` 어둡게. 블러만 하면 대비가 안 선다 |
| **콘텐츠 층** — 본문·표·폼·카드 | **쓰지 않는다** | 불투명 `--surface` |
| **전체 화면 배경** | **쓰지 않는다** | 전면 `backdrop-filter`는 매 프레임 전체 재샘플링 |

관찰 근거: `designspells:link-gets-tossed-into-the-tab-switcher-when-opening-a-new-tab-in-chrome` 220ms — 컨텍스트 메뉴가 뜰 때 뒷페이지가 **블러 + 디밍**이 동시에 걸린다. `designspells:skeuomorphic-toolbar-items-in-pampam` 110ms — 지도 위에 뜬 흰 반투명 툴바(완전 라운드 필). `designspells:profile-qr-slides-out-from-the-dynamic-island-when-sharing-your-profile-on` 510ms — 카드가 나올 때 뒤가 블러+디밍.

**촌스러워지는 지점 (전부 관찰된 반례 없음 = 제품에서 안 쓰는 이유)**

- 한 화면에 글라스 표면이 2개 이상 겹침 → 뒤가 뭔지 못 읽는다.
- 글라스 위에 흐린 회색 글자 → 대비 실패. 더 진한 잉크 + 한 단계 굵은 weight.
- 스크롤에 `backdrop-filter` 값을 연동 → 프레임 드롭 직행.
- 배경이 단색/저대비인데 글라스 → 굴절될 것이 없어 그냥 뿌연 회색 박스가 된다. **글라스는 뒤에 볼 것이 있을 때만 의미가 있다.**

### 반경 — 재질이 반경을 정한다

| 재질 | `border-radius` | 이유 / 근거 |
|---|---|---|
| **글라스·떠 있는 조작 층** | **16–28px**, 알약형이면 `9999px` | 유리는 두께가 있어 모서리가 굴절된다. 큰 반경이 그 두께를 표현한다. PamPam 툴바·Arc 검색 필드 모두 완전 알약형 |
| **Dynamic Island 계열 변형 표면** | 항상 **연속 캡슐** — 높이의 절반 | `designspells:animated-interactions-when-translating-in-the-dynamic-island-on-ios` 260ms · `…flashlight-controls…` 400ms: 크기가 변해도 곡률이 끊기지 않아 하나의 물체로 읽힌다 |
| **불투명 콘텐츠 카드·패널** | **8–14px** | 종이는 두께가 없다. 큰 반경을 주면 내용이 잘리고 콘텐츠 밀도가 떨어진다 |
| **물리 객체 스큐어모프** (기기·카드·종이·상자) | **2–12px**, 실물 그대로 | `designspells:skeuomorphic-timer-in-opal` 390ms LCD 베젤 · `…skeuomorphic-postcards-on-airbnb` 780ms 엽서 · `…unpacking-experience-when-getting-started-in-orion` 340ms 골판지 — 전부 작은 반경 |
| **입력 필드·버튼(불투명)** | **6–10px**, 또는 의도적 알약형 | — |
| **밀도 높은 데이터 표면** | **4–8px** | — |

한 줄 규칙: **크게 둥근 모서리는 "떠 있고 투명한 것"의 신호다.** 불투명한 콘텐츠 표면에 20px+ 반경을 주면 근거 없이 둥근 것이 되고, 그것이 AI가 만든 화면의 대표적 인상이다.

---

## 7. AI티 나는 모션 — 판별 체크리스트

각 항목은 코드에서 grep으로 잡히거나 한 번 보면 보인다. **대신 무엇을** 까지 같이 적는다.

| # | 증상 | 왜 티가 나나 | 대신 |
|---|---|---|---|
| 1 | 스크롤할 때마다 섹션이 fade-up | 리스트가 아닌데 스태거. 실측 코퍼스에 이 패턴 없음 | 스크롤 리빌은 **페이지당 1곳**(히어로 또는 핵심 증명 1개). 나머지는 처음부터 보인다 |
| 2 | `transition: all` | 무엇이 왜 움직이는지 결정한 적이 없다는 증거 | 속성을 명시: `transition: transform 200ms var(--ease-out), opacity 200ms var(--ease-out)` |
| 3 | 모든 UI가 400–600ms | 실측 중앙값 240ms · p75 400ms. 전부 p75 이상이면 느린 것 | §2 표대로 요소별로 다르게 |
| 4 | `cubic-bezier(0.68,-0.6,0.32,1.6)` 류 elastic / `bounce` 0.4+ | 애니메이션 자체에 주의가 쏠린다 | UI 크롬은 `--ease-out`. 튐이 필요하면 스프링 `bounce: 0.1–0.25`, 축하 순간에만 |
| 5 | 무한 `pulse`·`float`가 화면에 2개 이상 | 실측 정지 시간 85%와 정반대 | 대기 상태 1곳에만. 나머지 제거 |
| 6 | 전체 페이지 `@keyframes fadeIn` 진입 | 사용자는 과업 중이고 안무를 기다리지 않는다 | 콘텐츠 즉시 표시. 상태가 바뀌는 순간에만 모션 |
| 7 | 카드 호버에 `scale(1.05)` + shadow + translateY 동시 | 하루 수십 번 보는 것에 3중 변화 | 하나만. 120–160ms. `@media (hover: hover) and (pointer: fine)` 안에 |
| 8 | 스크롤 진행에 묶인 패럴랙스가 3층 이상 | 코퍼스 2.1%뿐인 기법을 기본값으로 쓴 것 | 최대 1층, 이동량 ≤60px |
| 9 | 모달이 `scale(0) → 1` | 무에서 튀어나온다 | `scale(0.96) + opacity 0` |
| 10 | 팝오버가 `transform-origin: center` | 트리거와의 관계가 끊긴다 | 트리거 원점 변수 (모달은 예외) |
| 11 | enter와 exit이 같은 ms·같은 커브 | 나가는 것을 끝까지 보여주고 있다 | exit = enter의 60–75% + 가속 커브 |
| 12 | 글라스가 콘텐츠 카드에, 반경 24px+가 불투명 표면에 | §6 위반 | 재질별 반경 표 |
| 13 | 숫자가 바뀔 때 전체 블록이 페이드 | 무엇이 바뀌었는지 안 보인다 | 바뀐 자릿수만 롤, `tabular-nums` |
| 14 | 로딩 스피너가 느리게 돈다 | 같은 대기시간이 더 길게 인지된다 | 회전 주기 600–800ms, `linear` |
| 15 | `prefers-reduced-motion` 블록이 없다 | 코퍼스 2,022건 중 언급 0건 — 수집된 제품 어디도 문서화하지 않는다. 우리가 채워야 하는 칸 | §8 |

---

## 8. 접근성 — `prefers-reduced-motion`

**전역으로 모든 애니메이션을 0으로 만드는 것은 잘못된 구현이다.** reduced motion은 "모션 없음"이 아니라 **"이동·시차 없음"** 이다. 상태 변화를 알려주는 투명도·색 전환은 남겨야 사용자가 무슨 일이 일어났는지 알 수 있다.

```css
@media (prefers-reduced-motion: reduce) {
  /* 남긴다: 이해를 돕는 투명도·색 */
  /* 없앤다: 이동·회전·확대·시차·자동 루프 */
  *, *::before, *::after {
    animation-duration: 120ms !important;   /* 0이 아니라 짧게 */
    animation-iteration-count: 1 !important;
    transition-duration: 120ms !important;
    scroll-behavior: auto !important;
  }
  .sheet, .drawer, .toast, .popover { transform: none !important; }  /* 위치 이동 제거, 페이드만 */
  .parallax, .marquee, .float, .pulse { animation: none !important; }
  .spinner { animation-duration: 800ms !important; animation-iteration-count: infinite !important; }
}
```

규칙:

| 대상 | reduced motion에서 |
|---|---|
| 시트·모달·팝오버 등장 | `translate`/`scale` 제거, **opacity 120–150ms만** |
| 화면 전환 | 슬라이드 → 크로스페이드 |
| 스태거 | 지연 전부 0, 동시 등장 |
| 패럴랙스·스크롤 연동 | 완전 제거, 최종 상태 고정 |
| 자동 루프(float·pulse·마퀴) | 정지. 마퀴는 스크롤 가능한 정적 목록으로 |
| 스피너·진행 표시 | **유지** — 시스템이 살아 있다는 유일한 신호다 |
| 컨페티·파티클 | 제거. 정적 성공 상태로 대체 |
| 드래그·스와이프 | 유지 — 사용자가 직접 만드는 모션이다 |

JS에서: `const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches` 를 **런타임에 다시 읽는다**(사용자가 세션 중에 바꾼다). Motion은 `useReducedMotion()`.

투명도까지 같이 줄여야 하는 경우는 `prefers-reduced-transparency: reduce`로 따로 판정한다 — [materials.md](materials.md).

---

## 9. 검증

- 애니메이션을 2–5배 느리게 재생해 본다. 두 상태가 동시에 보이는 구간이 있으면 블러나 clip-path로 덮는다.
- Chrome DevTools Animations 패널에서 프레임 단위로 본다. `transform`과 `opacity`의 종료 시점이 어긋나면 하나로 맞춘다.
- 제스처는 실기기에서만 판정한다. 시뮬레이터는 관성·다중 터치를 재현하지 않는다.
- 다음 날 다시 본다. 만들 때 안 보이던 타이밍 결함이 보인다.
- 이 화면이 **정지해 있는 시간이 전체의 70% 이상**인지 확인한다(실측 중앙값 85%).
