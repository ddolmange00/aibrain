# 검증된 시각 표본 카탈로그

이 문서는 영감 사이트 주소록이 아니라, 실제 원본 이미지·영상을 눈으로 확인한 뒤
재사용 가능한 UI 구조로 분해한 **positive reference library**입니다. 접근성·키보드·오류
계약은 [patterns.md](patterns.md)와 [implementation.md](implementation.md)가 우선하며,
이 문서는 topology·density·state choreography·material의 구체적인 기준을 공급합니다.

## 수집 상태와 사용 경계

- 마지막 실검수: **2026-08-25 KST**
- 현재 검증 표본: **10건**, 모두 Inspora 게시물과 연결된 원본 X 영상을 프레임으로 확인
- 상태: **부분 수집**. Inspora 운영 API는 Vercel Security Checkpoint(HTTP 429)로 전체
  페이지네이션이 차단됐으므로 “사이트 전수 수집”으로 표기하지 않습니다.
- 원본 서비스의 category·title·creator·media 모델은 공개
  [Inspora 저장소](https://github.com/Aymen-Ben-Salem/inspora)에서 확인했습니다. Inspora의
  Web/Product/Motion 분류는 시각 피드 분류이지 component contract가 아닙니다.
- `검증 V1`은 원본 media를 직접 재생·프레임 검수했다는 뜻입니다. 검색 결과의 제목만 본
  항목은 이 카탈로그에 넣지 않습니다.

## 적용 계약

1. 화면의 주 과업과 topology가 맞는 표본 **2~3개만** 고릅니다. 관련 표본이 없으면
   억지로 고르지 말고 `적합 표본 없음`을 기록합니다.
2. brief에 표본 ID와 함께 `차용할 구조/상태/모션` 및 `복제하지 않을 표면`을 적습니다.
3. 한 표본의 외형 전체를 베끼지 않습니다. 한 항목에서는 topology, 다른 항목에서는
   state choreography처럼 역할을 분리합니다.
4. 색·radius·shadow·브랜드 그래픽·카피는 프로젝트 토큰과 콘텐츠로 다시 만듭니다.
5. 구현 후 screenshot에서 선택한 요소가 실제로 보이는지 대조합니다. ID만 적고 결과에
   반영하지 않은 것은 미사용으로 판정합니다.

## 빠른 색인

| ID | 분류 | 쓸 수 있는 문제 | 핵심 차용점 |
| --- | --- | --- | --- |
| `SP-WIDGET-DATE-RANGE` | widget/form | 숙박·예약·기간 필터 | 양 끝점+빠른 preset+기간 피드백의 결합 |
| `SP-NAV-SHARED-TABS` | navigation/control | 밀도 높은 2~4개 view 전환 | 선택 indicator의 연속성 |
| `SP-SURFACE-FOLDER-NARRATIVE` | surface/box | 기능 묶음을 순차 탐색하는 브랜드 서사 | folder tab 자체가 정보 구조가 됨 |
| `SP-STATUS-AGENT-THINKING` | status/widget | AI agent의 실제 작업 단계 | generic spinner 대신 단계별 시각 상태 |
| `SP-CONTROL-OPTICAL-BUTTON` | control/material | 저빈도 showcase action | 경계와 광학 반응이 상태를 전달 |
| `SP-GESTURE-TOSS-BIN` | gesture/tool | 직접 조작형 삭제·폐기 | 객체가 삭제 대상으로 물리적으로 전이 |
| `SP-FEEDBACK-RECEIPT` | feedback/overlay | 결제·구독 완료 | 결과 요약이 행동의 물리적 산출물처럼 등장 |
| `SP-DATA-LIFE-WEEKS` | data/widget | 범위 변화가 전체 분포를 바꾸는 탐색 | grid·legend·summary·slider를 한 단위로 결합 |
| `SP-LAYOUT-SHARED-VIEW` | layout/navigation | list/card/pack view 전환 | 같은 객체의 identity를 유지한 layout morph |
| `SP-TOOL-HTML-CANVAS` | tool/workspace | 시각 편집·생성 도구 | content-first stage와 contextual controls |

## Form·navigation·widget

### `SP-WIDGET-DATE-RANGE` — 결합형 기간 선택기

- **분류**: widget/form · 검증 V1
- **원천**: [Inspora 1-30](https://www.inspora.design/posts/1-30) ·
  [원본 X](https://x.com/jeetnirnejak/status/2085725970720591984)
- **검증**: 흰 floating calendar panel에서 시작·종료일 선택과 preset 전환을 프레임 검수
- **구조**: 상단의 start/end 요약 → 월간 calendar grid → Weekend/3 nights/1 week/2 weeks
  preset → 선택 기간 요약의 한 흐름. 범위의 양 끝은 원형 handle로 연결됩니다.
- **상태·행동**: 시작점 선택, 종료점 선택, 중간 범위 채움, preset 적용, 기간 수치 갱신이
  같은 surface 안에서 즉시 이어집니다.
- **시각 문법**: 중립 calendar 위에 accent 한 색만 selection에 사용하고, preset은 작은
  chip으로 낮은 위계를 유지합니다. floating panel의 깊이는 기능적 overlay임을 설명합니다.
- **차용할 것**: 두 날짜 field와 calendar를 분리하지 않는 topology, range fill의 연속성,
  preset과 duration feedback의 근접 배치.
- **복제하지 말 것**: 원본의 정확한 녹색, radius, shadow. 키보드 range selection과 오류·
  locale 날짜 표기는 별도 계약으로 구현합니다.

### `SP-NAV-SHARED-TABS` — 선택 상태가 이동하는 compact tabs

- **분류**: navigation/control · 검증 V1
- **원천**: [Inspora 9-6](https://www.inspora.design/posts/9-6) ·
  [원본 X](https://x.com/marcelkargul/status/2089632076370763821)
- **검증**: dark segmented control의 Emails/Attachments 전환 영상을 프레임 검수
- **구조**: icon+label tab 두 개와 하나의 shared active indicator. 각 tab을 별도 pill로
  칠하지 않고 선택 상태 하나가 두 항목 사이를 이동합니다.
- **상태·행동**: inactive, hover/intent, active 전환. indicator는 끊겨 사라졌다 나타나지 않고
  위치와 폭이 이어집니다.
- **시각 문법**: compact dark bar, 낮은 대비의 inactive label, active underline의 제한된
  glow. 광택보다 상태 소유권이 먼저 읽힙니다.
- **차용할 것**: shared-element indicator, icon/label의 고정 위치, 150~250ms 안의 짧은
  state motion.
- **복제하지 말 것**: glow 자체를 모든 tab에 일반화하거나 keyboard focus를 indicator로
  대체하는 것.

### `SP-STATUS-AGENT-THINKING` — 단계별 agent 상태 위젯

- **분류**: status/widget · 검증 V1
- **원천**: [Inspora 6-9](https://www.inspora.design/posts/6-9) ·
  [원본 X](https://x.com/xchylerdrenth/status/2072203766523363623)
- **검증**: `Agent thinking…` compact widgets 네 변형의 circular visualizer를 프레임 검수
- **구조**: 작은 state visualizer → 고정된 agent label → 현재 단계의 보조 문구. box 크기와
  label 위치는 유지되고 visualizer와 보조 상태만 바뀝니다.
- **상태·행동**: 탐색·계획·처리·대기처럼 서로 다른 상태가 같은 generic spinner가 아니라
  구분되는 motion signature를 가집니다.
- **시각 문법**: 어두운 compact surface, 제한된 색, 작은 원형 animation. 장식 hero가 아니라
  작업 상태를 보조하는 낮은 면적의 widget입니다.
- **차용할 것**: stable shell 안에서 단계별 animation과 동사를 바꾸는 방식, 장시간 작업의
  현재 단계와 다음 기대를 함께 설명하는 구조.
- **복제하지 말 것**: 의미 없는 네 종류 animation, 상태 텍스트 없는 spinner, agent 의인화.

## Surface·box·data

### `SP-SURFACE-FOLDER-NARRATIVE` — folder tab으로 된 section stack

- **분류**: surface/box · 검증 V1
- **원천**: [Inspora 1-13](https://www.inspora.design/posts/1-13) ·
  [원본 X](https://x.com/designbyaron/status/2090104101954609315)
- **검증**: Connect/Secure/Deploy/Amplify section이 파란 folder layer로 전환되는 영상 검수
- **구조**: 각 서사 section의 제목이 folder tab이고, 선택 section의 넓은 본문 surface가
  아래를 차지합니다. 다음 folder의 tab이 미리 보여 전체 순서와 남은 내용을 암시합니다.
- **상태·행동**: stacked, active, revealed section. scroll 또는 직접 선택 시 이전 layer가
  물러나고 다음 folder가 작업면을 소유합니다.
- **시각 문법**: folder silhouette와 겹침 자체가 경계·순서·소유권을 설명합니다. 별도의
  card grid나 01/02/03 eyebrow가 필요하지 않습니다.
- **차용할 것**: 정보 구조에서 유래한 box geometry, 다음 section을 예고하는 tab, 한 번에
  하나의 강한 surface.
- **복제하지 말 것**: 운영 dashboard에 folder 은유를 장식으로 적용하거나 원본의 파랑과
  정확한 탭 형태를 복사하는 것.

### `SP-DATA-LIFE-WEEKS` — 범위 탐색형 단일 데이터 위젯

- **분류**: data/widget · 검증 V1
- **원천**: [Inspora 8-9](https://www.inspora.design/posts/8-9) ·
  [원본 X](https://x.com/jeetnirnejak/status/2088251238530105638)
- **검증**: 나이 slider 조작에 따라 week grid와 summary가 바뀌는 영상 검수
- **구조**: 제목/현재 week → 대형 week grid → 생애 단계 legend → weeks lived/remaining/
  life elapsed summary → age slider. 모두 하나의 질문에 답하는 단일 surface입니다.
- **상태·행동**: slider의 direct manipulation이 grid 경계, 현재 marker, 세 summary를 동시에
  갱신합니다. 선택값과 결과가 공간적으로 분리되지 않습니다.
- **시각 문법**: 작은 cell의 반복이 시간의 규모를 만들고, 단계 색은 legend에 묶입니다.
  큰 숫자 카드 세 장이 아니라 grid를 보조하는 한 줄 summary입니다.
- **차용할 것**: overview와 control의 coupling, 반복 cell을 통한 magnitude, 선택 marker와
  legend의 근접성.
- **복제하지 말 것**: 의미 없는 rainbow palette, 큰 숫자만 떼어 hero metric으로 만드는 것,
  색만으로 단계 차이를 전달하는 것.

## Tool·gesture·feedback

### `SP-CONTROL-OPTICAL-BUTTON` — material response가 있는 showcase control

- **분류**: control/material · 검증 V1
- **원천**: [Inspora 7-1](https://www.inspora.design/posts/7-1) ·
  [원본 X](https://x.com/BrettFromDJ/status/2072696308536685044)
- **검증**: 원형 bookmark control의 rim·highlight·depth 변화 영상 검수
- **구조**: 중앙의 단일 glyph, 안쪽 face, 바깥 rim, 바닥 shadow가 동심 구조를 이룹니다.
- **상태·행동**: pointer/press에 따라 face의 깊이와 rim highlight가 연속 반응합니다. 모션은
  control의 물성을 설명하며 주변 layout을 움직이지 않습니다.
- **시각 문법**: near-black surface에서 specular rim과 작은 색수차가 경계를 만듭니다.
- **차용할 것**: hit target과 glyph를 안정적으로 두고 material feedback만 국소화하는 방식.
- **복제하지 말 것**: 모든 primary button을 glossy orb로 만드는 것. 저빈도 showcase action이나
  브랜드가 실제로 이 material을 소유할 때만 사용합니다.

### `SP-GESTURE-TOSS-BIN` — 객체 연속성을 보존하는 폐기 gesture

- **분류**: gesture/tool · 검증 V1
- **원천**: [Inspora 9-4](https://www.inspora.design/posts/9-4) ·
  [원본 X](https://x.com/proskuaaa/status/2089725253077651857)
- **검증**: note가 구겨진 공으로 변해 bin에 던져지고 목록으로 복귀하는 영상 검수
- **구조**: note editor → 명시적 Toss action → 상단 bin target과 하단 note object가 있는
  집중 gesture stage → 완료 후 note list.
- **상태·행동**: 편집 중, 폐기 시작, draggable object, target proximity, throw, accepted,
  복귀. 같은 note의 identity가 평면 카드에서 물리 객체로 이어집니다.
- **시각 문법**: 폐기 순간에만 chrome을 걷어내고 target/object 두 개를 크게 보여줍니다.
- **차용할 것**: action의 의미와 객체 변형을 연결하는 shared identity, target 근접 피드백,
  완료 후 원래 흐름으로의 명확한 복귀.
- **복제하지 말 것**: gesture-only 삭제. keyboard/button 대안, 확인 또는 undo, reduced-motion
  경로가 반드시 필요합니다.

### `SP-FEEDBACK-RECEIPT` — 결과가 출력되는 완료 피드백

- **분류**: feedback/overlay · 검증 V1
- **원천**: [Inspora 4-7](https://www.inspora.design/posts/4-7) ·
  [원본 X](https://x.com/dqnamo/status/2087184765765943533)
- **검증**: subscription summary 아래에서 receipt가 내려오는 light/dark 영상을 프레임 검수
- **구조**: compact payment summary가 고정된 printer head 역할을 하고, 성공 시 item·금액·
  barcode가 있는 세로 receipt가 그 아래에서 확장됩니다.
- **상태·행동**: processing indicator, success confirmation, receipt reveal, settled state. 결과의
  세부 정보는 성공 뒤 progressive disclosure로 나타납니다.
- **시각 문법**: dark functional shell과 white paper의 강한 material contrast. 장식 confetti가
  아니라 거래 산출물 자체가 축하 피드백입니다.
- **차용할 것**: 도메인 산출물을 success artifact로 쓰는 방식, summary와 detail의 수직 연결.
- **복제하지 말 것**: 모든 저장에 영수증 animation을 붙이는 것, barcode처럼 보이기만 하는
  가짜 정보, 완료 정보를 motion 안에만 숨기는 것.

### `SP-LAYOUT-SHARED-VIEW` — 객체 identity를 유지하는 view morph

- **분류**: layout/navigation · 검증 V1
- **원천**: [Inspora 8-4](https://www.inspora.design/posts/8-4) ·
  [원본 X](https://x.com/shawn_kel/status/2087937950424129978)
- **검증**: Collectibles의 List/Card/Pack view 전환 영상을 프레임 검수
- **구조**: 상단 segmented view selector와 동일한 두 collectible item. list에서는 행,
  card에서는 큰 tile, pack에서는 겹친 stack으로 재배치됩니다.
- **상태·행동**: view 선택 시 같은 thumbnail이 사라졌다 새로 뜨지 않고 크기·위치·겹침을
  바꾸며 이동합니다. 선택 항목과 데이터 identity는 유지됩니다.
- **시각 문법**: 화면 chrome은 거의 고정하고 content geometry만 바뀌어 차이를 읽게 합니다.
- **차용할 것**: stable selector, keyed shared elements, view마다 실제로 다른 정보 밀도와 목적.
- **복제하지 말 것**: 의미가 같은 view 세 개를 motion showcase용으로 만들거나 DOM order와
  focus를 잃는 시각적 재배치.

### `SP-TOOL-HTML-CANVAS` — content-first creative workspace

- **분류**: tool/workspace · 검증 V1
- **원천**: [Inspora 9-8](https://www.inspora.design/posts/9-8) ·
  [원본 X](https://x.com/rpavlini/status/2042616783681495118)
- **검증**: sticker composition을 HTML object처럼 선택·변형하고 theme/panel을 여는 영상 검수
- **구조**: 거의 전체 화면인 stage, 최소한의 frame controls, 선택 때만 등장하는 contextual
  property panel. 결과물의 headline과 collage가 tool chrome보다 먼저 보입니다.
- **상태·행동**: unselected canvas, object selected, direct transform, contextual settings open,
  theme change. object를 직접 만지는 경로와 정밀 panel 경로가 공존합니다.
- **시각 문법**: 넓은 여백과 강한 결과물, chrome은 가장자리로 후퇴. tool을 설명하는 card
  dashboard 대신 실제 결과물이 hero이자 workspace입니다.
- **차용할 것**: stage-first topology, selection에 따른 progressive controls, direct manipulation과
  exact-value editing의 이중 경로.
- **복제하지 말 것**: 편집 기능이 없는 marketing page에 가짜 tool chrome을 그리는 것,
  canvas-only semantic structure, 원본 collage와 타이포의 복사.

## 다음 수집 규칙

- Inspora 전체 API 접근이 회복되면 cursor가 끝날 때까지 목록을 수집하고, 각 media를 직접
  확인한 뒤에만 V1로 승격합니다.
- 신규 표본은 `surface/box`, `tool/workspace`, `widget/control`, `navigation`, `form`, `data`,
  `overlay/feedback`, `gesture/motion` 중 하나로 분류합니다.
- 각 항목은 원천·검증·구조·상태·시각 문법·차용할 것·복제하지 말 것 필드를 모두 채웁니다.
- 중복된 외형이 아니라 새로운 topology·state choreography·feedback model을 추가할 때만
  카탈로그를 늘립니다.
