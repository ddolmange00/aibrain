# Frontend Atlas agent contract

에이전트는 대표님이 승인 컬렉션의 Atlas ID를 지정하면 기억이나 제목만으로 구현하지 않습니다. 외부 catalog 항목은 자동으로 승인 컬렉션에 승격하지 않습니다.

1. 저장소 루트에서 `npm --prefix apps/uiux-archive run get -- <ID>`로 규격 JSON을 읽습니다.
2. `spec.useWhen`, `avoidWhen`, `dimensions`, `states`, `motion`, `keyboard`, `responsive`, `accessibility`, `tokens`를 구현 계약으로 사용합니다.
3. 실제 표면은 대상 제품의 토큰과 콘텐츠로 다시 구성합니다. `sourceRefs`의 원본 표면을 복제하지 않습니다.
4. 독립 HTML이 필요하면 `npm --prefix apps/uiux-archive run get -- <ID> --html`을 사용합니다.
5. 구현 후 지정 ID, 차용한 계약, 달리 적용한 토큰, 실행한 viewport·keyboard·reduced-motion 검증을 결과에 기록합니다.

서버가 실행 중이면 `GET /api/example/<ID>`와 `GET /examples/<ID>.html`도 같은 승인 정본을 반환합니다. 승인되지 않은 외부 catalog 항목은 설명 근거일 뿐 복사 가능한 내부 구현본으로 취급하지 않습니다.
