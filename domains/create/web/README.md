---
type: domain
status: active
updated: 2026-09-13
tags: [aibrain, domain, create, web]
parent: create
---
# create/web — 웹 디자인·프론트엔드 UI (백과사전 표지)

> 예쁘고 빠른 웹/UI를 만드는 검증된 도구·디자인시스템·AI 빌더. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). ⚠️ 이미 있는 것 위에 얹는다 — 프레임워크/컴포넌트 배선은 **vercel 플러그인 스킬**(`vercel:shadcn`·`vercel:nextjs`·`vercel:react-best-practices`)로 라우팅, 디자인 판단은 **artifact-design**(전역), 차트는 **dataviz**(전역). 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 디자인 문법 — 박스·타이포·여백 픽셀 실측 (2026-09-15 · [design-grammar.md](design-grammar.md))
- **정의**: 위 "정보 관계·위계·경계"의 **아래 단계**. 관계 판정이 끝난 뒤 "그래서 몇 pt인가"를 답하는 **조건→결정→수치→좌표** 규칙집이다. 레퍼런스 2장(1284×2778 iOS @3x)을 PIL로 전수 계측했다.
- **핵심 수치**: 테두리 **1pt `#2A2A2A` 한 종류** · radius **12 / 8 / 4pt**(콘텐츠 상자는 높이가 커져도 키우지 않음, pill은 조작 전용) · 카드 padding **12pt 전방향** · 여백 사다리 **8 / 16 / 24pt**(8pt 격자, 오차 0px) · 굵기 **700은 화면당 2군데**·600=객체 이름·400=나머지 · 콘텐츠 잉크 `#E0E0E0`/`#A1A1A1`/`#8C8C8C`, **`#FFFFFF` 0건**.
- **밀도 판정**: 같은 객체가 박스 안 **36pt/줄**, 박스 없이 **14.9pt/줄** — 박스는 같은 내용을 **2.4배** 비싸게 만든다(ref1 y1021–1236 vs ref2 y784–918). "테두리로 밀도 높이기"가 꼼수인 이유의 실측 근거.
- **근거/한계**: 다크·모바일·작업형 2화면 표본. 서체는 `추정: SF Pro`(글리프·메트릭·타입램프 일치), 대안은 `system-ui` 또는 Pretendard. X 좋아요 317건 중 디자인 53건은 **로컬 이미지 0건**(전부 원격 URL)이라 이미지 판독 불가, 수치 제시 파일 1건은 "그림자로 구분"이라는 **반례**로 기록했다. 사용성 효과는 미측정.

### 영감 갤러리 4곳 + transitions.dev 모션 토큰 — 2026-09-23
- **정의**: godly.design(부위별 작품 갤러리) · deck.gallery(기업 덱·리포트 표지) · animos.app(쇼케이스 모션 영상 편집기) · backgrounds.supply(유료 배경 모음) · transitions.dev(웹앱 전환 32종 + 에이전트 스킬 + 모션 토큰 척도)를 직접 열어 보고 배운 것(대표님 지시 "다른 프로젝트에서도 디자인 감각적이고 세련되게").
- **핵심**: 모션은 용도로 고른 토큰 — 열림 250ms / 닫힘 150ms / 툴팁 지연 80ms·사라짐 50ms / 곡선 `cubic-bezier(0.22,1,0.36,1)` / 배율 0.96–0.99 / 교체 흐림 2–3px · `mask-position` 애니메이션 대신 같은 색 커튼을 `transform` 으로 · 표지는 큰 문장 하나 + 모서리 마이크로 메타 · 산세리프 제목 속 한 단어만 이탤릭 세리프 · 부위(히어로·CTA·푸터)별로 레퍼런스를 모은다.
- **근거**: 각 사이트 1440×900 헤드리스 렌더(2026-09-23) · transitions.dev 저장소 `skills/transitions-dev/_root.css`·`build/templates/skill.md.tmpl` · terms(전환 사용·수정 자유, 라이브러리 재배포 금지; CLI MIT) · backgrounds.supply FAQ(상업 사용 가능, 재배포 금지).
- **적용**: 색인·감각 10가지 = [brief-grammar §8-c](skills/impeccable/reference/encyclopedia/brief-grammar.md) · 토큰·재생 규칙 = [animate.motion-grammar §2·§4](skills/impeccable/reference/animate.motion-grammar.md) · 제품 적용은 `미적용`.

### RewampUI 컴포넌트 원본 보관 — 2026-09-23 (`material/rewamp-ui/`)
- **정의**: 복붙용 React + framer-motion 인터랙티브 컴포넌트 75종(텍스트 효과 10·버튼 8·내비 12·배경 20·카드 8 등) 코드 전체를 커밋 `45e2460e` 로 고정해 원본 그대로 보관한 것(대표님 지시 "아예 그냥 그대로 저장").
- **핵심**: 컴포넌트마다 생성 프롬프트가 동봉돼 있고(`componentPrompts.js`), 에이전트 규칙 파일(`src/Agent.md`)로 서체·색 토큰을 강제한다 · 우리 제품엔 대상 스택(Svelte 5 등)으로 다시 쓰고 출처 한 줄을 남긴다 · 미디어(`public/`·`src/assets/`)는 복제하지 않았다.
- **근거**: https://www.rewampui.com · https://github.com/palakonweb/Rewamp-UI (README "you own the code", CLI MIT, 크레딧 "study, remix, or homage") — 2026-09-23 수집, 8종은 헤드리스 Chrome 실렌더 프레임으로 확인.
- **적용**: 색인·빌릴 역할 = [brief-grammar §8-b](skills/impeccable/reference/encyclopedia/brief-grammar.md) · 검증 표본 5건 = [specimens](skills/impeccable/reference/encyclopedia/specimens.md) · 제품 적용은 `미적용`.

### 정보 관계·위계·경계 사용 — 2026-09-10 조사 반영
- **학습**: radius를 줄이는 것만으로 카드 남용은 해결되지 않는다. 비교는 표, 시간 변화는 시계열, 다수 항목 탐색은 목록/상세부터 검토한다. 정렬·타이포·간격으로 그룹을 만든 뒤 필요한 구분선·표면만 더한다.
- **판단 절차**: [제품 레이아웃](skills/impeccable/reference/product.md#layout). 여백은 무조건 확대/축소하지 않고 읽기·비교·탐색 비용으로 판정한다. 중요한 조작·선택·포커스의 경계는 유지한다.
- **근거/한계**: [UIUX 조사 원장](skills/impeccable/reference/encyclopedia/sources.md#2026-09-10--정보-관계와-경계의-사용). Linear2026 개편·디자이너 원문·디자인 갤러리 표본과 NN/G·W3C·Carbon을 대조했다. X 직접 본문 일부 접근 실패, 표본 조사이며 최신 디자인 전수·사용성 효과 입증은 아니다. 사용자 피드백으로 규칙을 보완했으며 앱에 재적용해 검증한 것으로 주장하지 않는다.

### UI/UX 패턴·방법·구현 백과사전 — impeccable 연동 (A · 2026-08-25)
- **정의**: 상황→사용자 과업→정확한 패턴명→상태·접근성·구현→검증을 잇는 [선택형 백과사전](skills/impeccable/reference/encyclopedia.md). 좋아요 사례를 스타일 모음으로 복제하지 않고, 공식 표준과 교차검증해 재사용 가능한 설계 계약으로 정리했다.
- **범위**: UI 패턴 **108종·15분류**([patterns](skills/impeccable/reference/encyclopedia/patterns.md)) · 등록 10개 사이트+로컬 X의 **10,726행 구현 참조 카탈로그·28계약·최신 live probe**([catalog](skills/impeccable/reference/encyclopedia/catalog.md)) · 시각 기초([foundations](skills/impeccable/reference/encyclopedia/foundations.md)) · anti-AI/anti-slop([anti-ai](skills/impeccable/reference/encyclopedia/anti-ai.md)) · HTML/CSS/React 상태·포커스·반응형 구현([implementation](skills/impeccable/reference/encyclopedia/implementation.md)) · UX 조사/IA/테스트/AI UX([process](skills/impeccable/reference/encyclopedia/process.md)) · 다국어·RTL·글로벌 form·포용적 설계([internationalization](skills/impeccable/reference/encyclopedia/internationalization.md)) · [근거 원장](skills/impeccable/reference/encyclopedia/sources.md).
- **근거**: @ddolmange00 좋아요 현행 113건 + 로컬 누적 195건 전수 분류, 디자인 관련 31건과 오분류 후보 재검토; W3C WCAG·WAI-ARIA APG·Apple HIG·Material 3·GOV.UK·Carbon·Polaris·Fluent·Spectrum·Nielsen Norman·Microsoft HAI·Google PAIR 공식/원문 교차검증. KAWAI UI Design Dictionary 108종은 렌더링 원문과 시각 자료를 직접 판독했다.
- **적용**: `impeccable` setup이 새 설계·리디자인·패턴 선택·복합 상호작용·UX 플로우·“AI티/촌스러움” 요청에서 라우터를 읽고 필요한 장만 선택한다. 새롭거나 막연한 디자인에는 anti-AI+catalog+시각 검증 표본이 필수이며, 작업마다 등록 소스 2개와 구현 근거 1개의 최신 항목을 live 확인한 뒤 전체 원장을 검색한다. 패턴 구현에는 patterns+implementation이 필수다. 외부 스킬은 통째 설치하지 않고 검증된 판단 규칙만 흡수했다.

### 컴포넌트·디자인시스템 — shadcn/ui + Radix + Tailwind v4 (A·무료)
- **정의**: shadcn/ui(복붙·코드소유권 100%) + Radix(headless 접근성 primitive) + Tailwind CSS v4(엔진 Rust 재작성).
- **핵심**: 2026 사실상 표준 스택 · 소유권 100%(vendor lock 없음) · **이미 `vercel:shadcn` 스킬 존재** → 그걸로 설치·배선. 대안: DaisyUI(B, JS 0·35테마·빠른 프로토), HeroUI(B).
- **근거**: ui.shadcn.com · radix-ui.com · tailwindcss.com — 현행.
- **적용**: 웹 UI 기본 스택. 테마 시각편집 = tweakcn.

### AI 웹 빌더 — v0 · bolt.new (A·유료 무료티어)
- **정의**: 자연어→UI/풀스택 생성. v0(Vercel, →React/Tailwind, PR·export ✅) · bolt.new(WebContainer 풀스택 프로토, GitHub sync ✅, 토큰 과금).
- **핵심**: **코드 export·소유권 확인됨**(vendor lock 낮음) · Lovable(B)은 export가 유료플랜만+호스팅 soft-lock ⚠️. 빠른 초안용, 정제는 로컬 Claude Code.
- **근거**: v0.dev($20/mo 무료티어) · bolt.new($25/mo) — 가격 2026-07 시점 `변동가능`.
- **적용**: UI/프로토 초안 → shadcn 정리 → 로컬 정제. (AI 생성물 보안 리뷰 권장 — "생성앱 취약점 다수" 주장은 `unverified`이나 pre-push 검수 습관화.)

### 프레임워크 선택 — Next.js · Astro · Vite
- **정의**: 앱/대시보드=Next.js(App Router) · 콘텐츠/마케팅=Astro(JS 0 기본·Lighthouse 100) · 순수 SPA=Vite.
- **핵심**: 용도로 가른다 · Next.js 배선은 `vercel:nextjs` 스킬.
- **근거**: 다출처 현행(2026).
- **적용**: 프로젝트 성격에 매핑.

### 무료 디자인 리소스
- **정의**: 아이콘·UI킷·테마.
- **핵심**: 아이콘 = Lucide(shadcn 기본), Phosphor(weight 변형), Heroicons(Tailwind), Tabler/Hugeicons(최대 커버) — **프로젝트당 1개 고정** · UI킷 = Untitled UI(Figma-first), Preline, Flowbite · Figma→코드 진입 = v0·Untitled UI(Figma 커넥터 연계).
- **근거**: 각 공식 — 현행.
- **적용**: 디자인 일관성 리소스.

### 핵심 워크플로
- **정의**: 실제 되는 흐름.
- **핵심**: ①**UI 초안**: v0 생성→shadcn 정리→Next.js 배선→Vercel 배포. ②**빠른 검증**: bolt.new 30분 프로토→GitHub export→로컬 정제. ③**마케팅 사이트**: Astro+Tailwind.
- **근거**: 조사팀 검증(2026-07-12).
- **적용**: 기존 vercel 스킬 스택과 정합.

### 웹 모션·애니메이션 — Kinetics + Emil Kowalski 스킬 (A·무료 · @좋아요 수확 2026-07-13)
- **정의**: 인터페이스 모션의 "무엇을·어떻게·언제". 두 축 = ①복붙 이펙트 소스 ②taste(판단) 규칙. 정적 UI를 "살아있게" 만드는 층 — 단, 목적 있을 때만.
- **핵심**:
  - **Kinetics** (kinetics.colorion.co · @csaba_kissi) — **스프링 물리** 기반 인터페이스 애니 99종. 각 효과가 **CSS / React / AI프롬프트** 3형으로 복사 + `stiffness`/`damping` 실시간 튜닝 readout. fixed-duration easing 대신 spring(무게감·자연스러움). 예: Card Resize = height spring, JS layout thrash 0.
  - **Emil Kowalski skills** (github.com/emilkowalski/skills · Vercel·Linear 출신 design engineer) — 설치 `npx skills@latest add emilkowalski/skills`. 5종: **improve-animations**(코드베이스 모션 audit→우선순위 plan, read-only·capable model이 판단→cheap model이 실행), **review-animations**(단일 diff 리뷰), **animation-vocabulary**, **apple-design**, **emil-design-eng**. improve-animations의 **8 audit 축** = 목적&빈도 · easing&duration · physicality&origin · interruptibility · performance · accessibility · cohesion&tokens · missed-opportunities. 블로그 emilkowal.ski/ui(7 practical animation tips · agents-with-taste) · 코스 animations.dev.
  - **2026-09-13 배치 소스 추가**: **CSS 스크롤 트리거 애니메이션 네이티브화**(@clockmaker — Chrome/Edge 146 이상에서 CSS만으로 등장 연출; 버전 수치는 트윗 서술 `미확인`, scroll-driven animations API 계열) — JS 라이브러리(GSAP/Lenis) 전에 네이티브 검토 · 복붙 이펙트 소스: **jakubantalik 4종**(gooey 액체 효과·beam 애니메이션 보더·metal 액체금속 보더·orbs thinking orb — 각 서브도메인 데모) · **amicro**(amicro.vercel.app — React 마이크로 인터랙션·전환, CLI로 1개씩 추가) · **transitions.dev**(전환 컴포넌트) · **pixel2motion**(픽셀 로고→구조화 SVG(mark/dot/wordmark)+motion.css+데모 HTML+motion_spec 4종 산출; 리포 URL 부재 `미확인`).
  - **taste 적용 범위**: 입장 ease-out·중단 가능한 전환·reduced motion을 고려하고 고빈도 조작은 대기 비용을 줄인다. 얇은 shadow는 특정 표면을 구분하는 선택지이며 모든 border의 대체재가 아니다. 기존 easing/duration/spring 토큰을 확장하되 실제 과업·상태로 효과를 선택한다.
  - (참고·운영엔 과함) GSAP+Lenis 스크롤 시네마틱(@zeuuss_01) · Three.js hover-card(@Oluwaphilemon1) = 랜딩/마케팅 사례. 운영 대시보드는 상태 변화·선택 연결에 필요한 전환만 검토하며 glass card를 기본 처방으로 삼지 않는다. Claude `/design-sync`(@ClaudeDevs) = 디자인시스템↔repo 양방향 동기화.
- **근거**: kinetics.colorion.co(정독) · github.com/emilkowalski/skills(improve-animations SKILL.md 정독) — 현행. 원천 = @ddolmange00 X 좋아요 수확 2026-07-13.
- **적용**: **STOCKBOT 주식·크립토 대시보드 = "crisp dashboard" 성격**(improve-animations 분류). 놓치면 판단이 달라지는 값·상태 변화에만 피드백을 검토하며, 매 갱신의 flash·pill glow·행 spring을 기본으로 넣지 않는다. 실제 빈도·읽기 방해·reduced motion을 emilkowalski 8축으로 검수한다. 전역 `dataviz`(차트)·`artifact-design`(판단 기준)과 정합.

### 설치된 디자인 스킬 클러스터 — `skills/` 9종 (A~B · 2026-07-19 vetting 통과)
- **정의**: 이 폴더 `skills/`가 SSOT, `~/.claude/skills/`에 **junction**으로 전역 배포 — 전 프로젝트 자동 발동. "고급스러운 UI" 요청의 실행층. (⚠️ 2026-08-16 감사: 구 "symlink 9종" 주장이 실물 0이었음 — 당일 junction 9종 실배선 + setup-windows.ps1 에 배선 편입으로 봉합. 실사용 후보 = brainstorm-web·coupangwings-ai(둘 다 Next.js+Tailwind v4)·aibrain-desktop.)
- **핵심**:
  - **impeccable** (local v3.11.0) — 종합 디자인 스킬의 최상급. `/impeccable [craft|shape|critique|audit|polish|bolder|quieter|typeset|layout|colorize|animate|delight|overdrive|…]` 22커맨드 + 절대금지 패턴(side-stripe·gradient text·hero-metric·eyebrow 스캐폴드) + AI-slop 2차 테스트 + 10,726행 catalog 검색/최신 probe + 로컬 detect 엔진. **각색**: phone-home(버전체크) 차단·`npx impeccable` 사전허용 제거; catalog live check만 사용자 디자인 조사 범위에서 명시적으로 수행.
  - **premium-design** (Kinetic Luxe) — "럭스·에디토리얼·하이엔드" 전용. 13 컴포넌트(TSX) + design-tokens + motion-principles. 트리거: 'premium/luxe/editorial/high end/atelier'.
  - **web-design-guidelines** (vercel-labs) — UI 코드 준수 감사(접근성·UX·베스트프랙티스). ⚠️ 런타임에 vercel-labs raw.githubusercontent 최신 규칙 fetch.
  - **emilkowalski 6종** — 모션 taste층(위 큐레이트 절의 실설치분): improve-animations(8축 audit)·review-animations(diff 리뷰, 명시 호출 전용)·find-animation-opportunities·apple-design·emil-design-eng·animation-vocabulary.
- **근거**: exa fan-out 조사 + 클론 실사(훅·네트워크·전역오염 스캔) 2026-07-19. 비채택(C급·중복) = nodfe·ckw-design·cc-polymath·gregorymm·AIDesigner — [LEDGER](../../../guide/LEDGER.md) 기록.
- **적용**: 판단=artifact-design·frontend-design → 실행=impeccable(일반)/premium-design(럭스) → 모션=emilkowalski+Kinetics → 감사=web-design-guidelines·`/impeccable audit`.

### 섹션 레이아웃 패턴집 — 헤더/내비 16종 · 리뷰 섹션 16종 (2026-08-16 좋아요 2차 패스 — 이미지 전량 판독)
- **정의**: 일본 웹디자인 계정(@dezainaz_ceo)의 업종별 실 UI 목업 32종에서 추출한 레이아웃 규칙.
- **핵심**:
  - **헤더/내비 규칙 3**: ①업종이 헤더 정보 우선순위를 결정(클리닉=진료시간·전화 / EC=검색·카트 / 지자체=접근성·문자크기 / B2B=사업영역 타일 / 그룹사=계열사 전환 탭) ②CTA는 아웃라인(보조)+솔리드(주) 2단 위계 ③정보량 많으면 유틸/주내비/카테고리 2~3단 분리.
  - **리뷰 섹션**: 기본형(인용 나열)에서 확장하는 축 4종 = 여정형·비교형(Before/After)·Q&A형·필터형 · 신뢰장치 = 아바타 이니셜+역할 라벨(실명·사진 없이 성립) · 분량 규칙 = 후기 20+건이면 필터/탭, 3~4건은 카드 그리드.
  - 대표 변형: 플로팅 pill·메가메뉴 3열·개발자문서(⌘K 검색+버전 셀렉터)·세로 탭 전환·캐러셀(중앙 활성+peek)·비디오 후기 등.
- **근거**: @dezainaz_ceo 목업 2세트 32종 이미지 직접 판독(2026-08-16 2차 패스)
- **적용**: 웹 프로젝트 헤더·후기 섹션 설계 시 1차 패턴 사전 — impeccable/premium-design 실행 전 구조 결정 입력.

### 무료 API·보일러플레이트 카탈로그 (2026-08-16 좋아요 배치)
- **정의**: 앱/프로토타입 제작 시 바로 쓰는 무료 리소스 레포 2종.
- **핵심**:
  - **public-apis**(github.com/public-apis/public-apis) — 무료 공개 API 최대 큐레이션(30+ 카테고리: finance·news·weather·games 등, 다수 무인증). 프로토타입 데이터 소스 1차 참조처. star 수치는 미검증.
  - **shadcndashboard** — shadcn/ui + Base UI + Next.js + Tailwind v4 admin dashboard kit. 위 "컴포넌트·디자인시스템" 표준 스택과 동일 계열 — 관리자 패널 보일러플레이트 후보(리포 URL 본문 부재 — 사용 전 실물 확인).
- **근거**: @FareaNFts·@TheTechDiggest (2026-08-16 X likes)
- **적용**: `미적용` — 신규 웹 프로젝트 시 1차 참조.

### 소비자 웹앱 런치 보안 체크리스트 (실서비스 소프트런치 실적용 — origin=project:dongnefriends)
- **정의**: 실사용자(특히 특정 커뮤니티·학교 등 닫힌 집단)를 받는 웹앱을 열기 전 최소한으로 깔아두는 가드 묶음. 전제는 정직하다 — **"해킹 완전 차단"은 불가능**, 비용 대비 실효 있는 층만 쌓는다.
- **핵심**:
  - **세션** — HttpOnly 쿠키 + 토큰은 **원문 저장 금지, 해시(SHA-256)로 저장**. DB가 새도 세션 탈취로 직결되지 않게.
  - **비밀번호** — bcrypt(또는 argon2). 자체 해시·평문·역가역 암호화 금지.
  - **가입 게이트** — 도메인/소속 **allowlist + 메일 인증 코드**. 닫힌 커뮤니티 앱은 이것 하나가 스팸·어뷰징 대부분을 막는다.
  - **관리자면 분리** — 별도 시크릿·별도 쿠키·**브루트포스 레이트리밋**. 관리자 URL은 공유 최소화(무명성은 방어가 아니라 보조).
  - **레이트리밋은 표면별로** — 가입·로그인·인증코드·검증·관리자·업로드·검색·신고 각각. 한 곳만 걸면 나머지로 샌다.
  - **남용 상한(비용 방어)** — 사용자당 리소스 개수 제한(활성 항목 1개 등)·업로드 용량 상한. 보안이 아니라 **요금 폭탄·DB 팽창** 방어다.
  - **차단 계층 3종** — 사용자 상호 차단(UX) · 계정 ban(운영) · IP 차단(수동 + env 영구 목록).
  - **보안 헤더** — `X-Frame-Options`·`nosniff`·HSTS + 프레임워크 지문(`X-Powered-By` 류) 제거.
  - **감사 = 이벤트 링버퍼** — 로그인 실패·레이트리밋 히트를 고정크기 버퍼에 남기고 운영 현황판에 노출(카운트·Top 키·최근 이벤트·외부 연동 상태). **"보이지 않으면 대응도 없다."**
  - **AI 생성 앱 20항목 보강**(@mdjunaidap, 2026-09-04 — "2시간 만든 앱에 20분 더"): API 키 은닉 · Git 히스토리 시크릿 제거 · 공개 DB 키만 노출 · RLS(행 수준 보안) · 민감 데이터 암호화 · 서버측 인증 강제 · 레코드 접근 잠금 · 필드 변조 차단 · 세션 쿠키 보안 · 비밀번호 해시 · 로그인 레이트리밋 · 봇 방어 · 파라미터화 쿼리 · 전 입력 검증 · 사용자 콘텐츠 이스케이프 · 업로드 제한 · API 응답 최소화 · 보안 헤더 · HTTPS 강제 · 의존성 스캔. 위 항목들과 중복이 많지만 **"Claude에게 한 번에 시키는 체크리스트 프롬프트"** 형태라 실행 도구로 유용.
  - **정직한 한계 명시**(이게 이 체크리스트의 핵심 미덕) — ①**서버리스 인메모리 레이트리밋·이벤트는 인스턴스 단위**다: 합산되지 않고 재시작 시 초기화 → 규모가 커지면 공유 스토어(Redis 류)로 승격해야 하며, 그 전까지는 "리밋이 걸린다"고 과신 금지. ②`NEXT_PUBLIC_*` 등 **클라이언트 노출 env는 공개 키로만** — 지도·분석 키가 여기 들어가면 브라우저에서 그대로 읽힌다. 서버 전용 키(REST·메일 앱비번)는 서버 env에서만.
  - **운영 수칙** — 관리자 시크릿 충분히 길게·주기 교체 · 외부 서비스 키 유출 시 즉시 재발급 · 호스팅 대시보드 2FA · 이상 트래픽 시 플랫폼 방화벽/attack mode.
- **근거**: origin=project:dongnefriends 소프트런치 보안 문서(실서비스 적용분 — `dongnefriendsapp/chat/docs/SECURITY.md`). 한계 2건은 문서 자체가 명시한 미해결 항목.
- **적용**: 소비자 웹앱 런치 전 체크. AI 생성 UI는 pre-push 보안 리뷰(위 "AI 웹 빌더" 항목)와 함께. 심화 하드닝(입력 검증·인증·외부 연동 일반론)은 별도 참고팩이 `_vendor`에 회수돼 있으나 **미승격 = 실행 스킬 아님**(승격 절차 = [main/skills README](../../../main/skills/README.md)).

### 에이전트용 디자인 규범 단일 파일 — design.md 계열 (2026-09-13 · 채택할 것은 "도구"가 아니라 "관행")
- **정의**: 브랜드·제품의 시각 체계(토큰·타이포·간격·컴포넌트·금지 패턴)를 **에이전트가 URL/경로 하나로 읽는 단일 Markdown**으로 두고, 리포 밖 일회성 페이지(리포트·제안서·벤치·브리프)까지 일관되게 만드는 관행.
- **핵심**:
  - **Vercel design.md**(vercel.com/design.md — 1차 원문 fetch로 구조 확인): 4부 = ①맥락·철학(독자 중심·근거 무결성) ②**우선순위 순서**(요구 충돌 시 무엇이 이기나 번호 목록) ③**4패스 워크플로**(frame→compose→implement→verify) ④권위 시각 체계(Geist 타이포 역할명·토큰·**공개 클래스명 = 발행된 API, 동의어 발명 금지**·`--vbg-*` 토큰만 읽는 커스텀 CSS·시맨틱 HTML 자식 규정·WCAG 목표). 끝에 **내부 수정 체크리스트**(첫 읽기·언어 정밀·위계·타이포·근거 인코딩·절제·테마/반응형·신뢰) — 단 *"결과물만 내고 점수·과정 일지·자기비판은 노출하지 말라"*(§7-7② reasoning-echo 금지와 같은 방향). @lucas_flatwhite 요지 = "design.md + 스타일시트 + 평가 루프".
  - **동형 자원**: design.ricoui.com/brands(Apple·Airbnb·Stripe·Notion 등 실브랜드 DESIGN.md 모음 — 학습용, 무단 브랜드 복제 금지) · **Open Analytics DESIGN-SKILL**(`npx getopen-design` — 출시 제품의 실값: 색·squircle·스프링 7종·컴포넌트 레시피 12·레이아웃/모션/랜딩/카피 가이드, MIT; 리포 URL 트윗 부재) · **ui-ux-pro-max-skill**(`nextlevelbuilder/ui-ux-pro-max-skill`, MIT, 127k★ — 업종별 규칙 192·UI 스타일 79·타이포 조합 74·팔레트 192·안티패턴; "코드 전에 디자인 시스템부터 생성") · **jakubkrehel/skills**(MIT, 6.4k★ — `/interface-review`: UI·타이포·레이아웃·색·카피·접근성 다축 검토) · ui-skills.com 상위 5(emil-design-eng·make-interfaces-feel-better·12-principles-of-animation·fixing-accessibility·shadcn — 앞 둘은 이미 설치 클러스터) · "Taste" 스킬(@AI_Caffeine·@alextalksai — 무드 선결정→레이아웃/모션/밀도 조절→AI 템플릿 냄새 차단; 리포 **미확인**, gh 검색 불일치) · skillry.dev·hub.cocoloop.cn(스킬 마켓 — 미검증 마켓 설치 금지).
  - **판정**: 실행층은 이미 impeccable·premium-design·emilkowalski 클러스터가 있다 → 외부 스킬 추가 설치 없음. **가져갈 것 = "프로젝트마다 design.md 1파일" 관행**(우선순위 순서·발행 API·토큰만·금지 패턴·내부 체크리스트 5요소) — 커맨더센터·STOCKBOT 대시보드·aibrain-desktop이 각자 다른 시각 규칙으로 흩어지는 문제의 해법. ui-ux-pro-max의 "업종별 안티패턴" 표는 impeccable anti-ai 장과 대조해 빠진 것만 흡수.
- **근거**: vercel.com/design.md(2026-09-13 fetch) · @lucas_flatwhite·@midudev·@uaghazadae·@tom_doerr·@robiartec·@jakubkrehel·@SubhanHQ·@ImranUxi·@EXM7777·@AI_Caffeine·@alextalksai·@trendtech33566 (12건 교차 — 같은 요구의 반복)
- **적용**: 실행 계획 [sources/final/x-likes-2026-09-system-upgrades.md](../../../sources/final/x-likes-2026-09-system-upgrades.md) §B·§E — 커맨더센터부터 design.md 1파일.

### 에이전트 UI 컴포넌트·렌더링 벤치 — aicss.dev · Generative UI Bench (2026-09-13)
- **정의**: "에이전트 화면"(thinking·tool call·스트리밍 텍스트·diff·표)을 처음부터 만들지 않기 위한 컴포넌트 라이브러리 + 모델/포맷별 UI 렌더링 벤치.
- **핵심**: **aicss.dev**(@guillaume_rygn — 에이전트 전용 UI 컴포넌트: thinking·tool calls·stream·diffs·tables 복붙) — 커맨더센터 대화 탭·Team OS 세션 카드의 1차 참조(직접 설치 대신 패턴 판독) · **Generative UI Bench**(@rabi_guha — OpenUI·Google A2UI·Vercel json-render를 6 프로바이더×1000+ 런으로 구조 유효성·실패 모드·토큰·렌더 시간 측정, 방법론·코드 공개 주장) — 에이전트가 UI를 **데이터(JSON)로 내고 렌더러가 그리는** 방식이 표준화 중이라는 신호; 우리 커맨더센터 패널(`panels` kind jsonl/http/md)이 같은 방향.
- **근거**: @guillaume_rygn·@rabi_guha (2026-08~09) — 사이트 실존만, 품질 미실측.
- **적용**: `미적용` — 커맨더센터 대화/세션 화면 개편 시 참조.

### 무료 정적 호스팅 — Cloudflare Pages (2026-09-13)
- **정의**: 정적 사이트를 무료로 배포하는 기본 선택지.
- **핵심**: GitHub 연결 또는 폴더 드래그 배포 · 무료 = 대역폭 무제한·월 500 빌드·2만 파일·커스텀 도메인 100·자동 SSL·CDN · Functions는 일 10만 요청(@Krongggggg 서술 — 한도 수치는 공식 요금표 재확인 대상 `변동가능`). 정적 리포트·데모·팀 HTML 배포 기본값. (같은 트윗의 주식 매수 권유는 폐기.)
- **근거**: @Krongggggg (2026-08-05)
- **적용**: aibrain 팀 HTML·정적 산출물 외부 공유가 필요할 때 1순위.

### 2026-09-13 좋아요 관찰 (비등재)
- **시각 편집 후 코드 반영**(pen.dev — 지시로 UI 생성·화면에서 직접 수정·코드 반영, Claude Code/Codex 연동, 무료 · WebEditor — 브라우저 HTML 직접 편집) — "사소한 UI 수정마다 토큰 소모" 문제의 해법 방향. Claude Code `design` 캔버스가 같은 역할 → 외부 도구 미도입, 요구는 인정.
- **모바일 토큰 세트**(@Hartdrawss: Inter Tight 22/28 −0.7px 제목 · 14.5/18 본문 · 버튼 38~46px 원형 inset 하이라이트 · 카드 12~18px 반경·**보더 대신 레이어드 섀도** · 구분선 1px var(--track)) — impeccable foundations와 대조용 수치 샘플, 단독 항목 아님.
- 갤러리·에피소드형(inspora·bestdesignsonx·Layers·toolfolio·Astryx 170 컴포넌트·Hugeicons·Tabler·배경/그라디언트 모음·QR 트리·팝업 16선·대시보드 16선 이미지) — catalog probe 대상, 등재 없음.
- **Finviz Matrix**(신규 시각화 도구 발표) — 제품 공지, 미등재.

## 기존 aibrain 매핑 (중복 회피)
- artifact-design(전역)=디자인 판단 기준 · dataviz(전역)=차트 · vercel:{shadcn,nextjs,react-best-practices}(플러그인)=배선 · Figma 커넥터=디자인 진입. 이 문서=그 위 *큐레이트 지도*(무엇을 언제).

## 2026-07-26 좋아요 관찰 (흡수·비등재)
- **UI 디테일/모션 아카이브 사이트**(@VibeEverything) — Kinetics·emilkowalski 스킬이 이미 커버 → 신규 항목 없음, 실행층 유지.
- **Apple HIG** — 공개 문서 재공유일 뿐 · apple-design 스킬 경로로 충분.
- **Awesome-design-md**("Figma for agents") 리스트클 — impeccable/premium-design과 중복 위험 · 설치 전 스킵.
