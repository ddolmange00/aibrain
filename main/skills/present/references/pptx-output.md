# present — .pptx 산출 경로와 시각 QA 루프 (§4)

> [`../SKILL.md`](../SKILL.md) 의 참조 파일 — 2026-09-13 루트 라우터화로 **원문 그대로 이동**(내용 삭제 0). 새 팁은 이 파일의 해당 절에 머지(중복이면 기존 절 업그레이드·출처 접붙이기). 루트는 판정·절차 골격·포인터만.

## 4. 산출 경로 (.pptx 실물까지 — 시각 QA 루프 필수)
**품질을 가르는 열쇠 = 렌더→검수→수정 시각 피드백 루프의 반복**(AutoPresent·PreGenie 연구 교차 일치 — 코드 생성이 이미지 생성 압도, 시각 검수 반복이 품질을 끌어올림).
- **표준 파이프라인**: 아웃라인 → 상세 확장 → 렌더 → **자동 QA 게이트**(뷰포트 오버플로·레이아웃 다양성·불릿 밀도 체크 후 **실패 슬라이드만 재생성**) → 수렴. 완료 게이트 **자기채점 3축 = Content**(내용 정확·밀도)·**Design**(시각)·**Coherence**(세로논리·일관성) (PPTAgent PPTEval, EMNLP 2025 peer-reviewed).

| 산출물 | 경로 |
|---|---|
| **.pptx 파일**(기본) | **`anthropic-skills:pptx` 스킬 호출** — pptxgenjs 생성→`validate.py` 파일 검증→슬라이드 이미지 렌더→시각 QA(오버플로·겹침·정렬)→수정. **.pptx 실산출 시 이 루프 생략 = 미완료**(아웃라인·고스트덱만 요청받았으면 §1 타이틀 테스트가 QA를 대신). |
| 텍스트 위주·버전관리 덱 | Marp(`marp deck.md --pptx` — 단 PPTX export는 이미지 기반, 편집 가능 pptx 필요하면 부적합) |
| 데이터·차트 대량 자동화 | python-pptx(+dataviz 페어링) — 레이아웃에서 생성·placeholder는 idx로·차트는 네이티브 |
| 개발자 기술 덱(웹) | Slidev · **reveal.js**(HTML 프레젠테이션 표준·Auto-Animate·PDF export, MIT 71k★) · HTML 덱은 백지 대신 **beautiful-html-templates**(34종+AGENTS.md 매뉴얼: index.json 매칭→clone→치환, MIT 3.6k★)에서 골라 치환 · artifact-design 연계 |
| 빠른 AI 초안 | Presenton(셀프호스트 우선) / Gamma(⚠️export lock) — AI 후 export 확인 |

- **한글 폰트 함정(필수)**: python-pptx `font.name`은 라틴(`a:latin`)만 설정 — 한글은 `a:ea` 태그 지배라 기본 폰트로 남는다. `<a:ea typeface>` XML 주입 또는 `pptx-ea-font` 사용. 폰트는 수신 머신에 없으면 조용히 대체됨 → safe 폰트 스택으로 방어.
- **사전 린터 사고방식**: 경계 밖 배치·텍스트 오버플로는 무경고로 조용히 깨진다 — 렌더 이미지 검수 전에 "완료" 선언 금지. **코드 가드**: ①좌표는 전부 레이아웃 상수에서(리터럴 좌표 0개) ②autofit은 `fit_text`(measure→shrink)로 하되 **최소 크기를 타입스케일 바닥(본문 24pt)에서 캡** — 그 밑이면 텍스트를 잘라야 할 신호 ③렌더 전 텍스트 폭·높이 실측 vs 박스 비교해 초과 시 빌드 실패(assert). python-pptx `MSO_AUTO_SIZE=NONE`은 조용히 박스를 넘으니 금지.
- 도구 상세·라이선스 = [domains/create/slides](../../../../domains/create/slides/README.md) (SSOT).
