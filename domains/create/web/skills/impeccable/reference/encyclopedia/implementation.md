# UI 구현 계약

디자인을 구현한다는 것은 screenshot과 비슷하게 만드는 일이 아니라 **의미·행동·상태·
입력 방식·실패 회복**을 코드로 보존하는 일입니다.

## 1. 구현 순서

1. 사용자 과업과 data contract를 씁니다.
2. native HTML로 가능한 의미구조를 먼저 만듭니다.
3. component state machine과 focus 이동을 정의합니다.
4. 기존 token·primitive로 시각화합니다.
5. responsive·long copy·loading/error를 채웁니다.
6. motion은 정적 상태가 완성된 뒤 인과가 필요한 변화에만 붙입니다.
7. 자동 검사와 keyboard/zoom/screen reader 수동 검사를 함께 합니다.

## 2. Native-first 의사결정

| 필요 | 먼저 쓸 것 | custom 구현이 필요한 경우 |
| --- | --- | --- |
| 페이지 이동 | `<a href>` | client routing이어도 실제 href 유지 |
| action | `<button>` | 모양만 custom; div click 금지 |
| 입력 | `<input>`, `<select>`, `<textarea>` | native가 요구 행동을 못 할 때만 combobox 등 |
| modal | `<dialog>` 또는 검증된 primitive | focus/inert/browser 차이를 감당할 때 |
| disclosure | `<details><summary>` | animation·상태 제어가 제품 요구일 때 |
| progress | `<progress>` | 복합 시각화에도 accessible value 병행 |
| popover | Popover API/검증된 primitive | positioning·portal 요구가 더 복잡할 때 |
| table | `<table>` | interactive grid가 정말 필요할 때만 ARIA grid |

ARIA는 native semantic을 대체하지 않습니다. role을 붙였다고 keyboard behavior가 생기지
않습니다.

## 3. 컴포넌트 명세 템플릿

```md
### ComponentName
- Purpose / not for:
- Anatomy: required slots, optional slots
- Props: variants, sizes, controlled/uncontrolled state
- States: default, hover, focus-visible, pressed, selected, disabled,
  loading, success, error, empty
- Content: label grammar, min/max/overflow behavior
- Keyboard: Tab, arrows, Enter/Space, Escape, Home/End
- Focus: entry, movement, close/delete return target
- Responsive: compact/regular/wide behavior
- Semantics: element/role/name/description/live region
- Tokens: semantic dependencies only
- Tests: behavior + axe + visual states
```

`Button` 하나라도 loading 중 accessible name이 바뀌는지, width가 뛰는지, disabled와
`aria-disabled` 중 무엇인지가 정의되어야 재사용 가능한 컴포넌트입니다.

## 4. 상태 모델

화면마다 최소 다음 상태를 표로 만듭니다.

| 상태 | 사용자에게 보일 것 | 가능한 행동 | 포커스/announcement |
| --- | --- | --- | --- |
| initial | 과업과 첫 action | 시작·취소 | 첫 heading/field 자연 진입 |
| loading | 무엇을 기다리는지 | cancel/retry 필요 여부 | 반복 announce 금지 |
| partial | 받은 데이터+부족한 범위 | 계속·새로고침 | 빠진 영역 설명 |
| success | 결과와 다음 행동 | view/undo/continue | status는 focus 강탈 안 함 |
| empty | 원인별 0건 | create/clear filter | empty와 error 구분 |
| error | 실패 원인·영향·복구 | retry/edit/back | field 또는 error summary focus |
| offline | last sync와 제한 | retry/work offline | 연결 회복 announce |
| forbidden | 필요한 권한·담당자 | request/back | 존재 여부 노출 정책 고려 |

boolean `isLoading`, `hasError`만 늘리기보다 유효한 상태 조합을 discriminated union이나
state machine으로 제한합니다.

```ts
type ViewState<T> =
  | { kind: 'idle' }
  | { kind: 'loading'; previous?: T }
  | { kind: 'ready'; data: T; stale?: boolean }
  | { kind: 'empty'; reason: 'new' | 'filtered' }
  | { kind: 'error'; message: string; recoverable: boolean };
```

## 5. Focus와 keyboard

- DOM 순서가 기본 reading/focus order입니다. CSS `order`로 의미 순서를 뒤집지 않습니다.
- `Tab`은 component 사이, arrow key는 tabs/menu/tree/grid 같은 composite 내부에서 씁니다.
- focus ring을 제거하지 않습니다. custom이면 배경과 최소 3:1이며 가리지 않습니다.
- dialog가 닫히면 trigger로, 삭제된 row라면 논리적인 다음 row/action으로 보냅니다.
- route 변경 뒤 main heading 또는 main container로 focus를 이동할지는 routing framework와
  screen reader 경험을 실제 검증합니다.
- shortcut은 visible path를 대체하지 않고 input/textarea/contenteditable에서는 충돌을
  피합니다.

## 6. Dialog·popover·overlay

### Dialog

- visible title과 programmatic label을 연결합니다.
- 열릴 때 목적에 맞는 첫 focus를 선택합니다. 파괴 확인은 safe action이 기본입니다.
- modal이면 배경을 모든 사용자에게 inert 처리하고 Tab을 내부에 유지합니다.
- Escape·닫기·취소를 제공하고 닫힌 뒤 focus를 복귀시킵니다.
- mobile에서 내용이 길면 full-screen route/drawer가 더 나은지 검토합니다.

### Popover/tooltip

- trigger와 공간적으로 연결하고 viewport collision 시 위치를 뒤집습니다.
- tooltip은 interactive content를 담지 않으며 hover와 focus 둘 다에서 열립니다.
- popover는 outside click과 Escape를 지원하되 내부 선택이 끝나기 전 성급히 닫지 않습니다.
- portal 때문에 reading order·label association이 깨지지 않는지 검사합니다.

## 7. Form

- label은 위에 두는 것을 기본으로 하되 주소·날짜처럼 묶인 필드는 fieldset/legend로 관계를
  먼저 표현합니다.
- 필요한 시점 전에 format과 제약을 설명합니다. 오류 뒤에 처음 알려주지 않습니다.
- typing 중 매 keystroke를 벌주지 않습니다. 명백한 format은 blur, 교차 field 검증은 submit
  시점이 안전합니다.
- 여러 오류는 상단 summary에서 field link를 제공하고 각 field에도 inline error를 둡니다.
- submit 실패 시 입력을 지우지 않고 가능한 값을 보존합니다.
- destructive/expensive submit은 double-submit 방지와 idempotency를 서버 계약까지 봅니다.

```html
<div>
  <label for="email">업무용 이메일</label>
  <p id="email-hint">영수증을 받을 주소입니다.</p>
  <input id="email" name="email" type="email" autocomplete="email"
         aria-describedby="email-hint email-error">
  <p id="email-error" role="alert">@ 뒤의 도메인을 확인해 주세요.</p>
</div>
```

## 8. 비동기 feedback

- optimistic UI는 실패 시 rollback·재시도·충돌 처리까지 있을 때만 씁니다.
- toast는 저장 결과의 유일한 기록이 될 수 없습니다. object 상태와 history에도 반영합니다.
- background refresh는 사용자가 편집 중인 값을 덮지 않습니다.
- skeleton은 실제 content box와 같은 크기여야 layout shift를 막습니다.
- status message는 `role="status"`, 긴급 오류만 `role="alert"`를 제한적으로 씁니다.

## 9. Data table과 dashboard

- KPI에는 값만 아니라 단위, 기간, 비교 기준, 갱신 시각, drill-down을 둡니다.
- table 숫자는 우측 정렬·tabular nums, text는 좌측 정렬합니다.
- sort button은 header 안에 두고 방향을 `aria-sort`로 전달합니다.
- filter는 현재 적용 상태·결과 수·clear path를 보여 주고 URL 또는 saved view로 재현합니다.
- 대량 데이터는 pagination/virtualization을 선택하되 browser find, export, AT, focus 유지 비용을
  함께 평가합니다.
- monitoring은 색·flash만 쓰지 말고 label·icon·history를 남깁니다.

## 10. Responsive와 확대

- 320px CSS viewport와 200% text/zoom에서 horizontal page scroll과 가려진 control이 없어야 합니다.
- breakpoint는 기기명이 아니라 content가 깨지는 지점에서 정합니다.
- mobile에서 column을 숨기면 사용자가 그 정보에 접근할 detail path가 있어야 합니다.
- fixed bottom action은 safe-area inset과 scroll content padding을 함께 둡니다.
- touch target은 플랫폼 기준을 따르고 작은 glyph의 hit area를 확장합니다.

```css
.fixed-actions {
  padding-bottom: calc(1rem + env(safe-area-inset-bottom));
}
.scroll-region {
  scroll-padding-block: var(--sticky-header-height) 2rem;
  padding-bottom: calc(var(--fixed-actions-height) + 2rem);
}
```

## 11. Motion과 성능

- enter는 ease-out, exit는 더 짧게. gesture는 release velocity를 spring에 넘깁니다.
- animation 중 pointer input을 막지 않고 현재 presentation value에서 retarget합니다.
- `transform`/`opacity` 우선. layout/property animation은 DevTools로 frame cost를 측정합니다.
- scroll listener는 passive/rAF 또는 CSS scroll-driven animation을 검토합니다.
- `prefers-reduced-motion`에서 content가 사라지거나 기능이 없어지지 않습니다.
- animation 시작 전에도 핵심 content가 보이는 progressive enhancement 구조로 만듭니다.

## 12. 테스트 피라미드

1. **정적**: typecheck, lint, semantic query, axe.
2. **behavior**: keyboard sequence, focus entry/return, validation, state transition.
3. **responsive/i18n**: 320/390/768/1024/1440, 200% zoom, long locale, RTL과 mixed-direction input.
4. **visual**: light/dark/high contrast/reduced motion/loading/error screenshot.
5. **수동 AT**: screen reader name/role/state, live updates, reading order.
6. **실사용**: 대표 과업 성공률·시간·오류·회복.

자동 axe 통과는 의미·카피·focus 이동이 좋다는 증거가 아닙니다. 반대로 screenshot만
예쁘다고 keyboard와 screen reader contract가 성립하지도 않습니다.

## 출시 전 명령 예시

프로젝트에 실제 존재하는 script를 확인한 뒤 해당 명령만 실행합니다.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

그 다음 브라우저에서 keyboard-only, reduced motion, 200% zoom, narrow viewport를 직접
확인하고, 실행하지 못한 항목은 `미검증`으로 남깁니다.
