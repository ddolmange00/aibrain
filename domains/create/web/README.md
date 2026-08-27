---
type: domain
status: active
updated: 2026-08-25
tags: [aibrain, domain, create, web]
parent: create
---
# create/web — 웹 디자인·프론트엔드 UI (백과사전 표지)

> 예쁘고 빠른 웹/UI를 만드는 검증된 도구·디자인시스템·AI 빌더. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). ⚠️ 이미 있는 것 위에 얹는다 — 프레임워크/컴포넌트 배선은 **vercel 플러그인 스킬**(`vercel:shadcn`·`vercel:nextjs`·`vercel:react-best-practices`)로 라우팅, 디자인 판단은 **artifact-design**(전역), 차트는 **dataviz**(전역). 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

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
  - **taste 규칙 요체**(emilkowalski, 실측): enter 애니 = ease-**out**(ease-in 금지 — sluggish) · solid border 대신 **semi-transparent shadow** · **100+/day 고빈도 요소**(hover·command·list)일수록 더 미세·빠름 · keyboard action은 애니 금지 · `prefers-reduced-motion` + interruptible 필수 · 기존 easing/duration/spring 토큰을 **확장**(병렬 신설 금지).
  - (참고·운영엔 과함) GSAP+Lenis 스크롤 시네마틱(@zeuuss_01) · Three.js hover-card(@Oluwaphilemon1) = 랜딩/마케팅용. 운영 대시보드엔 **glass card·부드러운 전환만** 선별 채용. Claude `/design-sync`(@ClaudeDevs) = 디자인시스템↔repo 양방향 동기화.
- **근거**: kinetics.colorion.co(정독) · github.com/emilkowalski/skills(improve-animations SKILL.md 정독) — 현행. 원천 = @ddolmange00 X 좋아요 수확 2026-07-13.
- **적용**: **STOCKBOT 주식·크립토 대시보드 = "crisp dashboard" 성격**(improve-animations 분류) → **절제된 운영형**: 값 변화 flash · 상태 pill glow · 행 enter spring · skeleton 로더만. 고빈도(자동갱신 10초)는 미세·조용·빠르게, 나머지 무동작. Kinetics에서 spring CSS 복붙 → emilkowalski 8축으로 audit. 전역 `dataviz`(차트)·`artifact-design`(판단 기준)과 정합.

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
  - **정직한 한계 명시**(이게 이 체크리스트의 핵심 미덕) — ①**서버리스 인메모리 레이트리밋·이벤트는 인스턴스 단위**다: 합산되지 않고 재시작 시 초기화 → 규모가 커지면 공유 스토어(Redis 류)로 승격해야 하며, 그 전까지는 "리밋이 걸린다"고 과신 금지. ②`NEXT_PUBLIC_*` 등 **클라이언트 노출 env는 공개 키로만** — 지도·분석 키가 여기 들어가면 브라우저에서 그대로 읽힌다. 서버 전용 키(REST·메일 앱비번)는 서버 env에서만.
  - **운영 수칙** — 관리자 시크릿 충분히 길게·주기 교체 · 외부 서비스 키 유출 시 즉시 재발급 · 호스팅 대시보드 2FA · 이상 트래픽 시 플랫폼 방화벽/attack mode.
- **근거**: origin=project:dongnefriends 소프트런치 보안 문서(실서비스 적용분 — `dongnefriendsapp/chat/docs/SECURITY.md`). 한계 2건은 문서 자체가 명시한 미해결 항목.
- **적용**: 소비자 웹앱 런치 전 체크. AI 생성 UI는 pre-push 보안 리뷰(위 "AI 웹 빌더" 항목)와 함께. 심화 하드닝(입력 검증·인증·외부 연동 일반론)은 별도 참고팩이 `_vendor`에 회수돼 있으나 **미승격 = 실행 스킬 아님**(승격 절차 = [main/skills README](../../../main/skills/README.md)).

## 기존 aibrain 매핑 (중복 회피)
- artifact-design(전역)=디자인 판단 기준 · dataviz(전역)=차트 · vercel:{shadcn,nextjs,react-best-practices}(플러그인)=배선 · Figma 커넥터=디자인 진입. 이 문서=그 위 *큐레이트 지도*(무엇을 언제).

## 2026-07-26 좋아요 관찰 (흡수·비등재)
- **UI 디테일/모션 아카이브 사이트**(@VibeEverything) — Kinetics·emilkowalski 스킬이 이미 커버 → 신규 항목 없음, 실행층 유지.
- **Apple HIG** — 공개 문서 재공유일 뿐 · apple-design 스킬 경로로 충분.
- **Awesome-design-md**("Figma for agents") 리스트클 — impeccable/premium-design과 중복 위험 · 설치 전 스킵.
