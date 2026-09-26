# AIBRAIN Frontend Atlas Design

## Theme

밝은 작업실을 기본으로 하고, 검은 제어 레일과 선명한 코발트 선택색을 사용합니다. 따뜻한 베이지나 장식용 글래스 대신 흰 캔버스, 잉크색 텍스트, 실제 코드와 데이터가 화면 재료가 됩니다.

## Typography

Windows와 macOS에서 즉시 로드되는 `Segoe UI Variable`, `Apple SD Gothic Neo`, `system-ui` 단일 계열을 사용합니다. 본문은 1rem 이상, 데이터와 ID는 tabular numeric과 monospace fallback을 사용합니다.

- 타입 램프: caption `0.75rem`, metadata `0.875rem`, body `1rem`, subheading `1.125rem`, heading `1.5rem`, display `2rem`
- 굵기 역할: regular `400`, semibold `600`, bold `700`
- 작은 보조 텍스트도 배경 대비 `4.5:1` 이상을 유지합니다.

## Layout

상단 전역 검색과 모드 전환, 왼쪽 비주얼 카테고리 레일, 중앙 실제 미디어 그리드가 기본 구조입니다. 항목을 선택하면 미디어·ID·계약 상세가 열리고, 연결된 구현은 별도 HTML Lab에서 stage와 inspector로 검수합니다. 좁은 화면에서는 레일을 수평 목록으로 바꾸고 비주얼 그리드는 2열을 유지합니다.

- spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px`
- z-index scale: rail `8`, header `10`, skip-link `20`, toast `30`
- 실제 미디어 그리드가 첫 화면이고 HTML stage는 선택 후 들어가는 2차 작업면입니다.
- desktop HTML stage는 inspector 내용 길이에 영향받지 않으며, inspector만 독립 스크롤합니다.
- 모든 주요 조작점은 최소 `44px`을 유지합니다.

## Motion

선택·상태·공간 연속성에만 120–240ms ease-out을 사용합니다. 미리보기 안의 모션은 중단 가능해야 하며 reduced motion에서는 위치 이동을 제거합니다.

## Evidence states

- `indexed`: 출처와 메타데이터만 확인하며 가짜 시각 프리뷰를 만들지 않음
- `media-linked`: 신뢰된 출처의 실제 이미지·영상을 직접 표시
- `visual-reviewed`: 실제 이미지·영상을 사람이 직접 검수
- `implemented`: AIBRAIN이 독립 HTML로 구현하고 규격을 검증
