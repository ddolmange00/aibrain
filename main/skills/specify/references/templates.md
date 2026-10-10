# specify 실전 양식 팩 — 복붙 가능 템플릿 전량

> [SKILL.md](../SKILL.md)의 부록. 근거·판정·함정은 [domains/create/product](../../../../domains/create/product/README.md) 장(항목 문서)이 SSOT — 여기는 **양식 실물만**. 전부 1차 출처에서 재구성(2026-08-26 조사, 콘텐츠팜 배제).

## T1. PRD (실무 수렴 코어 — 1~2p, 4p 상한)

```markdown
# PRD — <제품/기능명>
| 오너 | 상태 | 작성 | 갱신 | 트래커 |
|---|---|---|---|---|
| <이름> | draft / in-review / **approved** / shipped | <날짜> | <날짜> | <링크> |

## TL;DR (3문장)
<무엇을·누구에게·왜 지금>

## 문제 + 근거
- 문제(강한 몇 문장, 문서 최상단 정신):
- 근거: 계정 <N>곳 / 발언 verbatim: "<고객 원문 그대로 — 의역 금지>"
- 지금 고객이 때우는 방법(Existing Alternatives):

## 대상
- 세그먼트(쿼리 가능하게):
- Early adopter(가장 좁고 가장 아픈 하위집단):

## 목표 + 성공지표
| 지표 | baseline(현재) | target | 측정법 | 시점 |
|---|---|---|---|---|
※ baseline 없으면 사후 평가 불가 — "현재 6분 → 90초 미만, 2026-11-01, 대시보드 주간 중앙값" 수준까지.

## Non-goals (문장으로 — AI 에이전트는 생략에서 스코프를 추론하지 못한다)
- 이번 버전에서는 <X>를 하지 않는다. 이유:

## 기능 요구
- FR-001 (MUST): 시스템은 <구체 동작>한다.
- FR-002 (SHOULD): …
- FR-00N: … [NEEDS CLARIFICATION: <미정 사항 — 지우지 말고 남긴다, 최대 3개>]

## 비기능 요구 (측정 가능하게)
- 성능: <p95 400ms 미만> / 보안·권한: / 규모:

## 의존성 / 오픈 퀘스천
| 항목 | 담당 | 마감 |

## 롤아웃
<단계·게이트·롤백 조건>
```

**1-pager 축약판(Lenny 6문)** — 위가 무겁게 느껴지면 이 6문만: `Description(무엇인가) / Problem(무슨 문제) / Why(진짜 문제라는 근거) / Success(해결 판정 기준) / Audience(누구를 위해) / What(제품에서 어떤 모습)`. 자문: "내 돈 $5,000을 이 베팅에 걸겠나?"

## T2. Amazon PR/FAQ (신규 제품 방향 판정용 — PR 1p 미만 + FAQ 5p 이하)

```markdown
# PR — <제품명>
<제품명>: <타깃 고객이 이해할 한 문장>
<서브헤딩: 고객이 누구고 어떤 편익을 얻는지 한 문장>

<도시, 목표 출시일> — <제품·핵심 편익 요약 문단>

<문제 문단 — 고객 관점으로>
오늘 이 문제를 가진 고객은 <x, y, z>를 씁니다. 그것들은 <어떤 점>이 부족합니다.
우리 제품은 그 미충족을 <이렇게> 해결합니다. <솔루션 문단>

"<자사 대변인 인용 1>" / "<가상 고객 인용 1>"
시작 방법: <링크>

# Internal FAQ (아래 질문에 전부 답 — 답 못 하는 것이 리스크 지도)
- 타깃 고객은 오늘 이 문제를 무엇으로 해결하나?
- 어떻게 가치를 창출하나(기존 대비 더 좋다/싸다/빠르다의 방식)?
- 현재 경쟁자는? / 예상 수요와 TAM은?
- 그중 돈을 쓸 만큼 문제가 큰 사람은 몇 명, 얼마를 쓰나?
- 고객이 <엣지 상황 x>를 만나면? / 유스케이스 <x>는 어떻게 처리하나?
- 가능하게 하려면 풀어야 할 난제(비즈모델·엔지니어링·법무·UI)는?
- 새로 확보해야 할 역량은? / 서드파티 의존성과 그들의 이득은?
- 규제·법적 이슈는? / 단위 경제성(단위당 공헌이익)은?
- 초기 투자 규모와 리스크 관리, 손익분기까지 기간은?
- **성공하려면 참이어야 하는 가정은?** ← 이 줄이 RAT(T5) 입력
- **이 제품이 실패할 3대 이유는?**

# External FAQ
가격은? / 어떻게 동작하나? / 어디서 사나? / 도움은 어떻게 받나?
```

## T3. 기능명세서 (이벤트 단위 10항목 — 기능 1건 = 표 1개)

```markdown
### <기능ID: 도메인-화면-번호, 예 USR-LOGIN-001>
| 항목 | 내용 |
|---|---|
| 기능명 | 이메일 로그인 요청 |
| 트리거 | 로그인 버튼 클릭 |
| 사전조건 | 비로그인 상태, 이메일 인증 완료 계정 존재 |
| 입력 | 이메일(string), 비밀번호(8~20자) |
| 처리 로직 | (조건-결과형으로) 5회 이상 실패 시 10분 계정 잠금 |
| 출력 | JWT 발급 후 홈 이동 |
| 예외 | ①입력 오류: 비밀번호 불일치 → 인라인 에러 ②권한 오류: … ③시스템 오류: … (**정상 1개당 예외 3~5개**) |
| 연관 API/데이터 | POST /api/v1/auth/login, users 테이블 (필드 상세는 API 명세서로) |
| 우선순위 | P0(MVP 필수) / P1 / P2 |

**AC** (machine-checkable — 4종 최소 세트, 각각 Evidence 칸):
- AC-1 happy: Given <초기상태> When <행동> Then <관측 가능 출력>. Evidence: <테스트/로그>
- AC-2 failure: … / AC-3 boundary·권한: …
- AC-4 non-goal guard: diff에 범위 밖 파일·스키마·의존성 변경 없음. Evidence: diff 목록
```

**착수 전 점검 10종**: 화면요소 100% 기능ID 매핑 / 트리거 / 입력 유효성 / 비즈니스룰(조건-결과형) / 정상·예외 출력 / 예외 3+ / API·데이터 매핑 / **권한 매트릭스(역할×기능)** / **상태 전이(상태 목록+전이 조건)** / 우선순위 태깅.
**AC 문법 대안(EARS)**: `While <상태>, When <트리거>, the <시스템> shall <응답>` — Ubiquitous/State/Event/Optional(Where)/Unwanted(If–then) 5패턴. "shall not" 없음 주의.

## T4. Lean Canvas (CC BY-SA 3.0 — 20분 타이머·빈칸 허용·팀은 각자 작성 후 병합)

```markdown
# Lean Canvas — <제품명> (v<n>, <날짜>)
1. Customer Segments — 고객(돈 내는): / 사용자: / **Early Adopter**:
2. Problem — top 1~3만: / Existing Alternatives(지금 어떻게 때우나):
3. UVP — 헤드라인(≤120자, 결과 중심): / 서브(왜):
4. Solution — 문제당 한 줄, 최대한 작게(확정은 최대한 늦게): P1→ P2→ P3→
5. Channels — 학습용(비확장): / 확장 채널(day 1 설계):
6. Revenue — 가격/모델(미루지 말 것 — "Price is part of the product"):
7. Cost — MVP 출시까지 runway + 월 burn만(3~5년 예측 금지):
8. Key Metrics — 3~5개, outcome·leading:
9. Unfair Advantage — (초기 공란 정상, 억지로 채우지 말 것):

## Chain of Beliefs 점검 (작성 후 필수)
처음 채운 3박스 = 내 편향: <목록>
| 믿음 | 등급(leap of faith / anecdotal / fact) |
리스크 커버리지: [ ]customer risk [ ]market risk [ ]technical risk — fact 아닌 링크 = 다음 실험(T5)
```

## T5. RAT 워크시트 (가정 검증 국면 — 제품 아님)

```markdown
# RAT — <아이디어명>
1. 기회를 고객 문제로: <문제>
2. 가정 트리(root까지 "이것 뒤의 가정은?" 반복):
   - A1: → A1.1: → A1.1.1(root):
3. 증거 매핑:
| ID | 가정(긍정형) | 현재 증거 | 강도(없음/일화/데이터) | 틀리면 죽나? |
4. RAT 설계 — "죽나=Y" 중 증거 최약 1개만:
   - 형식: [ ]Concierge(솔루션 미정 — generative, false-positive 편향 주의)
           [ ]Wizard of Oz(솔루션 명확 — evaluative) [ ]랜딩 smoke test
   - **Kill criterion(실험 전 확정)**: <Y> 중 <X>% 미만이 <Z>하면 폐기
   - 자문: "우리의 riskiest assumption을 테스트하는 **가장 작은** 방법인가?"
5. 결과: 관측 / 판정 PASS·FAIL·불명 / 다음 RAT
```

## T6. 스토리맵 + 릴리즈 절단 (출시 국면 — cupcake)

```markdown
# Story Map — <제품명>
Frame — big why: / 타깃 사용자 1종: / outcome:
Backbone(좌→우 시간순, **우선순위 안 매김**): [활동1]→[활동2]→[활동3]
Body(blue sky — 스코프 걱정 금지, 나중에 의도적으로 뺀다): 활동별 task 나열
카드 메타(전 카드 동일 위치): <task> | 사용자 | 빈도 h/d/w/m/q | 가치 H/M/L

## Release 1 — "smallest successful release" (backbone 전체를 end-to-end 관통)
목표 outcome: / 측정 지표: / 포함 task:
절단 판정(뺀 항목마다): 이 사용자가 일을 끝낼 수 있나? / 수동 워크어라운드 있나? / 조잡한 최소버전으로 쪼갤 수 있나?
※ cupcake 판정: "v1이 v2의 기반으로만 의미 있으면 그건 컵케이크가 아니라 베이스층" — 출시 당일 그 자체로 쓸 가치 필수.
※ 스코프가 안 줄면: 기능을 빼지 말고 **지원할 사람 수·풀 문제 수를 줄인다**(Patton).

## Release 1 개발 전략 (별개 축 — walking skeleton은 출시물이 아니다)
Opening(end-to-end 최소 관통) → Mid(주요 기능 풍부화) → End(정제·릴리즈 준비)
```

## T7. 우선순위 시트 3종

```markdown
## MoSCoW — <타임박스>, 마감 <날짜>  ※ 고정 타임박스+커밋 국면
캐패시티: ___ | **Must 상한 = ×0.60 = ___** | Could 풀 ≈ ×0.20 = ___ (공수 기준, 개수 아님)
절차: ①회의 전 각자 침묵 분류 ②Must마다 "충족 안 되면?" → **"프로젝트 취소"가 아니면 Must 아님**(수동 워크어라운드 있으면 Should/Could) ③합계 상한 대조 — 초과면 회의 안 끝남.
| 항목 | 공수 | M/S/C/W | 충족 안 되면 무슨 일이(구체적으로) |
Won't Have는 공수 계산 제외(버퍼 아님)·명시 기록. 전부 Must = 분해 부족 신호. 의존성 맵 병행(MoSCoW는 시퀀싱 못 다룸).

## RICE = (Reach×Impact×Confidence)/Effort  ※ 사용자 지표 있는 대량 백로그
Impact(**1인당** — Reach가 규모 담당): 3/2/1/0.5/0.25 · Confidence: 100/80/50%(미만=moonshot) · Effort: person-months
| 항목 | Reach(단위/기간, 실측) | Impact | Conf | Effort | RICE |

## WSJF = (가치+Time Criticality+리스크·기회)/Job Size  ※ 마감·시장창 시퀀싱
전 항목 Fibonacci 1,2,3,5,8,13,20 · **컬럼 단위 채점**(각 컬럼에 1 최소 하나) · Job Size=duration(대기·리뷰 포함)
| 항목 | 가치 | TC | RR/OE | CoD합 | Size | WSJF |
전부 8 수렴=채점 실패 · 13·20 다수=분할 신호
```
ICE(성장실험 숏리스트): 3축 각 1~10, **집계는 팀 합의로 고정**(평균/곱 정전 없음) — 상대 순위만 유효, 결정 도구 아님.

## T8. Kano 설문 (기본기 vs 차별화를 고객에게 물어야 할 때 — 세그먼트당 30명+)

```markdown
기능 15~25개 × 2문항(있다면/없다면), 동일 5지선다(**번호 금지 — 척도 아님**):
○ I like it ○ I expect it ○ I am neutral ○ I can tolerate it ○ I dislike it
→ evaluation table 매핑(행=Functional, 열=Dysfunctional):
Like行: Q A A A O / Expect·Neutral·Tolerate行: R I I I M / Dislike行: R R R R Q
→ 기능별 최빈값 = 카테고리(M=Must-be, O=Performance, A=Attractive, I=Indifferent, R=Reverse, Q=모순)
→ Better=(A+O)/(A+O+M+I) · Worse=−(O+M)/(A+O+M+I) · 동률: M>O>A>I
⚠️ Q >10% = 문항 설계 실패(고객 혼란 아님) — 수정 후 재조사. 카테고리는 시간에 따라 이동(A→O→M).
```

## T9. 출시 후 계기판 (지표 5개, 10개 상한)

```markdown
Activation 조작화: "최초 세션 ___초+ ___페이지 + **핵심 기능 <___> 1회 사용**"
| 단계 | 지표 | 현재 | 목표 |
| Acquisition / Activation / Retention(첫 30일 3회 방문 %) / Referral(만족 8/10 전 금지) / Revenue |
+ Retention cohort curve: 0 위에서 평평해지나?
순서: 제품 먼저(Activation·Retention) → 마케팅 → 수익화.

PMF 서베이(대상 = real usage 경험자만, 예: 최근 2주 2회+):
"이 제품을 더 못 쓰게 되면?" ○Very disappointed ○Somewhat ○Not ○N/A(분모 제외)
점수 = Very ÷ 유효응답 = ___% (**n=___ 병기 필수**, 30+ 방향성·100+ 신뢰)
⚠️ 40%는 Ellis 본인 "a bit arbitrary"·peer-review 부재·비대칭(미달=경고 신뢰, 초과=결론 아님).
미달 시: 광고 늘리지 말고 Very 응답자 세그먼트 → 타겟팅·포지셔닝·온보딩 수정.
```

## T10. spec-kit 스타일 기능 스펙 (AI 에이전트 실행용 — OpenSpec/spec-kit 미설치 시 자체 골격)

```markdown
# Feature Spec: <기능명>  (Status: Draft)
## User Stories (스토리마다 독립 배포·검증 가능해야)
### US-1 <제목> (P1) — <plain language journey>
  Independent Test: <이 스토리 단독 검증법> / AC: Given–When–Then …
### US-2 (P2) / US-3 (P3) …
## Edge Cases — <경계조건>일 때? / <오류 시나리오>는?
## Functional Requirements
- FR-001: 시스템은 MUST <구체 동작>
- FR-00N: … [NEEDS CLARIFICATION: <모호점 — 최대 3개, 우선순위 scope>security>UX>tech>]
## Key Entities — <엔티티>: <무엇을 표현, 구현 무관 속성>
## Success Criteria (FR과 분리 — 측정 가능한 결과만)
- SC-001: "<사용자가 2분 내 계정 생성 완료>" 급
## Non-goals — 이번엔 <X>를 하지 않는다(문장으로)
## 경계(3-tier): Always: <테스트 실행·컨벤션 준수> / Ask first: <스키마 변경·의존성 추가> / Never: <시크릿 커밋·통과 위해 테스트 삭제>
## 검증(스펙의 끝 = end-to-end 검증 스텝): <실행 가능한 명령·시나리오>
```

## T11. 장면 비트표 (화면 연출·스크롤리텔링·모션 시연 기획 — 2026-10-10 대표님 확정)

> **언제**: 서비스가 어떻게 작동하는지를 모션으로 보여주는 화면(포트폴리오 시연, 랜딩 연출, 온보딩 애니메이션). 일반 기능 화면은 T3.
> **기준**: 글만 읽어도 머릿속에 장면이 그려질 만큼. 장면 한 줄 요약은 반려된다(실례: "AL-3 탐지: 사진 위에 녹조 영역이 칠해진다").
> **검사**: 파일을 저장하면 훅(`main/agents/hooks/post-write-scene-spec.py`)이 아래 칸·근거·원리 줄을 검사한다.

쓰는 순서: ① 실제 동작 근거(코드·문서) 확인 → ② 축 원리 한 줄 → ③ 비트별 연속 동작과 멈춘 화면 → ④ 원리를 읽히게 하는 장치 → ⑤ 구현 후 실브라우저 확인.

```markdown
### <장면ID> <프로젝트/화면>

> 실제 동작 근거: <코드·문서 경로 — 이 장면이 보여줄 실제 처리 순서>
> 축 원리: <이 장면을 본 사람이 가져갈 원리 한 줄 — 예: "기준선을 넘은 것만 남는다">

**<장ID> <장 이름>** · 레일 `<표기>` · 문구 "<옆 문구, 없으면 ->"

| 비트 | 넘김 | 길이 | 장면 | 멈춘 화면 | 읽히게 하는 장치 |
|---|---|---|---|---|---|
| X-1a | 도착 | — | 무대가 열렸을 때 보이는 것과 대기 동작 | 대기 루프 상태 | 처음부터 보이는 기준(예: 단계 표시줄) |
| X-1b | 스크롤 1 | 2.6s 연속 | 무엇이 어디서 어디로 움직이고, 무엇이 남고 무엇이 흐려지는지 | 전환이 끝나 멈춘 화면 | 기준선 · 도장처럼 쌓이는 블록 · 계단 정렬 · 꼬리표 등 |

**확인(구현 후)**: 375px·1440px 실브라우저에서 비트마다 전환 중간과 멈춘 화면을 찍고 "원리가 한눈에 읽히는가"를 판정한다.
```

**검수 체크리스트**
- 근거 경로가 실재하고, 장면 순서가 실제 처리 순서와 같다.
- 모든 비트에 장면·멈춘 화면·장치 칸이 채워져 있다. "적절히", "멋지게", "자연스럽게" 같은 빈말 금지.
- 수치보다 원리: 양은 크기·밝기·굵기·색으로 표현하고, 숫자는 터미널 로그처럼 질감이 될 때만 쓴다.
- 장마다 시그니처 모션 1개. 장식용 움직임 금지.
- 넘김은 스크롤 한 번 = 한 비트. 이어져야 자연스러운 흐름은 전환 하나 안에서 재생한다.
- 휴대폰과 모션 줄이기 설정의 대체 화면이 정해져 있다.

**실물 예**: `orca/terdien-web/plan/screens.md` §5-4(트레이딩) · 구현 `orca/terdien-web/src/scenes/trading.ts`. TR-2 스캔은 단계 표시줄 → 검색식 기준선(넘은 막대만 금색) → 엔진 투표 블록이 도장처럼 쌓임 → 점수순 계단 정렬 → 최종 후보 꼬리표로 원리를 읽히게 했다.
