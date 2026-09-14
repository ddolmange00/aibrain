---
type: domain
status: active
updated: 2026-09-15
tags: [aibrain, domain, create, product, spec, prd, mvp, growth, metrics, pricing]
parent: create
origin: external
maturity: B
---

# create/product — 제품 기획·기능명세·MVP (앱/서비스 개발 착수 단계)

> **무엇을 만들지 정하는 단계**의 지식 백과사전: 기능명세서(PRD·요구사항정의서)·MVP 범위 산정·우선순위·spec-driven 오픈소스. 실행 절차·템플릿·에이전트 팀 편성 = [main/skills/specify](../../../main/skills/specify/SKILL.md)(상류) → 스펙 확정 후 구현계획 = [writing-plans](../../../main/skills/writing-plans/SKILL.md)(하류) → 산문 문체 = [write](../../../main/skills/write/SKILL.md). 개발 자체는 coding PIPELINE.
> 조사 = 2026-08-26 3채널 병렬(1차 출처 직접 fetch·repo gh 검증). ⚠️ 이 주제는 AI SEO 콘텐츠팜 오염이 심각 — 아래 항목은 전부 1차 출처 판정 기반, 재조사 시에도 콘텐츠팜(roadmap.one·koji.so 류) 배제.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 문서 파이프라인 — 어떤 문서를 언제 쓰나 (한국 실무 표준 계층)
- **정의**: `비즈니스 요구 → PRD/요구사항정의서(무엇을·왜) → 기능명세서(어떻게 동작) → 화면정의서(스토리보드)+IA+API 명세` 순의 문서 계층. 상류일수록 독자가 비개발자(대표·기획), 하류일수록 개발자·QA.
- **핵심**:
  - PRD = 기능 단위·유저스토리 상세수준, 독자=대표·기획·마케터. 기능명세서 = 화면·필드·이벤트·예외 상세수준, 독자=개발·QA·디자이너. **PRD(무엇·왜)와 기능스펙(어떻게)의 소유권 분리**가 실무 표준.
  - 정책 미결 영역(취소·환불·정산·알림 등)은 감으로 채우지 말고 **`정책 결정 후 작성` 태그로 비워둔다** — 감으로 채우면 정책 확정 시 통째 재작업(브런치 실무 사례).
  - 화면정의서 vs 스토리보드: 화면정의서=글로 된 기준 문서(개발·QA용, Excel/Notion), 스토리보드=시각 배치를 얹은 것(기획·디자인용, Figma). 화면정의서가 기준.
  - IA 원칙(CONFIRMED): Depth=클릭수 아닌 계층 · Step≠Depth(플로우 스텝은 같은 depth) · Depth 2~3 최적, 4 초과 금지 · 개발 완료된 화면ID는 불변 · IA에서 화면본수 산출 → 작업범위 산정 기준.
- **근거**: blog.gridge.co.kr/functional-specification-writing-guide(2026-07) · brunch @illog-ilmakase/4 · autumnforest.tistory.com/18 · 2ndprojectlab.com IA — 4출처 일치.
- **적용**: [specify 스킬](../../../main/skills/specify/SKILL.md) §판정 흐름.

### PRD 양식 — Lenny 6문·Amazon PR/FAQ·수렴 코어
- **정의**: 현대 PRD의 3대 계보 — ①Lenny 1-pager(질문형 6문) ②Amazon Working Backwards PR/FAQ(보도자료 역산) ③실무형 7~12섹션.
- **핵심**:
  - **Lenny 6문**(공식 템플릿 verbatim): `Description(무엇) / Problem(무슨 문제) / Why(진짜 문제라는 근거) / Success(해결 판정 기준) / Audience(누구를 위해) / What(제품에서 어떤 모습)`. 품질 5요소 = Problem-oriented(문제를 문서 상단에 강한 몇 문장으로) · 명확한 성공기준 · 방향만 제시(구현 창의 여지) · 긴급성(타임라인) · 짧게(부록으로 분리). 자문: "내 돈 $5,000을 이 베팅에 걸겠나?"
  - **Amazon PR/FAQ**: PR 1페이지 미만 + FAQ 5페이지 이하. PR 구성 = Heading→Subheading→Summary→**Problem(고객 관점)**→Solution(반드시 기존 대안 명시: "오늘 고객은 x·y·z를 쓰는데 이런 점이 부족하다")→Quotes·시작법. Internal FAQ 표준 질문 18개(TAM·단위경제·손익분기·"성공하려면 참이어야 하는 가정"·**"실패할 3대 이유"** 포함) — [specify 스킬] 템플릿에 전량 수록.
  - **실무 수렴 코어**(6출처 교집합): 헤더(오너·상태 draft/approved)·TL;DR·문제+근거·대상 세그먼트·목표+성공지표(**baseline→target→측정법→시점**)·**Non-goals**·기능 요구(번호·MUST/SHOULD)·비기능·의존성·오픈퀘스천(담당+마감)·롤아웃. 길이 1~2p, 4p 상한.
  - 근거 규칙: 티켓 수가 아니라 **계정 수**를 센다 · 고객 발언은 의역 금지 **verbatim**.
  - Cagan(SVPG) 반론: "엔지니어링에 넘길 스펙은 문서가 아니라 **고충실도 프로토타입**"(usability+desirability 테스트 통과 전엔 스펙 아님). 단 본인도 조건로직·예외는 문서 보완 필요 인정 — 그 보완 영역이 정확히 한국 기능명세서 커버리지.
- **근거**: atlassian.com/software/confluence/templates/lennys-product-requirements · workingbackwards.com/resources/working-backwards-pr-faq(저자 공식) · svpg.com/revisiting-the-product-spec — 전부 1차. Google/Meta 공식 PRD는 **미확인**(서드파티 재구성만 존재).
- **적용**: [specify 스킬] §2 PRD 템플릿.

### 기능명세서 표준 — 이벤트 단위 10항목 (한국 실무 최정밀)
- **정의**: 기능 1건 = `기능ID·기능명·트리거·사전조건·입력·처리로직·출력·예외·연관API/데이터·우선순위(P0~P2)` 10항목. 분해 단위는 **화면이 아니라 이벤트**(기능ID 1개=테스트 대상 1개).
- **핵심**:
  - 기능ID = `도메인-화면-기능번호` 3단(예: USR-LOGIN-001). **정상 1개당 예외 3~5개**(축: ①입력 오류 ②권한 오류 ③시스템 오류).
  - 착수 전 점검 10종: 화면요소 100% 기능ID 매핑 · 트리거 · 입력 유효성 · 비즈니스룰(조건-결과형) · 정상·예외 출력 · 예외 3+ · API/데이터 매핑 · **권한 분기(역할×기능 매트릭스)** · **상태 전이(상태 목록+전이 조건)** · 우선순위 태깅. 규모 감: 기능 20~40개/문서 30~60p.
  - 한국 엑셀 컬럼은 **표준 없음, 변형만 존재**(elancer·autumnforest·brunch 등 6종 상이) — 핵심 교집합 = 기능ID·기능명·설명·우선순위·화면 연결. 화면ID 연동 관행: Figma 요소에 `BTN_001`·`PG_001` 부여.
  - API 분리 원칙: 명세서엔 엔드포인트·주요 필드·실패 처리 방향까지, 필드별 타입·유효성은 별도 API 명세서.
- **근거**: blog.gridge.co.kr/functional-specification-writing-guide(10항목 세트=단일출처, 개별 항목은 타 출처 교차 확인) · elancer.co.kr/blog/detail/299 · infohwanil 화면명세서(6구성: 개요·레이아웃·컴포넌트·이벤트·검증규칙·**예외처리**〈최다 누락부〉).
- **적용**: [specify 스킬] §3 기능명세서 템플릿.

### 클래식 명세 3종 — SRS·유스케이스·EARS (언제 꺼내나)
- **정의**: ①IEEE 830/ISO 29148 SRS(계약·규제·대형 시스템용 전통 골격) ②Cockburn fully-dressed 유스케이스(액터-목표 중심) ③EARS(요구사항 문장 문법 5패턴 — AI 도구들이 채택).
- **핵심**:
  - SRS 골격(IEEE 830 원문): `1.Introduction(Purpose·Scope·정의·참조) → 2.Overall description(관점·기능·사용자·제약·가정) → 3.Specific requirements(외부 인터페이스·기능·성능·설계제약·품질속성)`. 현행 표준은 ISO/IEC/IEEE 29148:2018(9.6절 20항목, BRS/StRS/SyRS/SRS 4계층). 솔로+AI 개발엔 과중 — 계약·발주 문서 요구 시만.
  - 유스케이스(Cockburn 원문): MSS(주 성공 시나리오) **3~9스텝**, 각 스텝은 UI 디테일이 아니라 **액터의 의도** · Extensions는 `3a:` 분기 번호 · 필드 = Goal/Scope/Level/Preconditions/성공·실패 종료조건/Trigger/MSS/Extensions.
  - **EARS 5패턴**(저자 공식): `Ubiquitous(The <system> shall X)` · `State-driven(While <상태>)` · `Event-driven(When <트리거>)` · `Optional(Where <기능>)` · `Unwanted(If <트리거>, then)`. 절 순서 = 시간 논리 고정. 한계: "shall not" 템플릿 없음. AWS Kiro 등 AI 스펙 도구가 AC 문법으로 채택.
  - Joel Spolsky 4규칙: 스펙=사람 뇌가 컴파일할 코드(큰 그림→디테일) · 짧은 문장·스크린샷 대량 · 화면마다 canonical name · **Nongoals 명시** · Open Issues는 착수 전 전부 소거. 단 그의 "Templates considered harmful"론은 **AI 에이전트 소비 스펙과 충돌**(고정 헤딩이 기계 소비에 유리) — 사람 팀 스펙에만 유효한 반론으로 취급.
- **근거**: cse.msu.edu IEEE 830 원문 PDF · cs.otago.ac.nz Cockburn 원문 템플릿 · alistairmavin.com/ears(저자) · joelonsoftware.com 4편 — 전부 1차 CONFIRMED.
- **적용**: 미적용(계약·발주·임베디드 국면에서 pull).

### 유저스토리·수용기준 — INVEST·Gherkin·AC vs DoD
- **정의**: 스토리(Who/What/Why) + 수용기준(AC)이 스펙의 최소 단위. INVEST=좋은 스토리 6기준, Gherkin=AC 표준 문법.
- **핵심**:
  - INVEST(Bill Wake 원문): Independent(임의 순서 구현 가능)·Negotiable(계약 아닌 대화 약속)·Valuable·Estimable(불가하면 spike 분리)·Small(수 person-day~week)·**Testable**. 테스트 불가 문장 교정례(Cohn 원문): "화면이 빨리 떠야 한다"(✗) → "**신규 화면은 95% 케이스에서 2초 내 표시**"(○).
  - Gherkin: `Given(초기 상태 — 사용자 인터랙션 서술 금지)/When(이벤트)/Then(기대 결과)`. **Then은 관측 가능한 출력만**(DB 내부 레코드 같은 심층 동작 금지) · 시나리오당 3~5스텝 · 선언형>명령형(판정: "구현이 바뀌면 이 문장도 바뀌나?" Yes면 재작성).
  - AC vs DoD(4출처): AC=**아이템마다 다름**·사용자 관점·pass/fail·PO 판정("accepted") / DoD=**전 아이템 동일**·품질 체크리스트·팀 판정("complete"). 직교 — 혼용 금지.
- **근거**: xp123.com/invest-in-good-stories(원저자) · cucumber.io/docs/gherkin/reference(공식) · Scrum Alliance·scrum.org — CONFIRMED.
- **적용**: [specify 스킬] §3 AC 규칙.

### MVP 정의·범위 절단 — 검증 국면(RAT)과 출시 국면(cupcake)의 분리
- **정의**: MVP(Ries 원문) = "최소 노력으로 **검증된 학습을 최대화**하는 버전" — 제품이 아니라 학습 장치. 범위 절단의 정석 = 스토리맵 가로 슬라이스.
- **핵심**:
  - **국면 분리로 통념 충돌 봉합**(조사 판정): ①**가정 검증 국면 = RAT**(Riskiest Assumption Test — 제품 아님, 가장 위험한 가정 하나만 최소 실험. Higham: "MVP라는 말의 결함은 그게 product가 아니라는 것") ②**실제 출시 국면 = cupcake**(Schauer — 층 없는 맨케이크가 아니라 작아도 완결적인 컵케이크. 효용의 본질 = "맨케이크 내놓고 '수요 없네' 하는 **거짓 실패 판정 방지**", Spotify 채택 근거). Higham의 "Minimum Lovable 반대"는 검증 국면 발언, Schauer의 delight는 출시 국면 — 같은 축의 두 국면(Patton의 release vs development 전략 구분과 동형).
  - **스토리맵 절단**(Patton 원문): Frame→Backbone(좌→우 시간순, **mile wide inch deep — backbone엔 우선순위 안 매김**: "엔진과 변속기 중 뭐가 중요하냐고 묻는 건 멍청한 짓")→Body(blue sky)→가로 슬라이스=릴리즈. 빼기 판정 질문: "이 기능 없이 이 사용자가 일을 끝낼 수 있나? **수동이라도 워크어라운드가 있나?** 조잡한 최소버전으로 쪼갤 수 있나?"
  - **⭐ 스코프가 안 줄 때의 진짜 레버**(Patton 본인): 기능을 빼는 게 아니라 "**지원할 사람 수를 줄이고, 그들에게 풀어줄 문제 수를 줄인다**" — 프로 뮤지션 전체→한 사람의 한 문제.
  - Walking skeleton(Cockburn 용어) = **출시물이 아니라 개발 전략**(Opening game: end-to-end 최소 관통 → Mid: 풍부화 → End: 정제). "출시하면 사람들이 '이게 뭐야' 할 물건."
  - MVP 실험 유형: **Concierge**(사람이 수동 수행, 고객이 앎 — 솔루션 미정일 때 generative, 단 false-positive 편향) vs **Wizard of Oz**(고객은 자동이라 믿음 — 솔루션 명확할 때 evaluative) vs 랜딩 smoke test. Ries 경고: "MVP는 minimal product 만들기가 아니다" · "공식적이지 않다"(IMVU MVP는 6개월).
- **근거**: startuplessonslearned.com 2009(Ries 원문) · jpattonassociates.com 공식 PDF 2종+본인 인터뷰 · medium @Rik Higham 원문 · maeda.pm Schauer 본인 설명 · kromatic.com — 전부 1차. ⚠️ "RAT→MVP→PMF 시퀀스" 류 비교표는 콘텐츠팜 창작(원문 부재) — 사용 금지.
- **적용**: [specify 스킬] §4 MVP 컷 절차.

### Lean Canvas — 9박스와 "순서 없음"
- **정의**: Ash Maurya가 BMC에서 파생(Key Partners·Resources·Activities·Customer Relationships 제거 → **Problem·Solution·Key Metrics·Unfair Advantage** 삽입)한 1페이지 사업 가설 캔버스. **CC BY-SA 3.0**(자체 리메이크 합법, 파생물 동일 라이선스).
- **핵심**:
  - 통념 교정: "Problem부터 순서대로"는 **저자가 2019년 철회** — 순서를 강제하니 "이미 만들고 싶은 솔루션을 정당화하는 problem을 지어내더라". 현행: **가장 잘 아는 박스부터**, 못 정하면 폴백 순서(CS→Problem→UVP→Solution→Channels→Revenue→Cost→Metrics→UA).
  - 규칙: 20분 타이머·빈칸 허용·팀은 각자 작성 후 병합 · Problem은 top 1~3개+**Existing Alternatives**(경쟁사 리스트 아니라 "지금 어떻게 때우나") · Solution 박스는 의도적으로 작음("솔루션 확정은 최대한 늦게") · UVP ≤120자 결과 중심 · Unfair Advantage 초기 공란 정상 · Cost는 3~5년 예측 금지, **MVP 출시까지 runway+burn만** · Key Metrics 3~5개 outcome·leading.
  - 작성 후 필수: **Chain of Beliefs 점검** — 처음 채운 3박스=자기 편향, 각 믿음을 `leap of faith/anecdotal/fact` 3분류, 초기 링크가 customer·market·technical risk 3종을 fact로 커버하는지 확인 → 아니면 그게 다음 실험.
- **근거**: ashmaurya.com 3편(2019·2024) + leanstack.s3 공식 PDF 실물 — 전부 저자 1차 CONFIRMED.
- **적용**: [specify 스킬] 템플릿.

### 우선순위 프레임 5종 — 선택 가이드와 정밀 정의
- **정의**: MoSCoW·RICE·ICE·Kano·WSJF — 각각 쓰는 국면이 다르다(만능 없음).
- **핵심**:
  - **선택 가이드**: 고정 타임박스+커밋 = **MoSCoW** / 사용자 지표 있는 대량 백로그 랭킹 = **RICE** / 성장실험 숏리스트(빠르고 거칠게) = **ICE** / "뭐가 기본기고 뭐가 차별화인지 고객에게 물어야 할 때"(30명+) = **Kano** / 마감·시장창 있는 시퀀싱 = **WSJF**(Time Criticality를 다루는 유일 프레임). **MVP 초기(지표 0)엔 RICE·Kano 부적합.**
  - **MoSCoW**(DSDM 1차): Must 판정 = "**이게 없으면 프로젝트를 취소하나?**" 아니면(수동 워크어라운드라도 있으면) Should/Could. **Must ≤60% + Could ≈20%는 공수(effort) 기준**(개수 아님) — ⚠️ 통념 "60/20/20"의 Should 20%는 1차 문서에 없음(산술 잔차; 원문: "정확한 배분은 팀 합의"). Won't Have는 공수 계산 제외(버퍼 아님). "전부 Must면 분해 부족 신호."
  - **RICE**(Intercom 1차): `(Reach×Impact×Confidence)/Effort`. Reach=기간당 실측 인원/이벤트 · **Impact는 1인당**(3/2/1/0.5/0.25 — Reach가 규모 담당, 이중계산이 최다 오용) · Confidence 100/80/50%(미만=moonshot) · Effort=person-months.
  - **ICE**(Ellis): 3축 각 1~10. ⚠️ **집계식 정전 없음**(평균/곱 병존) — 팀 합의로 고정, 상대 순위만 유효. Ellis 본인도 "숏리스트 도구지 결정 도구 아님".
  - **Kano**: 기능당 2문항(있다면/없다면×동일 5지선다, **척도 아님·번호 금지**) → evaluation table → 최빈값. `Better=(A+O)/(A+O+M+I)`, `Worse=−(O+M)/(A+O+M+I)`. Q(모순응답) >10% = 문항 설계 실패. 카테고리는 시간에 따라 이동(Attractive→Must-be).
  - **WSJF**(SAFe/Reinertsen CD3): `(가치+Time Criticality+리스크·기회)/Job Size(duration)`. modified Fibonacci · **컬럼 단위 채점**(각 컬럼에 1이 최소 하나) · 전부 8로 수렴=채점 실패 · 13·20 다수=분할 신호.
- **근거**: agilebusiness.org DSDM 핸드북 · intercom.com 공식 블로그 · Ellis 본인 발언(팟캐스트·강연) · Kano evaluation table(독립 3출처 셀 단위 일치) · framework.scaledagile.com — 1차 CONFIRMED(세부 판정은 조사 원문).
- **적용**: [specify 스킬] §4 우선순위 시트.

### 출시 후 검증 — AARRR·PMF 서베이 (냉정 단서 포함)
- **정의**: MVP 출시 후 최소 계기판 — AARRR 5단(McClure)과 Sean Ellis PMF 서베이.
- **핵심**:
  - AARRR 순서 원칙: **제품 먼저(Activation·Retention) → 마케팅(Acquisition·Referral) → 수익화**. "만족 8/10 전엔 바이럴 시도 금지." 지표 5개(최대 10) — "의사결정에 안 쓰면 actionable 아님". Activation 조작화 예: 체류 10~30초+·핵심 기능 1회 사용 / Retention 예: 첫 30일 내 3회 방문. Retention은 cohort curve(0 위에서 평평해지나).
  - PMF 서베이: "이 제품을 더 못 쓰게 되면?"에 **Very disappointed ≥40%**(유효응답 기준, N/A 분모 제외). 대상 = **real usage 경험자만**(예: 최근 2주 내 2회+). 표본 30+(방향성)·100+(신뢰).
  - ⚠️ 냉정 단서(§3-N): 40%는 Ellis 본인이 "**a bit arbitrary**"라 인정 · peer-review 논문 부재(MeasuringU 확인) · **비대칭**(미달=신뢰할 경고, 초과=결론 아님) · n 병기 필수(40명 중 16=40%지만 95% 구간 26~55%). 40% 미만이면 광고비 늘리지 말고 very disappointed 응답자를 세그먼트해 타겟팅·온보딩 수정(Ellis 실사례: 7%→수주 만에 40%).
- **근거**: McClure Ignite 2007 본인 발표 · Ellis medium 원문+pmfsurvey.com · measuringu.com(반증) — CONFIRMED.
- **적용**: [specify 스킬] §5.

### AI 에이전트용 스펙 작성 규칙 6종 (2025~26 수렴 합의)
- **정의**: 사람이 아니라 **AI 코딩 에이전트가 실행할** 스펙의 추가 요건 — 각 3출처+ 독립 확인.
- **핵심**:
  - ①**검증 가능한 종료 조건**: 스펙 끝 = end-to-end 검증 스텝(Anthropic 공식: "체크가 없으면 'looks done'이 유일한 신호가 된다"). ②**Non-goals를 문장으로**: "사람은 생략에서 스코프를 추론하지만 **에이전트는 못 한다**" — 빈 섹션이 아니라 "이번엔 인증을 추가하지 않는다"라는 문장. ③**AC는 machine-checkable**: "빠르게"(✗)→"p95 400ms 미만"(○). 최소 4-AC 세트 = happy/failure/boundary/**non-goal guard**(diff에 범위 밖 변경 없음) + AC마다 Evidence 칸. ④**3-tier boundary**: `Always/Ask first/Never`(평평한 금지 목록은 무시됨 — Never 예: 통과시키려 테스트 삭제). ⑤**거대 단일 스펙 금지**: 기능당 30~60줄, 분할+상호참조("curse of instructions" — 규칙 누적 시 최상위 모델도 누락 시작). ⑥**Plan-mode 인터뷰 선행**: 에이전트가 먼저 질문해 모호성 소거 → 스펙 완성 후 새 세션에서 실행(Anthropic 공식).
  - 스펙 무게 ≠ 문제 크기 경고(Fowler 실사용): 작은 버그에 3파일 워크플로를 돌리면 "4 user stories, 16 AC" — "**sledgehammer to crack a nut**". 문제 크기에 스펙 무게를 맞추는 판정이 선행.
  - SDD 성숙도 3단(Fowler): spec-first(쓰고 버림)/spec-anchored(유지·진화)/spec-as-source(사람은 스펙만 편집). 현행 도구 대부분 spec-first.
  - ⚠️ 미확인: "GitHub 2,500+ 지시파일 분석" 인용은 원 연구 미발견 — load-bearing 금지.
- **근거**: code.claude.com/docs/best-practices(Anthropic 공식) · addyo.substack(Osmani) · martinfowler.com/articles/exploring-gen-ai/sdd-3-tools · spec-coding.dev — 다출처 CONFIRMED.
- **적용**: [specify 스킬] §3 전체에 내장.

### Spec-driven 오픈소스 — OpenSpec·spec-kit A급, BMAD는 패턴만 (2026-08 실측)
- **정의**: 스펙을 SSOT로 두고 AI 에이전트를 구동하는 오픈소스 생태계. 전 후보 gh API 실측(스타·push·라이선스).
- **핵심**:
  - **OpenSpec**(Fission-AI, MIT, ★66k, 현행) = **1순위**. brownfield 명시 설계 · `openspec init`이 **Claude Code 스킬을 직접 생성**(우리 데크와 아키텍처 정합) · 구조 = `openspec/specs/`(현행 진실)+`changes/<id>/{proposal,specs,design,tasks}.md`(델타)→archive 시 specs 자동 갱신(**문서 drift 구조적 차단**) · 스펙 문법 = `### Requirement:` + `#### Scenario: WHEN/THEN` 순수 마크다운 · 워크플로 `/opsx:explore→propose→apply→archive`(선형 단계 강제 없음).
  - **spec-kit**(GitHub 공식, MIT, ★131k, v1.0.0) = 템플릿 수확 1순위. `spec.md` 골격 = User Story P1~P3(각 **Independent Test** 필수)+Edge Cases+FR-NNN+**Success Criteria(측정 가능) 분리**+**`[NEEDS CLARIFICATION]` 인라인 마커 최대 3개**(우선순위 scope>security>UX>tech). 풀 워크플로(`/speckit-specify→plan→tasks→implement→converge`)는 greenfield 편향·무겁다는 실사용 평 — `presets/lean` 또는 템플릿만 채택.
  - **BMAD-METHOD**(MIT, ★52k): 도구 채택은 오버헤드 과다(모듈 6개·이중 런타임·상표 제약). **A급 수확 = 패턴 2개**: ①`.memlog.md` append-only 정본 → `SPEC.md`는 매번 재파생(제자리 편집 대신 로그 파생 = 여러 단계가 임의 순서로 기여해도 merge drift 없음) ②도메인 함의 누락 자동 `open_questions[]` 승격(헬스케어인데 PHI 언급 없음 등 — "플래그만 하고 절대 답을 지어내지 않는다"). SPEC 5필드 커널 = Why/Capabilities/Constraints/**Non-goals**/Success signal.
  - **배제·주의**: AWS Kiro=비공개 IDE(단 `requirements/design/tasks` 3분할+steering 3파일은 업계 표준화 — PRINCIPLES 전역주입으로 이미 보유한 패턴) · task-master=Commons Clause(비OSI)+정체 · Pimzino/claude-code-spec-workflow=1년 방치 · Agent OS=아이디어만(코드→표준 역추출·선택적 표준 주입).
  - 색인: **Engineering4AI/awesome-spec-driven-development**(현행 큐레이션) · **cameronsjo/spec-compare**(도구별 비교 분석, 솔로 권고 verbatim "Start with OpenSpec or Spec-Kit" — 단 BMad 서술 stale 주의).
- **근거**: 전 repo gh API 실측 2026-08-25~26 + 템플릿 파일 직접 디코드(조사 에이전트) — CONFIRMED. **실행 품질은 미측정**(설치 없이 문서 검증만).
- **적용**: 미설치(등록만 — create 도메인 원칙 "설치는 승인 후"). 채택 시 [specify 스킬]이 흡수한 골격(spec-kit 섹션+NEEDS CLARIFICATION 마커)부터 사용, 도구 자체는 프로젝트에서 `openspec init` 승인 후.

### 기획 지원 무료·OSS 도구 실측 — "우선순위 도구는 스프레드시트가 정답"
- **정의**: 캔버스·스토리맵·우선순위 계산을 돕는 도구의 생존 실측(2026-08).
- **핵심**:
  - 스토리맵 OSS = 사실상 **featmap**(MIT, ★533, Docker self-host) 하나 — 단 버스팩터 1(5년 공백 후 2026-05 릴리즈 재개). 차선 storymaps.io(AGPL 주의).
  - Lean Canvas = 도구보다 **마크다운 템플릿 직접 사용**이 실용적(CC BY-SA라 리메이크 합법). Obsidian용 YJPL/lean-canvas-for-obsidian(MIT).
  - RICE/ICE/MoSCoW/WSJF 전용 OSS = **유지되는 것 부재**(3각도 검색 0건 — 그 각도 한정) → 스프레드시트/마크다운 표 한 장이 정답, 도구를 찾지 말 것. Kano evaluation table만 스크립트 가치 있으나 25칸 lookup은 직접 작성이 빠름.
  - 템플릿 큐레이션 = dend/awesome-product-management(**CC0**, ★2.3k, 현행).
- **근거**: gh api 직접 조회(커밋·릴리즈 이력) — CONFIRMED.
- **적용**: 미설치(필요 시 프로젝트에서 pull).

### 성장 지표 — 선행/후행 분리와 정의 갈림 (2026-09-15 추가)
- **정의**: 후행(lagging)=결과 지표(매출·MRR·유지 고객), 선행(leading)=후행을 만드는 사용자 행동. 판정 질문은 하나 — "이번 주에 팀이 직접 움직일 수 있나".
- **핵심**:
  - **같은 이름의 지표가 회사마다 다른 식을 쓴다**. 'active'의 정의가 차트에 없는 경우도 흔하다 → 지표 1개마다 `정의식/분자·분모/집계 단위/기간/제외 규칙` 5필드를 고정한다.
  - **다운로드 수는 vanity metric**. 투자자·판정자가 보는 것은 **코호트 유지로 표현된 engagement**(Month 1 = 원 설치기반 100%, 최신 월 = 여전히 거래 중인 %).
  - 성장률은 단순 평균 대신 **CMGR = (최종월/첫월)^(1/개월수) − 1**. 성장 중인 사업에서 CMGR은 단순 평균보다 작다.
  - 이탈은 **gross churn**(잃은 MRR/월초 MRR)과 **net churn**(잃은 MRR − 업셀/월초 MRR)이 다르다. **net은 업셀과 섞여 실제 손실을 과소표시**한다 → 손실 판정은 gross.
  - **LTV는 매출도 매출총이익도 아니라 순이익의 현재가치**다(최다 계산 오류). 평균 고객 수명(개월) = 1/월 이탈률.
- **근거**: a16z, *16 Startup Metrics*(2015-08-21, a16z.com/16-startup-metrics) — 1차, 수집 2026-09-15. AARRR 순서·PMF 서베이는 위 "출시 후 검증" 항목이 SSOT(중복 서술 금지).
- **적용**: [analyze 스킬 references/growth-metrics.md](../../../main/skills/analyze/references/growth-metrics.md) §1~§2.

### 온라인 실험의 통계 함정 — 엿보기·p-value·저검정력·SRM (2026-09-15 추가)
- **정의**: A/B 테스트가 틀린 결론을 내는 경로는 통계가 어려워서가 아니라, **도구·업체 문서가 퍼뜨린 직관**이 틀려서다.
- **핵심**:
  - **엿보기(peeking)**: 유의성 계산은 표본 크기가 **사전 고정**됐다고 가정한다. "유의해질 때까지" 돌리면 보고된 유의수준은 무의미해진다. 실측 — 전환율 50%, 유의 5% 도달 시 즉시 중단(또는 150관측 종료) 설정에서 **실제 거짓양성률 26.1%**(기대 5%의 5배 이상). **10회 엿보면 "1% 유의"가 실제 5% 유의**. 합법적 조기 중단은 순차·베이지안 설계로만.
  - **p-value 정의**: p = P(관측값 이상으로 극단 | H0와 모든 모델 가정이 참). "거짓양성 확률 5%"도 "우연일 확률"도 아니다(반대 방향 조건부확률이며 사전확률이 필요). **벤더 문서(Optimizely)가 p=0.10을 "10% error rate"로 기술**했고 시중 A/B 서적 2종도 오정의 — 2차 자료를 그대로 옮기면 틀린 정의가 전파된다.
  - **저검정력 + 놀라운 결과**: 실제 공유된 테스트 1건(35일, 50/50, Control 82명 중 3전환 3.7% / Treatment 75명 중 12전환 16.0%, **lift 337%, p=0.009**, 관측 검정력 97%)을 저자들이 **신뢰 불가**로 판정. 규칙 = **놀라운 주장일수록 더 낮은 p를 요구**(ECREE).
  - **SRM(Sample Ratio Mismatch)**: 관측 배분비가 기대치와 다르면 결과를 읽지 말고 원인부터. SRM은 여러 데이터 품질 문제의 공통 증상("열이 여러 질병의 증상인 것처럼").
  - **다중비교**: 온라인 실험은 조기 중단과 **사후 세그먼트 분해** 기회가 많아 다중가설검정 문제를 겪는다 → 판정 지표 1개 + 사전 등록 세그먼트만 결론으로.
- **근거**: Evan Miller, *How Not To Run an A/B Test*(2010-04-18, evanmiller.org — 본문 확인) · Kohavi·Deng·Vermeer, *A/B Testing Intuition Busters*, KDD '22(doi 10.1145/3534678.3539160, exp-platform.com/abtestingintuitionbusters — PDF 본문 확인) · Fabijan 외, *Diagnosing Sample Ratio Mismatch*, KDD '19(doi 10.1145/3292500.3330722 — 초록만, 본문 `미확인`). 전부 수집 2026-09-15.
- **적용**: [analyze 스킬 references/growth-metrics.md](../../../main/skills/analyze/references/growth-metrics.md) §3~§5.

### 단위 경제·가격 — LTV/CAC/회수기간과 PSM (2026-09-15 추가)
- **정의**: 고객 1명이 돈이 되는지 보는 3식과, 가격을 정하는 설문 기법 1종.
- **핵심**:
  - `LTV = (ARPA × 매출총이익률) / 이탈률` · `CAC = 총 S&M 비용 / 신규 고객 수` · `CAC 회수기간 = CAC / (월 ARPA × 매출총이익률)`. 고객 수명 = 1/이탈률(월 3% → 33개월, 연 20% → 5년).
  - **총이익률을 넣지 않은 LTV는 과대**다. 초기에는 규모 대비 과한 인력 비용이 전부 잡혀 CAC가 과대해지므로 인건비 일부만 반영해 규모 시점을 근사한다(저자 권고).
  - **비율과 타이밍은 다른 축**: LTV:CAC는 정상상태, 회수기간은 현금 타이밍. 판정 순서 = 회수기간 → 총이익률 → 비율.
  - ⚠️ **"LTV:CAC ≥ 3:1", "회수 12개월 이내"는 원문에서 직접 확인하지 못했다(`미확인`)**. Skok 페이지에 해당 가이드라인이 존재한다는 사실만 확인. 2차 출처들은 "3:1은 하한이지 목표가 아니고 GTM 방식별로 건전 구간이 다르다"고 서술 — **본문 근거로 쓰지 말고 재조사 시 원문에서 확정**.
  - **Van Westendorp PSM**(1976, Peter van Westendorp): 4문항(너무 비싸 안 산다 / 너무 싸서 품질 의심 / 비싸지기 시작 / 싸다고 느낌)의 누적분포 교차점 — **OPP**(too cheap × too expensive), **IPP**(expensive × cheap), **PMC/PME**(수용 가격대 하한·상한). 한계 = ①**수요를 추정하지 않는다**(NMS 확장으로 구매의향 2문항 추가해야 매출 곡선) ②응답은 진술이지 지불이 아니다.
- **근거**: Skok, *SaaS Metrics 2.0* 및 *Detailed Definitions*(forentrepreneurs.com/saas-metrics-2 · /saas-metrics-2-definitions-2 — 공식 정의 확인) · a16z 위 항목(공헌이익 = 고객 매출 − 변동비) · en.wikipedia.org/wiki/Van_Westendorp%27s_Price_Sensitivity_Meter(문항·교차점·NMS 확장; **원 1976 문헌 `미확인`**). 수집 2026-09-15.
- **적용**: [analyze 스킬 references/growth-metrics.md](../../../main/skills/analyze/references/growth-metrics.md) §6~§8.
- ⛔ **등재 금지**: 수익 성공 스토리·금액 사례(생존편향·일화) — [domains/ai/agents](../../ai/agents/README.md) 게이트.

## 기존 aibrain 매핑
- 실행 절차·템플릿·에이전트 팀 = [main/skills/specify](../../../main/skills/specify/SKILL.md)(이 도메인의 기계). 스펙 확정 후 = [writing-plans](../../../main/skills/writing-plans/SKILL.md)(설계문서 RFC 골격·구현계획) → 개발 = PIPELINE. 아이디어 발산 = brainstorming · 산문 품질 = write · UI 명세의 화면 실물 = create/web(impeccable). 앱 스택 선정 = [create/app](../app/README.md).
