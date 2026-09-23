# UI/UX 백과사전 라우터

이 문서는 `impeccable`이 화면을 만들거나 평가할 때 필요한 지식만 골라 읽게 하는
진입점입니다. 예쁜 샘플을 복제하는 자료가 아니라 **상황 → 사용자 과업 → 패턴 →
상태 → 구현 → 검증**을 연결하는 의사결정 사전입니다.

## 먼저 판정할 것

1. 사용자가 지금 달성하려는 한 가지 결과는 무엇인가?
2. 사용 빈도는 일회성·간헐적·고빈도 중 무엇인가?
3. 실수 비용과 되돌릴 수 있는 정도는 어느 수준인가?
4. 정보량과 사용자의 숙련도는 어느 수준인가?
5. 주 입력은 터치·포인터·키보드·보조기술 중 무엇인가?
6. 성공·빈 상태·로딩·부분 성공·오류·권한 없음·오프라인 상태가 모두 정의됐는가?

이 여섯 가지가 정해지지 않으면 스타일을 고르지 않습니다. 화면 카테고리만 보고
`SaaS=베이지`, `금융=남색`, `AI=보라 그라디언트`처럼 매핑하는 것은 설계가 아니라
훈련 데이터의 평균을 재생하는 일입니다.

## 상황별 읽기

| 작업 | 반드시 읽을 문서 | 얻어야 하는 결과 |
| --- | --- | --- |
| 새 페이지·기능 설계, 리디자인, vague한 “예쁘게” | [anti-ai.md](encyclopedia/anti-ai.md) + [foundations.md](encyclopedia/foundations.md) + [catalog.md](encyclopedia/catalog.md) + [specimens.md](encyclopedia/specimens.md) | 최신 live 근거, 검색된 item/계약, 고유한 장면 문장, 역할별 차용/비복제 계약 |
| 결과가 generic·AI-looking, positive reference가 없음 | [anti-ai.md](encyclopedia/anti-ai.md) + [catalog.md](encyclopedia/catalog.md) + [specimens.md](encyclopedia/specimens.md) | 자동반사 제거뿐 아니라 여러 원천의 실제 topology·state·motion 기준 선택 |
| 최신 디자인·트렌드·reference 확인 | [catalog.md](encyclopedia/catalog.md) | 등록 소스 live probe 2개+구현 근거 1개, `LIVE-*` 또는 catalog ID, 날짜/정렬 근거 |
| 컴포넌트 이름·대안·선택 | [patterns.md](encyclopedia/patterns.md) | 정확한 패턴명, 쓸 때/피할 때, 구현 계약 |
| 위젯·카드·타일 안의 구성, 카드로 나눌지 행으로 합칠지, 0·결측 표시, 배지·정렬 | [patterns.md](encyclopedia/patterns.md#위젯-구성-문법--한-위젯-안에서-지키는-규칙) + [anti-ai.md](encyclopedia/anti-ai.md#위젯-수준-ai티-체크리스트) | 슬롯 상한, 분리/병합 판정, 데이터 표현 임계값, 위젯 수준 AI티 W1~W18 |
| 실제 HTML/CSS/React 구현 | [implementation.md](encyclopedia/implementation.md) | 의미구조, 상태 모델, 키보드·포커스, 반응형, 검증 |
| UX 조사·IA·플로우·테스트 | [process.md](encyclopedia/process.md) | 질문에 맞는 방법, 표본, 증거와 종료 조건 |
| 다국어·RTL·글로벌 form·포용성 | [internationalization.md](encyclopedia/internationalization.md) | locale·direction·사람 데이터·기능적 다양성 계약 |
| 근거·좋아요 원천·추가 사례 | [sources.md](encyclopedia/sources.md) | 출처 등급, 주장 상태, 탐색용 링크 |
| 반투명·글라스·재질·블러·플로팅 바·툴바 요청, 애플/토스/카카오뱅크 참조 요청 | [materials.md](materials.md) | 글라스를 쓸 층과 금지 층, 웹 CSS 계약과 폴백, 한국 핀테크 위계 |
| 화면 명세·구현 브리프·워커/다른 모델용 프롬프트를 쓸 때, 결과가 generic해 디테일을 올려야 할 때, 대표님 취향 기본값이 필요할 때 | [brief-grammar.md](encyclopedia/brief-grammar.md) | 실측 12칸 브리프 문법, 디테일 사다리, 취향 프로필, `ML-*` 참조 색인, 공정(스크린샷·시간대별 프레임 검수) |

조건에 맞는 문서만 읽습니다. 전부 읽는 것이 품질을 보장하지 않으며, 현재 작업과
무관한 카탈로그를 한꺼번에 로드하면 오히려 평균적인 조합을 만들게 됩니다.

`catalog.md`와 `specimens.md`는 스타일 preset이 아닙니다. 새 설계·리디자인에서는 live check와
전체 원장 검색을 먼저 하고 과업 topology가 맞는 참조 2~4개를 고릅니다. 각 참조에서는
**한 역할만** 차용합니다. 예를 들어 한 항목에서는 layout, 다른 항목에서는 state choreography를
가져옵니다. 선택한 ID와 차용점이 brief와 구현 후 screenshot 비평에 모두 남지 않으면 참고한
것으로 보지 않습니다. 10,726행 원장을 문맥에 통째로 넣지 말고 `catalog.mjs search` 결과만
읽습니다.

## 빠른 상황 매트릭스

| 상황 | 기본 구조 | 우선 패턴 | 피할 것 |
| --- | --- | --- | --- |
| 마케팅·브랜드 | 한 가지 서사와 전환 경로 | hero, feature narrative, proof, CTA | 같은 카드 3개씩 반복, 모든 섹션 eyebrow |
| 운영 대시보드 | 탐색 가능한 작업 공간 | sidebar, toolbar, table/list, saved view | 거대한 KPI만 나열, 장식용 차트 |
| 분석·모니터링 | 질문→근거→행동 | overview/detail, filters, comparison, timeline | 모든 데이터를 동등 강조, 색만으로 상태 표현 |
| 설정 | 예측 가능한 분류와 즉시 피드백 | sidebar/tabs, grouped form, inline status | 저장 위치 불명, 토글로 파괴적 변경 |
| 검색·탐색 | query→refine→compare→resume | search, autocomplete, filters, pagination | 결과 맥락 없는 infinite scroll |
| 생성·편집 도구 | 입력과 결과의 짧은 루프 | split view, history, inline edit, command palette | 결과 덮어쓰기, 되돌리기 없는 자동 적용 |
| 온보딩 | 가치 도달에 필요한 최소 단계 | contextual cue, checklist, empty-state CTA | 기능 투어 강제, 건너뛰기 불가 |
| 결제·가입 | 신뢰와 오류 회복 | stacked form, stepper when truly needed, summary | 숨은 비용, 붙여넣기 차단, 모호한 오류 |
| 모바일 주 작업 | 엄지 도달·중단 복구 | app bar, bottom navigation/sheet, native gestures | hover 전제, gesture-only action |
| 고위험 작업 | 검토·가역성·감사 | preview, explicit confirmation, undo/history | 일반 토스트만 띄우고 즉시 실행 |
| AI 기능 | 능력·한계·수정 가능성 | examples, provenance, history, edit/undo, feedback | 의인화, 확신 위장, 자동 실행 기본값 |

## 모든 산출물의 최소 계약

- 화면의 주 과업과 1차 행동이 한 문장으로 설명됩니다.
- 컴포넌트 선택마다 “왜 이 패턴이며 대안은 왜 아닌가”가 답해집니다.
- 정상 상태 외에 loading, empty, error, disabled, narrow, long-copy 상태가 있습니다.
- 포인터 없이 주 과업을 완료할 수 있고 포커스가 보이며 논리적으로 복귀합니다.
- 색·아이콘·모션 중 하나가 사라져도 의미가 남습니다.
- 320px 폭, 200% 확대, reduced motion, 실제 긴 문자열에서 기능이 유지됩니다.
- 지원 locale에서는 긴 번역·RTL·이름/날짜/숫자 형식이 달라도 데이터 의미가 보존됩니다.
- 시각적 결정이 사용자·브랜드·콘텐츠 중 하나에 근거하며 “요즘 유행”만이 근거가 아닙니다.

## 근거의 우선순위

1. W3C 표준·플랫폼 HIG·브라우저 동작
2. 공식 디자인 시스템의 실제 컴포넌트 계약
3. 검증된 HCI 연구·사용성 원칙
4. 실제품 사례와 A/B 테스트 — 맥락을 함께 보며 전이
5. 영감 갤러리·소셜 포스트 — 아이디어 후보일 뿐 규칙 아님

하위 등급의 시각 사례가 상위 등급의 접근성·플랫폼 계약을 덮을 수 없습니다.
