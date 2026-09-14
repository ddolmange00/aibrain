반투명·글라스는 스타일이 아니라 **재질(material)** 입니다. 조작 층과 콘텐츠를 갈라 위계를 만드는 도구이지
카드 장식이 아닙니다. 이 문서는 쓸 곳 · 웹 CSS 계약 · 한국 핀테크 위계를 정합니다.

깊이·vibrancy·scroll edge 같은 일반 원리는 [apple-design §12](../../apple-design/SKILL.md#12-materials--depth--translucency-conveys-hierarchy)
에 있으니 중복하지 않습니다.

---

## 1. 어디에 쓰는가 — 층(layer)으로 판정한다

Apple HIG는 Liquid Glass를 **탐색·조작 층**(탭바·사이드바·툴바)으로 규정합니다. 콘텐츠는 그 아래로 비쳐 지나갑니다.

- **써도 되는 곳**: 떠 있는 상·하단 바, 툴바, 사이드바, 팝오버·메뉴, 미디어 위 컨트롤.
- **쓰면 안 되는 곳**: 콘텐츠 층 — 앱 배경, 본문 카드, 테이블 행, 폼 패널. 원문: *"Don't use Liquid Glass in
  the content layer."* 위계가 아니라 혼란이 됩니다. 콘텐츠 층 분리는 불투명 배경·경계선으로 합니다.
  예외는 조작 중 일시적으로 뜨는 요소(슬라이더·토글의 활성 상태)뿐입니다.
- **양**: *"Use Liquid Glass effects sparingly."* 커스텀 컨트롤에 남발하면 콘텐츠에서 주의를 뺏습니다.
  이 스킬의 상한은 **한 화면에 글라스 표면 3개 이하**.

## 2. 두 변형 — regular / clear

| 변형 | 언제 | 성질 |
| --- | --- | --- |
| `regular` | 글자가 많은 표면(알림·사이드바·팝오버), 배경이 가독성을 해칠 때 | 배경을 흐리고 **광도를 조정**해 전경 가독성을 지킨다. 시스템 기본 |
| `clear` | 사진·영상 등 **시각적으로 풍부한 배경** 위 컨트롤 | 투명도가 매우 높다. 배경이 밝으면 뒤에 **35% 불투명도의 어두운 디밍 레이어**를 깐다(충분히 어두우면 불필요) |

두 변형 다 시스템 설정(투명도 줄이기·대비 높이기)에 따라 외형이 바뀝니다 — 디자인이 견뎌야 합니다.

## 3. 웹 CSS 계약

`backdrop-filter`는 **요소 뒤 영역**에 효과를 주므로 요소 배경이 반투명해야 보입니다(Baseline 2024).

```css
.glass-bar {
  background: rgb(255 255 255 / 0.60);           /* 반투명 배경 필수 */
  backdrop-filter: blur(20px) saturate(180%);    /* 스킬 기본값: blur 12~24px */
  border-top: 1px solid rgb(255 255 255 / 0.40); /* 빛이 맺히는 밝은 상단 1px */
}
@supports not (backdrop-filter: blur(1px)) {     /* 미지원 → 불투명 */
  .glass-bar { background: rgb(255 255 255 / 0.96); }
}
@media (prefers-reduced-transparency: reduce) {  /* 투명 줄이기 → 블러 해제 */
  .glass-bar { backdrop-filter: none; background: var(--surface); }
}
```

- **글라스 위 글자는 vibrancy로.** 흐린 회색 금지 — 더 진한 잉크 + 한 단계 굵은 weight + 약간의 letter-spacing.
  색은 불투명 레이어에 얹고 반투명 전경에 얹지 않습니다.
- **글라스 위에 글라스 금지.** 반투명이 겹치면 가독성이 무너집니다.
- **폴백 두 겹 다.** `prefers-reduced-transparency`는 지원이 넓지 않으므로(MDN: limited availability)
  불투명 기본값이 이미 읽혀야 합니다.
- **성능**: 블러 12~24px, 면적은 바·패널까지. 전체 화면 블러·`will-change` 남발 금지. 스크롤 중 블러 반경을
  애니메이션하지 않습니다.

## 4. 등장 모션 — materialize

opacity만 페이드하면 종이로 보입니다. **blur + scale을 함께** 움직여 재질이 맺히게 합니다.

- 스킬 기본값 120~220ms, ease-out 계열. `blur(0 → 20px)` + `scale(0.98 → 1)` + opacity 동시.
- `prefers-reduced-motion: reduce`면 즉시 최종 상태(블러 완성·scale 1).

## 5. 한국 핀테크 위계 — 토스·카카오뱅크

토스 이후 한국 핀테크 UI는 **큰 타이포 · 한 화면 한 행동 · 금융 용어 없는 카피**로 요약됩니다.

- **큰 글자 위계**: 한 화면에 제목 1개, 핵심 숫자 1개. 나머지는 보조 등급.
- **한 화면 한 행동**: 주 버튼 1개. 부 행동은 텍스트 링크나 다음 단계로.
- **카피**: 사용자가 쓰는 말로. 법률 용어는 필요한 곳에만.
- **긴 텍스트를 전제한다**: TDS는 4자 이하를 가정했다가 5자 이상이 절반 넘음을 확인하고 폭 보장·텍스트 크기·
  min/max width 기준을 다시 잡았습니다. 컴포넌트는 긴 한국어 문자열에서 먼저 검증합니다.
- **눌림 마이크로 인터랙션**: 누른 자리에서 가볍게. 스킬 기본값 `scale(0.97)` 100ms.
- **떠 있는 요소는 가볍게**: TDS 메뉴는 배경 블러 + 밝은 외곽선으로 "유리 같은" 가벼움을 냈습니다(§3과 같은 처방).
- **상태는 색 + 글자로.** 색만으로 말하지 않습니다. 여백 리듬 스킬 기본값 24 / 32.

## 6. 업무용(밀도 높은 데스크톱)으로 옮길 때

- 모서리 **6~10px 유지**. 소비자 앱의 16px 이상 라운드·큰 카드 격자는 안 가져옵니다.
- 행 밀도 유지. "한 행동"은 화면 분해가 아니라 **주 행동 강조**로만 옮깁니다.
- 큰 숫자 위계는 대시보드 헤더 1곳까지. 테이블 셀엔 큰 타이포 금지.
- 글라스는 툴바·사이드바·커맨드 팔레트에만. 데이터 테이블 영역은 불투명.

## 7. 체크리스트

- [ ] 글라스가 붙은 요소가 전부 탐색·조작 층인가(콘텐츠 카드·본문 배경에 블러 0건).
- [ ] 한 화면의 글라스 표면 ≤ 3.
- [ ] 반투명 표면이 다른 반투명 표면 위에 겹치지 않는다.
- [ ] 글라스 위 텍스트 대비 4.5:1 이상(17pt 이하 기준, 18pt·bold는 3:1).
- [ ] 사진·영상 위 clear 계열이면 밝은 배경에 35% 디밍 레이어가 있다.
- [ ] `@supports not (backdrop-filter)` 폴백이 불투명 배경으로 읽힌다.
- [ ] `prefers-reduced-transparency: reduce`에서 블러가 꺼지고 대비가 유지된다.
- [ ] 등장 모션이 blur+scale 동시, reduced-motion에서 즉시 최종 상태다.
- [ ] 블러 12~24px, 전체 화면 블러가 없다.
- [ ] 한 화면에 제목 1 · 핵심 숫자 1 · 주 버튼 1이 지켜진다.

## 참고 카탈로그 항목

`catalog.mjs search --query "glass material translucent toolbar"` 결과 중 근거 등급이 있는 항목:

- `inspora:3-6` — Liquid glass (evidence=primary-page+media-linked, CT-MATERIAL-TACTILE)
- `ui-ux-pro-max:styles-csv-14` — Liquid Glass (evidence=source-code, CT-MATERIAL-TACTILE)
- `ui-ux-pro-max:styles-csv-55` — Spatial UI / VisionOS (evidence=source-code, CT-MATERIAL-TACTILE, CT-MOTION-GESTURE)

## Sources

2026-09-15 직접 열어 확인한 것만.

- Apple HIG Materials — https://developer.apple.com/design/human-interface-guidelines/materials
  (콘텐츠 층 금지, sparingly, regular/clear, 35% 디밍, 투명도·대비 설정 대응)
- Apple Liquid Glass 개요 — https://developer.apple.com/documentation/technologyoverviews/liquid-glass
- Apple HIG Accessibility — https://developer.apple.com/design/human-interface-guidelines/accessibility
  (WCAG AA 4.5:1 / 18pt·bold 3:1)
- MDN `backdrop-filter` — https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter (Baseline 2024)
- MDN `prefers-reduced-transparency` — https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency
- 토스 TDS 문서 — https://tossmini-docs.toss.im/tds-mobile/
- 토스 기술블로그, 메뉴 컴포넌트 개선 — https://toss.tech/article/toss-design-system
  (5자 이상 긴 단어 대응, 블러 + 밝은 외곽선의 "유리 같은" 팝업, 누름 인터랙션, 접근성)
- oh-my-design Korean Fintech(2차) — https://oh-my-design.kr/collections/korean-fintech

**미확인**: 카카오뱅크 1차 디자인/브랜드 출처 — `kakaobank.com/brand` 404, `tech.kakaobank.com`에 디자인 지침 없음.
한국 핀테크 규칙은 **토스 TDS 1차 출처와 위 공개 비교글 기준**입니다. "스킬 기본값" 수치(블러 12~24px,
120~220ms, scale 0.97, 여백 24/32, 글라스 ≤3)는 인용이 아니라 이 스킬이 정한 값입니다.
