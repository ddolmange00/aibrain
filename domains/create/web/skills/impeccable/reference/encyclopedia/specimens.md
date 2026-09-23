# 검증된 시각 표본 카탈로그

이 문서는 영감 사이트 주소록이 아니라, 실제 원본 이미지·영상을 눈으로 확인한 뒤
재사용 가능한 UI 구조로 분해한 **positive reference library**입니다. 접근성·키보드·오류
계약은 [patterns.md](patterns.md)와 [implementation.md](implementation.md)가 우선하며,
이 문서는 topology·density·state choreography·material의 구체적인 기준을 공급합니다.

## 수집 상태와 사용 경계

- 마지막 실검수: **2026-09-23 KST** (miaai-lab 7건 · RewampUI 5건) · 2026-08-25 KST (Inspora 10건)
- 현재 검증 표본: **22건** — Inspora 게시물과 연결된 원본 X 영상 프레임 검수 10건 +
  [miaai-lab Opus 5.5 100선](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/) 원본 페이지를 헤드리스
  Chrome으로 실렌더해 시간대별 프레임을 검수한 7건 + [RewampUI](https://www.rewampui.com) 쇼케이스를 실렌더해
  클릭·hover 후 프레임을 검수한 5건(코드 원본 보관 = `domains/create/web/material/rewamp-ui/`). 나머지 참조와
  원본 프롬프트 문법은 [brief-grammar.md](brief-grammar.md)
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
| `SP-TOOL-TRADING-TERMINAL` | tool/workspace | 실시간 고밀도 작업면·운영 대시보드 | 역할이 다른 6패널 격자, 폰에서는 탭 바 1패널 |
| `SP-STATUS-ANNUNCIATOR` | overlay/feedback | 시스템 상태·경보·확인 | 레이아웃 일부인 고정 주의 띠와 확인 상태기계 |
| `SP-DATA-RADAR-LOCK` | data | 다수 대상 감시·선택·상세 판독 | 스코프·트랙 표·잠금 판독의 3중 동기 |
| `SP-MOTION-SPRING-TITLE` | gesture/motion | 앱 시작·브랜드 순간 | 흩어진 입자가 스프링으로 글자에 안착 |
| `SP-MOTION-CURTAIN-INTRO` | gesture/motion | 스플래시 → 본 화면 진입 | 모노그램이 먼저 들리는 2겹 시차 와이프 |
| `SP-STATUS-BOOT-SEQUENCE` | overlay/feedback | 기동 점검·연결 확인 | 순차 점등과 계기 수치가 실제 점검 단계를 말함 |
| `SP-FEEDBACK-LOADER-SET` | overlay/feedback | 로딩·진행·완료 | 스켈레톤 한 번 쓸기와 그려지는 완료 체크 |
| `SP-TEXT-SCRAMBLE-DECODE` | gesture/motion | 제목·문구의 해독형 등장 | 무작위 글리프가 왼쪽부터 확정되는 해독 |
| `SP-FEEDBACK-CONFIRM-SEQUENCE` | overlay/feedback | 되돌릴 수 없는 한 번의 확인 | 버튼 자체가 진행 → 완료로 변하는 4단 상태기계 |
| `SP-TEXT-KINETIC-REEL` | gesture/motion | 한 자리에서 바뀌는 단어·값 | 이전·다음이 흐리게 보이는 세로 릴 |
| `SP-TEXT-VELOCITY-MARQUEE` | gesture/motion | 흐르는 띠 문구·티커 | 스크롤·드래그 속도에 결합된 흐름 속도 |
| `SP-NAV-LIQUID-UNDERLINE` | navigation | 가로 메뉴 hover | 손글씨형 밑줄이 그려지는 hover 상태 |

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
  [원본 X](https://x.com/marcelkargul/status/2089632076370763821) ·
  [RewampUI morphing-tab-navbar](https://www.rewampui.com/components/morphing-tab-navbar)(원본 보관 `domains/create/web/material/rewamp-ui/`)
- **검증**: dark segmented control의 Emails/Attachments 전환 영상을 프레임 검수 · RewampUI 판은 2026-09-23
  실렌더 클릭 후 40·160·420ms 프레임(알약이 늘어났다 새 탭에 안착, `layoutId` + spring stiffness 420/damping 30)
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

## Product UI·motion — miaai-lab Opus 5.5 100선

원본은 모두 허구 데이터의 쇼케이스다. **구조·상태·모션만** 빌리고 데이터 의미·색·카피는 빌리지 않는다.
원본 프롬프트·기법 문서에서 뽑은 수치 계약은 [brief-grammar.md](brief-grammar.md) §3.

### `SP-TOOL-TRADING-TERMINAL` — 역할이 다른 패널로 짠 고밀도 작업면

- **분류**: tool/workspace · 검증 V1
- **원천**: [miaai-lab 060 QUANTA Terminal](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/060-trading-terminal.html)
- **검증**: 1440×900에서 0.8초·3초 프레임(시세 플래시·호가 갱신), 390×844에서 1.5초 프레임(탭 바 재구성) 실렌더 검수
- **구조**: 얇은 헤더(마크·"Simulated market" 맥박 배지·평가액·UTC 시계) → 가장자리가 흐려지는 티커 테이프 → 6패널 격자
  (좌 호가, 중앙 캔들, 우 관심목록 스파크라인, 하단 배분 도넛·주문표·체결 피드).
- **상태·행동**: 관심 종목 클릭이 차트·호가·체결·주문표를 한꺼번에 전환한다. 호가 가격 클릭은 주문표 가격으로 들어간다.
  폰에서는 Chart/Book/Trades/Trade/Markets/Wallet 탭 바로 한 번에 한 패널만 보인다.
- **시각 문법**: near-black 바탕 + 한 단 밝은 패널 면 + hairline 경계. 모든 가격·수량·시각은 tabular mono.
- **차용할 것**: 한 선택이 전 패널을 구동하는 결합, 패널마다 다른 질문, 폰의 탭 재구성.
- **복제하지 말 것**: 원본 팔레트(초록 상승/빨강 하락 — 한국 관례와 반대), 장식용 주문 버튼, 허구 시세 모델.

### `SP-STATUS-ANNUNCIATOR` — 레이아웃 일부인 고정 주의 띠

- **분류**: overlay/feedback · 검증 V1
- **원천**: [miaai-lab 076 ARES VII Mission Control](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/076-mission-control.html)
- **검증**: 1440×900·390×844 1.5초 프레임 실렌더 검수, 기법 문서의 경보 상태기계 대조
- **구조**: 헤더(경과 시각·카운트다운·지구/화성 시각 토글·MASTER CAUTION 램프) 바로 아래 전폭 주의 띠 → 번호 붙은 패널
  (궤적·스트립 차트 4채널·기체 도식·12램프 부계통 행렬·승무원 카드·통신 로그).
- **상태·행동**: 평상 = 청록 램프 "All systems nominal". 이상 = 호박색 + 깜빡 삼각형 + Acknowledge, 마스터 램프·해당 타일·도식
  부위가 함께 깜빡이고 확인 뒤 고정 호박, 해소 시 평상 복귀. 타일 클릭은 Esc로 닫히는 상세 드로어.
- **시각 문법**: 띠가 흐름 안에 있어 패널을 절대 덮지 않는다. 패널 번호는 음성·문서로 지칭하는 주소 역할이다.
- **차용할 것**: 경보의 3상태(평상·미확인·확인)와 위치 고정, 경보가 관련 부품까지 함께 표시되는 연결.
- **복제하지 말 것**: 관제 장식(모서리 브래킷·주황), 모든 섹션에 번호 붙이기(주소가 필요한 운영 패널에만).

### `SP-DATA-RADAR-LOCK` — 스코프·트랙 표·잠금 판독의 3중 동기

- **분류**: data · 검증 V1
- **원천**: [miaai-lab 089 SENTINEL Radar](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/089-radar-console.html)
- **검증**: 1440×900 1.5초·3.5초 프레임에서 스윕 회전·잔광 감쇠·트랙 이동 확인
- **구조**: 좌 트랙 표, 중앙 원형 스코프(거리 링·방위 눈금·스윕), 우 잠금 판독(방위·거리·속도·최근접 시점)·신호 폭포·방위 테이프·
  이벤트 로그.
- **상태·행동**: 스코프의 점이나 표의 행(Enter/Space)을 고르면 같은 잠금 상태가 된다. 거리 범위 전환은 점·궤적을 부드럽게
  재축척한다. Esc/RELEASE로 해제.
- **시각 문법**: 휘도 감쇠가 "얼마나 최근 관측인가"를 말한다. 알 수 없는 대상만 경고색.
- **차용할 것**: 공간 뷰와 표 뷰의 선택 동기, 관측 나이를 밝기로 표현, 폭포에 과거 이력을 채워 여는 것.
- **복제하지 말 것**: 인광 녹색 CRT 연출 전체, 의미 없는 스윕 장식(정보 화면에서는 갱신 주기와 연결될 때만).

### `SP-MOTION-SPRING-TITLE` — 입자가 스프링으로 글자에 안착하는 타이틀

- **분류**: gesture/motion · 검증 V1
- **원천**: [miaai-lab 054 ELASTIC](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/054-elastic-letters.html)
- **검증**: 1440×900 로드 후 250ms(흩어진 청록 입자) · 900ms(글자로 수렴, 청록·마젠타 혼재) · 2200ms(마젠타 점묘 글자 안착,
  캡하이트·베이스라인 가이드와 글리프별 점 개수) 프레임 검수
- **구조**: 거대한 한 단어 + 타이포 가이드선 + 하단 단일 조작 독.
- **상태·행동**: 흩어진 고리에서 날아와 안착 → 유령 포인터가 한 번 훑어 스프링 반응 시연 → 사용자 조작. 움직이는 점은 청록,
  정지 점은 마젠타(속도 → 색).
- **시각 문법**: 색이 곧 속도라서 연출이 물리를 설명한다. 유휴 시 느린 호흡파로 살아 있음.
- **차용할 것**: 스플래시 문구의 수렴 연출, 속도-색 대응, 안착 뒤 정지(무한 반복 금지).
- **복제하지 말 것**: 조작 독·폭발 버튼(시작 화면은 도구가 아니다), 2초를 넘는 대기.

### `SP-MOTION-CURTAIN-INTRO` — 모노그램이 먼저 들리는 커튼 진입

- **분류**: gesture/motion · 검증 V1
- **원천**: [miaai-lab 043 Atelier Noire](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/043-fashion-lookbook.html)
- **검증**: 1440×900 로드 후 150ms(옥스블러드 막 + 흐린 모노그램) · 700ms(모노그램 사라짐) · 1600ms(본문 공개) 프레임 검수
- **구조**: 전면 단색 막 위 모노그램 → 막 2겹이 시차를 두고 clip-path inset으로 걷힘 → 본문.
- **상태·행동**: 1회성 진입. reduced-motion에서는 단축.
- **시각 문법**: 브랜드 색 한 겹이 콘텐츠 전에 한 번만 등장해 무대를 연다.
- **차용할 것**: 스플래시 → 본 화면 전환(1.5초 이내), 2겹 시차.
- **복제하지 말 것**: 매 페이지 전환마다 커튼 반복, 콘텐츠 로딩을 커튼 뒤에 숨기는 것.

### `SP-STATUS-BOOT-SEQUENCE` — 실제 점검 단계를 말하는 기동 시퀀스

- **분류**: overlay/feedback · 검증 V1
- **원천**: [miaai-lab 073 Silicon](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/073-circuit-board.html) ·
  [miaai-lab 019 HELIOS/OS](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/019-phosphor-terminal.html)
- **검증**: 073 600ms·2200ms·5000ms(OLED 부팅 로그 → 계기 전류 0.08→0.42A·온도 24→37°C·패킷 0→144 상승),
  019 700ms·2500ms·6000ms(BIOS 헤더 → 장치 검출·커널 진행 막대 91% → 로그인 배너) 프레임 검수
- **구조**: 전원 → 순차 점등 → 로그 타이핑 → 계기 수치 → 준비 완료.
- **상태·행동**: 단계마다 실제 점검 결과가 한 줄씩 추가된다. reduced-motion은 즉시 부팅.
- **시각 문법**: 연출이 곧 상태 보고다 — 늘어나는 수치와 줄이 "무엇이 준비됐는가"를 말한다.
- **차용할 것**: 기동 시 실제 연결 점검(데이터 피드·런타임·스냅샷)을 한 줄씩 보여주고, 실패 줄은 그 자리에서 사유 표시.
- **복제하지 말 것**: 가짜 로그(실제 점검이 아닌 문장), 점검이 끝났는데 연출 때문에 기다리게 하는 것.

### `SP-FEEDBACK-LOADER-SET` — 로딩·진행·완료 피드백 세트

- **분류**: overlay/feedback · 검증 V1
- **원천**: [miaai-lab 050 Loading, Beautifully](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/050-loader-atelier.html)
- **검증**: 1440×900 1.2초 프레임 검수 + 기법 문서 16종 대조
- **구조**: 4×4 무대(폰 2열), 무대마다 이름·기법·replay·copy CSS.
- **상태·행동**: Skeleton Shimmer는 블록별 위치 지연으로 한 번의 쓸기처럼 보인다. Ink Check는 원 → 체크를 스트로크로 그린다.
  Download → Done은 버튼이 원으로 접히고 진행 링(현실적 정체 구간 포함) → 초록 체크. 화면 밖 무대는 IntersectionObserver로 정지.
- **시각 문법**: 로딩 표현이 결과의 모양을 미리 보여준다(스켈레톤 = 최종 배치).
- **차용할 것**: 패널별 스켈레톤, 명령 접수 → 진행 → 완료의 3상태 버튼, 화면 밖 애니메이션 정지.
- **복제하지 말 것**: 16종을 한 제품에 섞는 것 — 제품당 로딩 1종·완료 1종으로 통일.

## Text·navigation·feedback motion — RewampUI

원본은 React + framer-motion 이고 MIT CLI·"you own the code" 로 공개된 복붙 라이브러리다. 코드 원본은
`domains/create/web/material/rewamp-ui/`(커밋 `45e2460e`), 옮길 때는 대상 스택으로 다시 쓰고 출처 한 줄을 남긴다.

### `SP-TEXT-SCRAMBLE-DECODE` — 무작위 글리프가 왼쪽부터 확정되는 해독

- **분류**: gesture/motion · 검증 V1
- **원천**: [RewampUI character-scramble-text](https://www.rewampui.com/components/character-scramble-text)
- **검증**: 클릭 뒤 60ms "PUPWKQ$R #H9JH8" → 250ms "PURRFOXO GX&MNQ" → 600ms "PURRFORM DESIKM" → 1400ms "PURRFORM DESIGN" 프레임
- **구조**: 고정폭 굵은 글자 한 줄. 문자 집합(대소문자·숫자·`@#$%&`)에서 매 프레임 무작위로 채우고, 공백은 유지.
- **상태·행동**: rAF 루프, 총 프레임 = 글자 수 × 3, 반복 i 에서 `index < i/3` 인 글자만 원문 확정(60fps 에서 초당 약 20자).
  재발화 시 이전 루프 취소.
- **시각 문법**: 고정폭이라 폭이 흔들리지 않고, 확정 경계가 왼쪽에서 오른쪽으로 읽힌다.
- **차용할 것**: 시작 화면 부제·섹션 제목의 1회 등장, 스크린리더에는 최종 문구만(`aria-label`), reduced-motion 은 즉시 최종 문구.
- **복제하지 말 것**: 숫자·가격·손익 같은 값에 쓰는 것(값이 잠깐 가짜로 보인다), 무한 반복, 가변폭 서체 적용.

### `SP-FEEDBACK-CONFIRM-SEQUENCE` — 버튼 자체가 진행 → 완료로 변하는 확인

- **분류**: overlay/feedback · 검증 V1
- **원천**: [RewampUI slide-to-confirm-button](https://www.rewampui.com/components/slide-to-confirm-button)
- **검증**: 클릭 뒤 120ms(아이콘 등장) · 500ms(점선 궤적을 남기며 이동) · 1100ms(빈 알약) · 2200ms("✓ Order Placed") 프레임
- **구조**: 알약 하나가 버튼 → 진행 트랙 → 결과 표시를 모두 소유. 별도 토스트나 모달 없음.
- **상태·행동**: `idle | sliding | trailing | done` 상태기계, 약 1s 이동(ease-in-out, 끝에서 가속), `idle` 이 아니면 재클릭 무시.
- **시각 문법**: 진행이 공간 이동으로 보이고 결과 문구가 같은 자리에서 교차 페이드된다.
- **차용할 것**: 되돌릴 수 없는 명령의 마지막 단계 — 확인 → 진행 → 영수증을 한 컨트롤 안에서, 중복 제출 차단.
- **복제하지 말 것**: 트럭·택배 같은 장식 아이콘, 진행을 시간 연출로만 보여 주는 것(실제 서버 접수·실패 상태와 결속해야 한다).

### `SP-TEXT-KINETIC-REEL` — 이전·다음이 흐리게 보이는 세로 단어 릴

- **분류**: gesture/motion · 검증 V1
- **원천**: [RewampUI kinetic-reel-text](https://www.rewampui.com/components/kinetic-reel-text)
- **검증**: 1440×900 시간대별 프레임에서 "we make [cursors→buttons→sidebars→shaders]" 교대, 위아래 단어가 흐리게 보임
- **구조**: 고정 문구 + 한 칸의 세로 릴. 현재 단어만 진하고 이전·다음은 낮은 대비로 위아래에 걸친다.
- **상태·행동**: 자동 교대 + 스크롤·스와이프로 수동 진행.
- **차용할 것**: 한 자리에서 바뀌는 상태 문구(세션 단계 등)의 방향성 있는 교대.
- **복제하지 말 것**: 숫자 값의 교대(값 비교가 어려워진다), 쉬지 않는 자동 교대.

### `SP-TEXT-VELOCITY-MARQUEE` — 속도에 결합된 흐르는 띠

- **분류**: gesture/motion · 검증 V1
- **원천**: [RewampUI velocity-marquee-text](https://www.rewampui.com/components/velocity-marquee-text)
- **검증**: 두 줄이 서로 반대 방향으로 흐르는 프레임 4장, 드래그 가속 안내 문구 확인
- **구조**: 두 줄 이상 무한 띠, 줄마다 방향이 다르다.
- **상태·행동**: 기본 속도 + 스크롤·드래그 속도를 더해 흐름 가속, 입력이 멈추면 기본 속도로 감쇠.
- **차용할 것**: 티커·테이프의 끊김 없는 무한 띠, hover 시 정지, 입력 속도 결합(선택).
- **복제하지 말 것**: 읽어야 하는 정보를 빠른 띠에만 두는 것(같은 값의 정지 화면 정본이 있어야 한다), 초대형 장식 글자.

### `SP-NAV-LIQUID-UNDERLINE` — 손글씨형 밑줄이 그려지는 hover

- **분류**: navigation · 검증 V1
- **원천**: [RewampUI liquid-underline-navbar](https://www.rewampui.com/components/liquid-underline-navbar)
- **검증**: hover 뒤 60ms(부분) → 220ms(완성된 물결 밑줄) 프레임
- **구조**: 대문자 메뉴 라벨 + 라벨 아래 SVG 경로 밑줄.
- **상태·행동**: hover 에서 경로가 그려지고(stroke-dashoffset) 벗어나면 되돌아간다.
- **차용할 것**: 브랜드 표면의 가로 메뉴 hover. 선택 상태는 별도 지속 표시(밑줄은 의도 표시일 뿐).
- **복제하지 말 것**: 운영 도구의 밀집 탭(빠른 전환에는 `SP-NAV-SHARED-TABS` 가 맞다), 키보드 포커스를 hover 연출로 대체.

## 다음 수집 규칙

- Inspora 전체 API 접근이 회복되면 cursor가 끝날 때까지 목록을 수집하고, 각 media를 직접
  확인한 뒤에만 V1로 승격합니다.
- 신규 표본은 `surface/box`, `tool/workspace`, `widget/control`, `navigation`, `form`, `data`,
  `overlay/feedback`, `gesture/motion` 중 하나로 분류합니다.
- 각 항목은 원천·검증·구조·상태·시각 문법·차용할 것·복제하지 말 것 필드를 모두 채웁니다.
- 중복된 외형이 아니라 새로운 topology·state choreography·feedback model을 추가할 때만
  카탈로그를 늘립니다.
