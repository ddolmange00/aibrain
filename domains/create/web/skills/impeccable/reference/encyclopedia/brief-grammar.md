# 디테일 설계 문법 — AI티 없는 화면 브리프 쓰는 법

> **근거**: Claude Opus 5.5가 만든 단일 HTML 100편 모음([miaai-lab](https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/),
> 2026-09-23 전수 수집)의 **원본 프롬프트 100개 전량**, 편마다 붙은 결과 설명·시각 기법·상호작용 문서,
> 첫 프레임 썸네일 37장, 헤드리스 Chrome 실렌더 7편의 시간대별 프레임(1440×900·390×844).
> **성격**: 그 페이지들을 베끼는 법이 아니라, **짧은 브리프로 구체적이고 고유한 결과를 끌어내는 문법**이다.
> 스타일 금지 규칙은 [SKILL.md](../../SKILL.md)·[anti-ai.md](anti-ai.md)가 우선한다.

## 0. 실측 요약

| 측정 (100편) | 값 |
| --- | --- |
| 브리프 길이 | 132–176 단어, 중앙 154.5 — **길이가 아니라 명사·수치 밀도로 구체화한다** |
| 팔레트를 hex로 지정 | 98편, 편당 중앙 4색, 3색 이상 83편 |
| 따옴표 콘셉트 이름으로 시작 (`Build "…"`) | 92편 |
| 서체 스택·숫자 규칙 지정 | 95편 |
| 입력별 상호작용 명시 | 94편 |
| 실제 원리·정확한 데이터(물리식·알고리즘·실측 사실) | 54편 (키워드 매칭 근사) |
| 반응형을 브리프에 따로 적음 | 39편 — 나머지는 공통 계약(§2)이 보장 |
| 공통 요구 블록 | 100편 모두 **같은 10조**를 붙였다 — 품질 바닥은 브리프가 아니라 공통 계약이 맡는다 |

제작 공정(저장소 README): 편마다 개별 브리프 → 20개 에이전트가 5편씩 **템플릿·생성기 없이** 직접 작성 →
1440×900·390×844 헤드리스 스크린샷으로 검수 → 자동 게이트(콘솔 오류 0, 외부 요청 0, 390px 가로 넘침 0,
HTML 구조 검사). 좋은 결과는 브리프 한 장이 아니라 **브리프 + 공통 계약 + 스크린샷 검수**의 합이다.

## 1. 브리프 12칸 — 이 순서로 한 문단에 쓴다

| # | 칸 | 쓰는 법 | 원문 예 | AI 평균 문장 (쓰지 않는다) |
| --- | --- | --- | --- | --- |
| 1 | 이름·장르 | 동사 + "따옴표 이름 — 부제" + 장르 명사 | `Build "QUANTA Terminal", a dark, premium trading dashboard` · `Create "Selene — Tide & Moon Clock", a poetic instrument` | "모던한 대시보드" |
| 2 | 계보·재질 앵커 | 전통·장인·물성 하나를 지정 | "in the tradition of Beck and Vignelli diagrams" · "NASA-punk" · "18th-century brass instrument" | "깔끔하고 세련된 스타일" |
| 3 | 팔레트 = 역할 + hex | 바탕·면·잉크·의미색·강조(1색)를 **역할 이름**으로 | "Near-black ground (#0b0e11), panel surfaces #12161c, gains #16c784, losses #ea3943, gold accent #f0b90b, hairline borders" · "a single accent colour reserved for the key clue" | "파란색 계열 포인트" |
| 4 | 서체 = 스택 + 역할 | 폴백까지 적은 스택, 표시/본문/숫자 역할 분리 | `"Iowan Old Style", "Palatino Linotype", Palatino, "P052", Georgia, serif` · "tabular numerals, monospace for prices" | "가독성 좋은 폰트" |
| 5 | 배치 = 위치어 | 상단/좌/중앙/우/하단 행, 무엇이 무엇 옆 | "a scrolling ticker tape at the top; a main candlestick chart …; a live order book (left)" | "카드 그리드 레이아웃" |
| 6 | 진짜 원리 | 데이터 모델·계산·실측 사실을 명시 | "random walk with volatility clustering" · "Dijkstra on the station graph" · "synodic month ≈ 29.53059 days" | "그럴듯한 샘플 데이터" |
| 7 | 동사 달린 부품 | 모든 부품에 상태 변화 하나 | "depth bars that flicker as orders update" · "comms log whose messages arrive after a one-way light-time delay" | "주문창, 차트, 목록" |
| 8 | 입력별 상호작용 | 포인터·휠·키·터치를 각각 | "drag to pan (with inertia), wheel/pinch zoom around the cursor, double-click to recentre" | "인터랙티브하게" |
| 9 | 시그니처 1–2개 | 콘셉트에서 나온 순간 하나 | "a click triggers a lightning flash that lights the whole skyline" | 모든 요소에 hover 효과 |
| 10 | 모바일 = 재구성 | 내용에 맞는 다른 배치 | "panels reflow into tabs on mobile" · "window above, fireplace below" | "반응형으로" |
| 11 | 정직 라벨 | 허구·시뮬레이션·근사·출처 불일치를 화면에 | "labelled 'Simulated market'" · "illustrative, not for navigation" · "'approx.' — sources vary" | 가짜 수치를 실데이터처럼 |
| 12 | 성능 제약 | 구현 방식 한 줄 | "pooled particles" · "typed arrays, batched paths" · "progressive render, Web Worker from an inline Blob" | (없음) |

칸 1–2가 **세계**를, 3–5가 **표면**을, 6–8이 **행동**을, 9–12가 **완성도**를 고정한다. 칸 하나가 비면 모델은 그 칸을
훈련 데이터 평균으로 채운다 — 그것이 AI티의 정체다.

## 2. 공통 품질 바닥 — 브리프마다 다시 쓰지 않는다

100편 공통 10조를 제품 UI용으로 옮긴 것. 프로젝트 공통 계약(DESIGN.md·화면 명세 머리말)에 한 번 두고 브리프는 차이만 쓴다.

1. 의미 있는 HTML, 고유 id, 컨트롤마다 label/aria, 동작 버튼은 `<button type="button">`.
2. 360px 폰–대형 데스크톱에서 가로 스크롤 0. 캔버스는 컨테이너·devicePixelRatio(최대 2)에 맞추고 resize 때 재배치.
3. 콘솔 오류 0, 저장소 접근은 try/catch.
4. 움직임은 rAF + transform/opacity, 숨은 탭에서 정지, `prefers-reduced-motion` 대체 경로.
5. 포인터 이벤트(마우스·터치 동일), 보이는 `:focus-visible`, 필요한 곳 키보드.
6. 소리는 사용자 제스처 뒤에만, 보이는 음소거 토글.
7. **첫 프레임이 이미 완성된 화면**일 것 — 상호작용 전·데이터 도착 전 상태도 설계 대상.
8. 원본 카피(lorem 금지), 사실은 정확하게, 허구는 허구라고 표시.
9. **세트 안에서 서로 구별될 것** — 콘셉트·배치·팔레트·서체·모션 5축 중 최소 3축이 다르게. 같은 제품의
   페이지끼리는 반대로 토큰은 공유하고 **질문과 배치**로 구별한다.

## 3. 디테일 사다리 — 뭉뚱그린 말을 구현 계약으로

| 뭉뚱그린 말 | 한 단계 | 구현 계약 (원본 기법 문서에서) | 출처 |
| --- | --- | --- | --- |
| 캔들 차트 | 캔버스 캔들 + 거래량 + 이동평균 | DPR 캔버스, 심지 픽셀 스냅, nice-number 가격 격자, 마지막가 점선 + 축 태그 + 맥박 점, 뷰 전환 시 y범위 easing, 십자선 OHLC 카드 | ML-060 |
| 호가창 | 누적 깊이 막대 | 행을 미리 만들어 제자리 갱신, 깊이 폭 easing, 바뀐 수량만 깜빡임, 스프레드 행에 방향 화살표 | ML-060 |
| 실시간 가격 | 변화 시 배경 플래시 | 애니메이션 클래스 두 개를 교대로 걸어 재발화(레이아웃 thrash 없음), reduced-motion에서 플래시 제거 | ML-060 |
| 경고 배너 | 헤더 아래 고정 주의 띠 | 레이아웃의 일부라 패널을 덮지 않음. 평상 = 청록 램프 "All systems nominal", 이상 = 호박색 + 깜빡 삼각형 + 확인 버튼, 확인 뒤 고정 호박색, 해소 시 복귀 | ML-076 |
| 실시간 라인 | 스크롤 스트립 차트 | 10Hz 링버퍼 + 서브샘플 보간, 움직이는 시간 격자, 한계선 점선, 한계 초과 시 선 색 전환 | ML-076 |
| 클릭하면 상세 | 잠금 레티클 + 판독 | 레티클이 예측 위치를 추적, 판독에 방위·거리·속도·최근접 시점, Esc 해제, 표 행 Enter와 같은 동작 | ML-089 |
| 로딩 스피너 | 스켈레톤 | 블록별 위치 지연을 준 **한 번의 쓸기**, 화면 밖 무대는 IntersectionObserver로 정지, 완료는 스트로크로 그려지는 체크 | ML-050 |
| 스플래시 | 부팅 시퀀스 | 스위치 → 전원 LED → 순차 점등 → 로그 타이핑 → 계기 수치 상승. reduced-motion은 즉시 부팅 | ML-073 · ML-019 |
| 로고 애니메이션 | 입자가 글자로 모임 | 글리프를 오프스크린 캔버스에 그려 육각 격자로 샘플, 점마다 스프링(Float32Array, 반암시 2 substep), 속도 7구간 색 bin마다 경로 1개, 유휴 시 호흡파 | ML-054 |
| 페이지 진입 | 커튼 와이프 | clip-path inset 2겹 시차 와이프, 모노그램이 먼저 들림, reduced-motion 단축 | ML-043 |
| 모달 상세 | 표 빈틈 안의 상세 패널 | `contain: strict` 그리드 아이템이라 행을 밀지 않음, 선택 범주 색이 배경 광·행/열 라벨을 물들임 | ML-028 |
| 카테고리 필터 | 범례 = 토글 | 비구성원 흐림·채도 제거, 구성원 외곽 발광, 범례 hover 미리보기, `aria-pressed` | ML-028 · ML-036 |
| 진행 단계 | 노선도 | 45°/90° 격자, 같은 폴리라인이 그림과 이동을 함께 구동, 선 hover 시 나머지 흐림, 역 카드에 라이브 카운트다운 | ML-036 |
| 달력 | 12주 히트맵 | 명시적 13열 그리드(요일 라벨 + 12주), 완료 여부가 아니라 연속 길이로 음영, 오늘 링, 방향키 커서 | ML-046 |
| 이벤트 목록 | 드래그 가로 타임라인 | 구간별 선형 시각-위치 사상과 간격 라벨("+70 yrs"), 가까운 카드 들어올림, FLIP으로 카드 → 상세 확장, 포커스 트랩 | ML-063 |
| 카운트업 | 굴러가는 자릿수 | 아래 자리가 9를 지날 때 위 자리가 굴러감, 정지 시 정수에 안착 | ML-047 |
| 툴팁 주석 | 번호 핀 + 리더선 | 패널 앵커와 대상 특징점을 매 프레임 SVG 리더선으로 연결 | ML-052 |
| hover 미리보기 | 커서 렌즈 | 160×160 실시간 소형 렌더, 가장자리에서 뒤집힘, 터치에서는 도킹 | ML-042 |

## 4. 첫 프레임과 유휴 상태

- 데이터 도착 전에도 최종 배치와 같은 치수의 골격을 그린다. 빈 화면·점프 레이아웃 금지.
- 이력 패널은 열자마자 비어 보이지 않게 **실제 과거 데이터**로 채워 연다(ML-089 waterfall). 가짜 채움 금지.
- 진입 연출은 짧고 건너뛸 수 있게, 그리고 **실제 경보를 가리지 않게** 둔다(ML-076은 첫 이상을 평온한 첫 프레임 뒤에
  올렸다 — 제품에서는 경보를 늦추는 게 아니라 연출이 경보를 덮지 않게 하는 것으로 옮긴다).
- 정보 화면의 "살아 있음"은 장식 호흡이 아니라 **데이터 신선도 표시**(맥박 점·as-of 시각)로 낸다.

## 5. 공정 — 만든 뒤 반드시 본다

1. 12칸 브리프 → 2. 구현 → 3. 1440×900·390×844 헤드리스 스크린샷 → 4. 스크린샷 비평: 고른 참조의 **역할**이
   실제로 보이는가, 5축 구별이 되는가 → 5. 자동 게이트: 콘솔 오류 0 · 허용 외 네트워크 0 · 390px 가로 넘침 0 ·
   구조 검사 → 6. 모션은 시간대별 프레임(예: 250/900/2200ms)으로 확인한다. 한 장짜리 스크린샷은 모션을 증명하지 못한다.

## 6. 대표님 취향 프로필 (전 프로젝트 기본값)

출처: stockbot 데스크 V108 대표님 피드백 39항(2026-09-23), [design-grammar.md](../../../../design-grammar.md)
대표님 지시, 프로젝트 메모리(해설 카드·프론트 투영·성능 원칙). 프로젝트 DESIGN.md가 다르게 정하면 그쪽이 우선한다.

| 축 | 기본값 | 출처 |
| --- | --- | --- |
| 글자 크기 | 작은 글자 금지. 본문 15–16px, 표 14px 이상, 보조 12px 이상 | V108 #1 · #22 |
| 폭 | 한쪽 몰림·과한 빈 여백 금지, 가로 넘침 0 | V108 #2 · #3 |
| 정보 순서 | 해석 먼저, 원자료는 접어서 뒤로 — "무엇 → 핵심 변화 → 의미 → 방향·리스크" | V108 #8 · #10 |
| 해설 문장 | 고정 템플릿 금지. 원문을 읽고 뽑은 내용만 | 데스크 해설 카드 지시(2026-08-26) |
| 값의 출처 | 화면은 백엔드 정본의 읽기 전용 투영. 없는 값은 지어내지 말고 "계약 공백"으로 표시 | 프론트 투영 지시(2026-09-21) |
| 중복 | 같은 정보는 정본 화면 한 곳. 다른 화면은 1–2줄 요약 + 이동 | V108 #27 · #28 |
| radius | 콘텐츠 상자 12 / 8 / 4, pill은 조작·계량 전용, 큰 상자도 radius를 키우지 않음 | design-grammar §2-2 "너무 둥근 건 어색하다" |
| 굵기 | 700은 화면당 2곳, 600은 객체 이름만, 얇게 보이는 1순위는 명도 | design-grammar §4-3 "글자 크기보다 얇게" |
| 성능 | 렉은 땜질이 아니라 원인(전송량·렌더 구조) 제거로 해결하고 수치로 증명 | V108 #14 · #15, 성능 > 간편 원칙 |
| 연출 | "와" 하는 순간 1–2개는 환영(예: 앱 시작 문구를 ML-054처럼). 건너뛰기·reduced-motion 필수 | 2026-09-23 대표님 예시 |
| 금융 색 관례 | 한국 관례 상승 = 빨강, 하락 = 파랑. 해외 레퍼런스의 초록/빨강을 그대로 옮기지 않는다 | 한국 시장 관례(금융 화면 한정) |
| 재질 | 어두운 테마여도 글래스는 기능층(헤더·드로어·명령 팔레트)만, 콘텐츠층 금지 | [materials.md](../materials.md) |

## 7. 참조를 쓰는 법 — 역할 하나만 빌린다

[catalog.md](catalog.md)·[specimens.md](specimens.md)와 같은 규칙이다. 참조마다 **한 역할**(topology·state choreography·
motion·material 중 하나)만 빌리고, brief에 `ML-NNN → 빌린 역할 → 구체 요소/상태 → 복제하지 않는 표면`을 적는다.
색·radius·서체·카피는 프로젝트 토큰으로 다시 만든다. 원본은 전부 허구 데이터 쇼케이스이므로 **데이터 의미는 절대
빌리지 않는다**.

## 8. 참조 색인 — miaai-lab 100선 중 제품 UI에 쓸 만한 것

주소 = `https://miaai-lab.github.io/Claude-Opus-5.5-100-HTML-Files/<파일>`. 검증 `F` = 시간대별 실렌더 프레임 확인
(specimens.md에 표본 등록), `T` = 첫 프레임 썸네일 + 원본 프롬프트·기법 문서 확인.

| ID | 파일 | 검증 | 빌릴 역할 | 쓸 곳 |
| --- | --- | --- | --- | --- |
| ML-060 | 060-trading-terminal.html | F | 고밀도 6패널 작업면, 폰에서 탭 바 1패널 | 트레이딩·운영 대시보드 |
| ML-076 | 076-mission-control.html | F | 고정 주의 띠, 마스터 경보 램프, 부계통 램프 행렬, 스트립 차트 | 운영 상태·헬스 화면 |
| ML-089 | 089-radar-console.html | F | 대상 잠금 + 판독, 트랙 표 ↔ 스코프 동기, 이벤트 로그 | 후보 탐색·감시 |
| ML-054 | 054-elastic-letters.html | F | 입자 → 글자 수렴 타이틀 | 앱 시작 화면 |
| ML-043 | 043-fashion-lookbook.html | F | 2겹 커튼 와이프 진입 | 스플래시 → 본 화면 전환 |
| ML-073 | 073-circuit-board.html | F | 부팅 순차 점등 + 계기 수치 상승, 연결 경로 강조 | 부팅·시스템 토폴로지 |
| ML-019 | 019-phosphor-terminal.html | F | POST 로그 → 진행 막대 → 로그인 배너 | 부팅 점검·명령 콘솔 |
| ML-050 | 050-loader-atelier.html | F | 스켈레톤 한 번 쓸기, 그려지는 체크, 진행 → 완료 버튼 | 로딩·완료 피드백 |
| ML-068 | 068-bento-portfolio.html | T | 이름 붙인 grid-areas로 4 → 2 → 1열 재배치, 타일 → 전체 화면 shared-element 전환 | 홈·요약 보드 |
| ML-028 | 028-periodic-table.html | T | 표 빈틈 안 상세 패널, 범례 필터, 로빙 tabindex | 섹터·범주 타일 보드 |
| ML-036 | 036-transit-map.html | T | 노선도형 흐름, 선 강조·나머지 흐림, 서비스 상태 판 | 단계 파이프라인 |
| ML-046 | 046-habit-garden.html | T | 12주 히트맵, 링 차트, 요일 막대 | 일별 성과 달력 |
| ML-063 | 063-history-of-flight.html | T | 드래그 가로 타임라인, 카드 → 상세 FLIP | 이벤트·공시 타임라인 |
| ML-044 | 044-tide-moon-clock.html | T | 24시간 다이얼 + ±30일 시간 스크러버 | 세션 시계·복기 날짜 이동 |
| ML-091 | 091-alpenglow-day-cycle.html | T | 구간 색이 칠해진 시간 슬라이더 트랙 | 장중 리플레이 스크러버 |
| ML-017 | 017-pendulum-wave.html | T | 패턴 구간이 표시된 60초 타임라인 + 계기 판독 | 리플레이 구간 표시 |
| ML-012 | 012-nimbus-weather.html | T | 장면 변수로 전체 UI 재착색, 극세선 대형 숫자, NOW 표지 24시간 차트 | 상태 기반 테마·요약 수치 |
| ML-042 | 042-fractal-explorer.html | T | 모서리 눈금 극세선 패널, 커서 렌즈, 썸네일 북마크 | 지도·캔버스 탐색 |
| ML-052 | 052-dna-helix.html | T | 번호 핀 + 리더선 주석 패널 | 차트 이벤트 주석 |
| ML-047 | 047-solar-system-scale.html | T | 굴러가는 자릿수 오도미터 | 핵심 수치 변화 |
| ML-022 | 022-deep-sea-descent.html | T | 비례 트랙이 있는 수직 게이지 | 가격 사다리(손절–진입–목표) |
| ML-088 | 088-hourglass-timer.html | T | 눈금 다이얼 + 진행 호 + 대형 숫자 | 만료·마감 카운트다운 |
| ML-058 | 058-memphis-fest.html | T | 플립 숫자 카운트다운(장식 스타일은 빼고) | 장 시작까지 |
| ML-009 | 009-constellation-mapper.html | T | 두 점 연결 금선, 이름 붙은 도형, 목록 패널 | 관계 그래프 표현 |
| ML-020 | 020-rivers-of-the-world.html | T | 폭 = 크기인 흐름 리본, 정렬 토글 | 자금 흐름·비중 비교 |
| ML-079 | 079-pulsar-ridges.html | T | 가림 처리된 능선 적층 | 분포의 시간 변화 |
| ML-083 | 083-dot-globe.html | T | 점 행렬 지구 + 대권 호 + 옆 통계 패널 | 글로벌 세션 개관 |
| ML-100 | 100-organic-wave-lab.html | T | 탐침과 판독 창을 잇는 점선 리드 | 십자선 ↔ 판독 연결 |
| ML-056 | 056-architectural-blueprint.html | T | 표제란(프로젝트·축척·시트·개정 이력) | 버전·명세 카드 |
| ML-001 | 001-aurora-glass.html | T | 미끄러지는 선택 pill(글래스 장식은 빼고) | 2–3개 보기 토글 |
| ML-081 | 081-glitch-portfolio.html | T | 모든 효과를 한 번에 가라앉히는 "stabilize" 스위치 | 모션 줄이기 토글 |
| ML-077 | 077-noir-story.html | T | 전부 무채색, 핵심 단서 하나만 색 | 강조 색 절제 원칙 |

## 8-b. 참조 색인 — RewampUI (코드 원본 보관)

복붙용 React + framer-motion 컴포넌트 75종([rewampui.com](https://www.rewampui.com), 배포 CLI MIT · README "you own the code").
원본 코드·프롬프트·등록 파일 전체 = `domains/create/web/material/rewamp-ui/`(커밋 `45e2460e`, 출처·라이선스 = 그 폴더 `SOURCE.md`).
옮길 때는 대상 스택으로 다시 쓰고 파일 머리에 출처 한 줄. 검증 `F` = 실렌더 클릭·hover 프레임 확인(specimens.md 표본), `T` = 원본 코드·프롬프트 확인.

| ID | 원본 | 검증 | 빌릴 역할 | 쓸 곳 |
| --- | --- | --- | --- | --- |
| RW-SCRAMBLE | character-scramble-text | F | 무작위 글리프가 왼쪽부터 확정되는 1회 해독 | 시작 화면 부제·섹션 제목(값에는 금지) |
| RW-CONFIRM | slide-to-confirm-button | F | 확인 → 진행 → 결과를 한 컨트롤에서, 진행 중 재클릭 무시 | 되돌릴 수 없는 명령의 마지막 단계 |
| RW-MORPH-TAB | morphing-tab-navbar | F | 공유 선택 알약(`layoutId`, spring 420/30) | 서브탭·세그먼트 |
| RW-MORPH-SEARCH | morph-search-capsule | F | 캡슐이 입력창으로 펼쳐지는 모핑 | 전역 검색 → 명령 팔레트 |
| RW-VELOCITY-MARQUEE | velocity-marquee-text | F | 드래그·스크롤 속도에 결합된 무한 띠(spring 400/50) | 티커 테이프(정지 정본 병행) |
| RW-KINETIC-REEL | kinetic-reel-text | F | 이전·다음이 흐린 세로 단어 릴 | 한 자리 상태 문구 교대 |
| RW-LIQUID-UNDERLINE | liquid-underline-navbar | F | hover 에 그려지는 밑줄 | 브랜드 표면 가로 메뉴 |
| RW-SPOTLIGHT-GRID | spotlight-grid | F | 커서 근처 격자만 밝아짐 | 대형 캔버스·빈 화면 배경 |
| RW-SKELETON | skeleton | T | 브랜드색 그라디언트 쉬머 스윕(CSS, 약 1.5s) + 컴포넌트별 자리 고정 스켈레톤(레이아웃 이동 0) | 패널 로딩 |
| RW-SPLIT-REVEAL | split-text-reveal · word-by-word-text | T | 글자(간격 0.06s·0.8s·흐림 해제)·단어(간격 0.12s·0.6s) 단위 순차 등장 | 온보딩·큰 제목 |
| RW-THEME | theme-toggle · day-night-sky-toggle | T | 두 상태 사이 연속 모핑(하늘 장면 900~1200ms, 누름 0.94, 동작 줄이기 설정 존중) | 테마 스위치 |
| RW-FOLDER-TAB | folder-tab-card | T | 비대칭 폴더 탭 모양으로 잘린 카드(SVG 윤곽) + 원형 화살표 버튼 | 분류·지표 묶음 카드 |
| RW-ELASTIC-GRID | elastic-line-grid | T | 커서에 늘어났다 돌아오는 격자(spring 0.05), Canvas 2D + rAF · 애니메이션 중 React 상태 갱신 0 | 배경 연출·성능 기법 참고 |
| RW-ASCII-MATRIX | ascii-matrix-hover | T | 흐린 문자 격자 위에 커서 원형 마스크 층만 발광, 반경 3칸 문자 교체 · 주의: mousemove 마다 격자 전체 재렌더 | 배경 연출(옮길 때 Canvas 로) |
| RW-ORBS | fluid-morph-orb · marbled-fluid-orb · particle-dot-orb · particle-morph-orb · wireframe-ring-orb | T | three.js 3D 오브(분류 ai-ui) | AI·시스템 상태 표시 |

두 가지 운영 방식도 배운다. ① **컴포넌트마다 자기 브리프를 동봉**한다(`promptContent` · `componentPrompts.js`):
`Visual Identity(hex) → Baseline State → Interaction(스프링 수치·반경 px·주기) → Responsive → Performance → Tech Stack → Dependencies`
라벨 목록형 — §1 12칸 문단형과 같은 정보를 표로 쪼갠 형태라, 워커에게 컴포넌트 한 개를 맡길 때 쓴다.
② **에이전트 규칙 파일**(`src/Agent.md`): 서체·색 토큰을 모든 에이전트가 따르게 강제(색은 CSS 변수로만, 브랜드색은 포인트로만,
컴포넌트별 font-family 금지, 대체 서체로 조용히 바꾸지 말고 표시) — 여러 워커가 같은 표면을 만들 때 프로젝트마다 한 장 둔다.

## 8-c. 참조 색인 — 영감 갤러리 4곳 + 전환 라이브러리 (2026-09-23 수집)

출처 목록: X @Manixh02 "Useful websites for Vibe coders"(2026-09-23, 대표님 전달). 다섯 곳을 헤드리스 Chrome(1440×900)으로 열어 본 것만 적는다. 작품은 각 작성자의 것이다 — 원리만 빌리고 복제하지 않는다.

| 곳 | 무엇 | 언제 여나 | 라이선스·주의 |
|---|---|---|---|
| [godly.design](https://godly.design) | 웹·앱·UI 작품 갤러리. 왼쪽 레일이 부위별 분류(Websites·Tools·Apps·App Icons·Logos·OG Images·**Hero·CTA·Footer**·Posts), 카드는 영상 미리보기 + 종류 칩(Post·Website·Logo·OG Image) + 작성자 | 히어로·CTA·푸터·OG 이미지·앱 아이콘 같은 **특정 부위를 설계하기 직전** — 그 분류부터 연다 | 작품별 저작권은 각 작성자 |
| [deck.gallery](https://deck.gallery) | 기업 덱 갤러리 — 브랜드 가이드라인·리포트·피치·세일즈·포트폴리오·전략(Linear·Zapier·Strava·Discord·Nike·IKEA·OpenAI 등). Decks/Slides 전환, 검색·필터 | 덱·리포트·브랜드 가이드·온보딩의 **표지와 데이터 리포트 레이아웃** | 각 사 자료 — 참고만 |
| [animos.app](https://animos.app) | 디자인 쇼케이스용 모션 템플릿 편집기(베타). 3D·원근 템플릿(Showcase Stream·Card Totem·Film Strip·Orbit Carousel)에 이미지·영상을 넣고 브라우저에서 MP4 로 내보냄 | 완성한 화면을 소개 영상·SNS 용으로 보여줄 때 | 가입형 서비스. 제품 UI 안에 쓰는 도구가 아니다 |
| [backgrounds.supply](https://backgrounds.supply) | 배경 1,273장·29 컬렉션(그라디언트·오로라·ASCII·포털·애니메이션 등), 49달러 1회 구매. Freebies·Gradient Lab 페이지 있음 | 브랜드 표면(스플래시·마케팅·발표 표지)의 배경 | 유료. 상업 사용 가능, **단독 재배포 금지**. 사기 전엔 무료 목록만 |
| [transitions.dev](https://transitions.dev) | 웹앱 필수 전환 32종(스킬 문서 기준) + 에이전트 스킬(`npx skills add Jakubantalik/transitions.dev` — 명령 reveal·review·apply·refine) + 모션 토큰 척도 | 드롭다운·모달·툴팁·토스트·탭·스켈레톤·숫자 교체 등 **제품 크롬의 전환 값**을 정할 때 | 전환은 개인·상업 무제한 사용·수정 가능, **라이브러리 자체 재배포 금지**(terms). CLI·Refine 도구는 MIT. 토큰·규칙은 [animate.motion-grammar.md](../animate.motion-grammar.md) §2·§4 에 옮겨 적었다(값은 저장소 CSS 로 확인 — 데모 프레임 캡처는 실패) |

화면에서 직접 보고 배운 감각:

1. **표지는 한 문장** (deck.gallery) — 덱 표지 수십 장의 공통점: 큰 활자 문장 하나 + 모서리의 아주 작은 메타(제작·날짜·버전) + 2색과 중성 하나 + 제목과 메타의 극단적 크기 대비. OpenAI 가이드라인 표지는 검은 면에 작은 세리프 제목·로고·버전 표기가 전부다. 편집용 규칙선, 오른쪽 가장자리의 색 탭 구분자(바인더처럼)도 반복된다.
2. **산세리프 제목 속 한 단어만 이탤릭 세리프** (backgrounds.supply "Jaw-dropping *backgrounds* for your projects") — 강조를 굵기·색이 아니라 서체 전환으로 준다. 제목 하나에 한 단어만.
3. **어두운 엔터프라이즈 = 세리프 제목 + 촘촘한 데이터 표** (godly 의 Paradigm) — 진지한 데이터 제품이라는 인상을 장식 그래픽이 아니라 실제 표의 밀도로 만든다.
4. **단어 단위 흐림 걷힘** (animos 스크롤 문단 · transitions.dev streaming text) — 큰 문단의 끝 단어들이 흐림 속에서 선명해지며 들어온다. 값·표에는 쓰지 않는다.
5. **부위별로 찾는다** (godly 분류) — "좋은 사이트"를 통째로 보지 말고 지금 만드는 부위(히어로·CTA·푸터·OG)만 모아 본다.
6. **떠 있는 알약 내비** (backgrounds.supply · deck.gallery) — 어두운 반투명 알약 안에 메뉴, 오른쪽 끝에 흰 주 CTA 알약 + 반투명 보조 알약. 주 CTA 는 화면에 하나.
7. **알약 안 마키** (deck.gallery 가입 버튼) — 버튼 안에서 같은 문구가 흐른다. 한 화면 한 곳, 가입·구매처럼 주목이 필요한 버튼에만.
8. **스크롤 위치 눈금** (backgrounds.supply) — 왼쪽 가장자리의 짧은 가로 눈금 + 상단의 가는 진행선. 긴 랜딩에서 위치를 조용히 알린다.
9. **데모 카드 문법** (transitions.dev) — 회색 무대 + 가운데 대상 + 무대 하단 "Animate" 알약 + 아래 제목·한 줄 설명 + 복사 버튼, 위쪽 필터 칩(All·Essential·AI Agents·Effects·Texts·Pro). 컴포넌트 카탈로그·스타일가이드 페이지의 기본형.
10. **에이전트 상태 표시** (godly 의 "Agent thinking…" 변형 4종 · transitions.dev thinking states) — 작은 움직이는 글리프 + 상태 문구 + 보조 줄. 문구가 쉬머하다 다음 문구로 교체(유지 2,000ms · 교체 150ms).

## 9. 브리프 템플릿 (한국어)

```text
[만들어] "〈이름 — 부제〉", 〈장르 명사〉. 〈계보·재질 앵커 1개〉.
팔레트: 바탕 〈hex〉, 면 〈hex〉, 잉크 〈hex〉, 〈의미색 역할〉 〈hex〉, 강조 〈hex〉(1색, 〈무엇에만〉).
서체: 표시 〈스택〉, 본문 〈스택〉, 숫자 〈tabular·mono 규칙〉.
배치: 상단 〈…〉; 좌 〈…〉; 중앙 〈…〉; 우 〈…〉; 하단 〈…〉.
원리: 〈데이터 모델·계산·출처〉. 정직 라벨: 〈시뮬레이션·근사·미확보 표시〉.
부품: 〈부품〉 — 〈상태 변화〉; 〈부품〉 — 〈상태 변화〉.
상호작용: 포인터 〈…〉, 휠 〈…〉, 키 〈…〉, 터치 〈…〉.
시그니처: 〈콘셉트에서 나온 한 순간〉.
모바일: 〈재구성 방식〉.
성능: 〈구현 제약〉.
참조: ML-〈NNN〉 → 〈빌린 역할〉 / ML-〈NNN〉 → 〈빌린 역할〉. 복제하지 않는 것: 〈…〉.
```

적용 예 (트레이딩 데스크 운영 패널):

```text
"운용 상태 띠", 헤더 바로 아래 고정되는 주의 표시줄. 관제실 annunciator 계보.
팔레트: 바탕 #0b1220, 면 #111a2b, 잉크 #dfe6f2, 주의 #f2b544, 위험 #ef5a5a, 정상 램프 #3ccfc0(램프에만).
서체: 본문 Pretendard 15px, 수치 tabular-nums, 코드·시각 JetBrains Mono.
배치: 좌 램프 + 상태 문장, 중앙 모드 배지(SHADOW)·세션, 우 데이터 신선도 as-of + 확인 버튼.
원리: heartbeat 나이·kill·진입 정지·주문 능력은 상태 API가 준 값 그대로. 없는 값은 "계약 공백".
부품: 램프 — 정상 청록/주의 호박/위험 적색 깜빡(확인 뒤 고정); 신선도 점 — as-of가 기준 초과면 호박.
상호작용: 띠 클릭 = 원인 드로어, Enter 동일, Esc 닫기.
시그니처: 없음(운영 부품은 조용해야 한다).
모바일: 두 줄로 접고 확인 버튼 전폭.
성능: 상태 델타만 반영, 띠 전체 재렌더 금지.
참조: ML-076 → 레이아웃 일부인 고정 주의 띠와 확인 상태기계. 복제하지 않는 것: NASA-punk 주황, 모서리 브래킷.
```
