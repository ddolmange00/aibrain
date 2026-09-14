# UI 시각·상호작용 기초

## 1. 위계는 크기가 아니라 신호의 합

시각적 중요도는 크기·대비·위치·여백·반복의 상호작용으로 만듭니다. 이는 정량 공식이
아닙니다. 한 화면에 강한 신호가 많으면 우선순위가 흐려집니다.

- 1차 행동: 위치와 대비 중 2개로 강조합니다. 크기·색·그림자·모션을 모두 쓰지 않습니다.
- 2차 행동: 형태는 유지하되 대비를 낮춥니다.
- 보조 정보: 읽을 수 있는 대비를 유지하며 크기·위치·weight로 후퇴시킵니다.
- 위험 행동: 브랜드 primary와 분리된 semantic danger를 쓰고 이름을 구체적으로 씁니다.

## 2. Gestalt를 CSS보다 먼저 사용

| 원리 | UI 적용 | 흔한 실패 |
| --- | --- | --- |
| proximity | 관련 라벨·입력·오류를 한 간격군으로 묶음 | border로만 그룹을 표현 |
| similarity | 같은 행동은 같은 형태와 상태 모델 사용 | 같은 색 버튼이 다른 일을 함 |
| common region | 공간만으로 관계가 모호한 그룹·독립 객체·조작 범위를 surface로 묶음 | 모든 텍스트를 카드화 |
| continuation | 열·기준선·숫자 자리로 스캔 경로 생성 | 제각각인 아이콘·액션 폭 |
| figure/ground | modal·popover·sticky chrome의 층을 명확히 함 | blur와 shadow가 겹쳐 층이 모호함 |
| closure | 로고·일러스트처럼 지각이 보완 가능한 곳에 제한 | 데이터·상태 표시를 암시만 함 |

## 3. 간격과 레이아웃

- spacing token은 4px 기반의 제한된 단계로 두되, 모든 곳을 8px 동일 간격으로 만들지
  않습니다. 내부 결속 < 같은 그룹 간격 < 섹션 전환 간격의 3단 리듬을 만듭니다.
- 긴 본문은 약 65–75ch, 작업 UI는 과업에 필요한 밀도를 우선합니다.
- 1차원 정렬은 Flexbox, 행과 열의 관계가 함께 중요할 때 Grid를 씁니다.
- component breakpoint가 page breakpoint와 다르면 container query를 우선합니다.
- 고정·sticky 요소가 content, anchor target, keyboard focus를 가리지 않도록 scroll padding과
  content inset을 함께 설계합니다.

```css
:root {
  --space-1: .25rem;
  --space-2: .5rem;
  --space-3: .75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
}

.cluster { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.stack { display: flex; flex-direction: column; gap: var(--space-6); }
.prose { max-inline-size: 70ch; }
```

## 4. 타이포그래피

- 역할은 display, heading, body, label, data, code 정도로 제한하고 size·line-height·weight를
  묶은 토큰으로 관리합니다.
- 큰 제목은 tight leading과 약한 negative tracking, 작은 본문은 충분한 leading과 0에
  가까운 tracking을 씁니다. 하나의 `letter-spacing`을 모든 크기에 적용하지 않습니다.
- 숫자 열·실시간 값·가격 비교는 `font-variant-numeric: tabular-nums`를 씁니다.
- 본문을 muted gray로 만들어 위계를 해결하지 않습니다. 읽기 대비를 먼저 지킵니다.
- 사용자 글자 확대에서 컨테이너가 고정 높이로 잘리지 않게 합니다.

```css
.display { font-size: clamp(2.25rem, 7vw, 5.5rem); line-height: .98;
  letter-spacing: -.035em; text-wrap: balance; }
.body { font-size: 1rem; line-height: 1.6; text-wrap: pretty; }
.data { font-variant-numeric: tabular-nums slashed-zero; }
```

## 5. 색과 토큰

색상 값은 세 층으로 나눕니다.

1. primitive: `blue-600`, `gray-950`
2. semantic: `text-primary`, `surface-raised`, `border-subtle`, `status-danger`
3. component: `button-primary-bg`, 필요한 경우에만

컴포넌트가 primitive를 직접 쓰면 theme와 브랜드 변경이 새어 나갑니다. semantic token을
기본 계약으로 합니다. 상태는 색 하나가 아니라 icon/label/shape 중 하나를 함께 씁니다.

- WCAG 2.2 AA 기준: 보통 텍스트 4.5:1, 큰 텍스트와 의미 있는 비텍스트 UI 3:1.
- dark mode는 색을 반전하는 작업이 아니라 표면·경계·상태 대비를 다시 측정하는 작업입니다.
- OKLCH는 perceptual ramp를 만들기 좋지만 실제 sRGB fallback과 대비를 검사합니다.
- 순수 red/green만으로 성공·실패를 나누지 않습니다.

## 6. 표면·경계·깊이

surface의 근거는 다음처럼 설명할 수 있어야 합니다. 해당 조건은 카드 생성 의무가
아니며, 정렬·간격·타이포·구분선으로 충분한지 먼저 비교합니다.

- 독립적으로 선택·이동·반복되는 객체
- 배경과 다른 상호작용 층(popover, dialog, toolbar)
- 별도 상태·권한·수명주기를 가진 영역
- 주변과 혼동되기 쉬운 관련 정보의 그룹 또는 우선 확인해야 할 경고

공간만으로 충분하면 카드·선·그림자를 삭제합니다. elevation scale은 base, sticky,
popover, modal 정도의 의미 단계로 관리하고 임의의 `z-index: 9999`를 쓰지 않습니다.

모서리를 각지게 바꿔도 정보 관계는 바뀌지 않습니다. 경계를 없앨 때는 입력 범위,
선택·포커스·오류의 식별성이 유지되는지 확인합니다. 얇은 장식선과 제어 요소를
식별하는 필수 경계는 대비 요구가 다릅니다. 제품별 절차는 [product](../product.md#layout),
채택·반례는 [09-10 조사](sources.md#2026-09-10--정보-관계와-경계의-사용)를 참조합니다.

## 7. 아이콘과 이미지

- 프로젝트 한 층에서는 한 icon family와 stroke weight를 유지합니다.
- 텍스트가 있는 장식 아이콘은 접근성 트리에서 숨깁니다.
- icon-only control은 accessible name, tooltip이 아니라 고정 hit area와 focus state가 필요합니다.
- 실제 제품·사람·장소가 핵심이면 generic illustration보다 실제 자산을 우선합니다.
- 이미지 crop은 focal point와 `object-position`까지 토큰 또는 데이터로 보존합니다.

## 8. 모션

모션은 네 목적 중 하나를 가져야 합니다: **인과, 공간, 상태, 연속성**.

| 상황 | 기본 선택 |
| --- | --- |
| hover/고빈도 control | 80–150ms, color/opacity 중심 |
| popover/menu | 짧은 ease-out, trigger origin |
| modal/sheet | backdrop와 panel 분리, 진입보다 이탈이 빠름 |
| drag/flick | 현재 presentation value와 release velocity를 받는 spring |
| layout 변화 | 측정값 또는 FLIP/shared layout; height `auto` 맹목 tween 금지 |
| reduced motion | slide/parallax를 crossfade·즉시 전환으로 대체 |

사용자가 애니메이션 중 다시 조작할 수 있어야 하며 입력을 잠그지 않습니다. `transform`과
`opacity`를 우선하고 filter/blur는 작은 면적에서 성능을 실제 측정합니다.

## 9. 밀도와 반응형

반응형은 desktop을 축소하는 일이 아니라 과업 우선순위를 재배열하는 일입니다.

- compact: 장식·보조 메타를 줄이고 주 행동을 유지합니다.
- regular: 비교·상세를 나란히 보여 줍니다.
- spacious: 빈 공간을 늘리기보다 동시 비교와 고정 문맥을 확장합니다.
- 표는 모바일에서 무조건 카드로 바꾸지 않습니다. 핵심 열 고정, 수평 스크롤, column
  chooser, detail disclosure 중 과업에 맞는 방법을 선택합니다.

## 10. 디자인 시스템 계약

컴포넌트는 screenshot이 아니라 다음 계약으로 문서화합니다.

- anatomy: slot과 필수/선택 영역
- variants와 size
- states: default, hover, focus-visible, pressed, selected, disabled, loading, error
- content rules와 최대/최소 길이
- keyboard와 focus 이동
- responsive behavior
- token dependencies
- semantic HTML/ARIA
- test examples와 금지 조합

이 계약이 없으면 AI는 같은 이름의 컴포넌트를 매번 다른 방식으로 재발명합니다.
