---
type: domain
status: active
updated: 2026-08-16
tags: [aibrain, domain, create, web]
parent: create
---
# create/web — 웹 디자인·프론트엔드 UI (백과사전 표지)

> 예쁘고 빠른 웹/UI를 만드는 검증된 도구·디자인시스템·AI 빌더. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). ⚠️ 이미 있는 것 위에 얹는다 — 프레임워크/컴포넌트 배선은 **vercel 플러그인 스킬**(`vercel:shadcn`·`vercel:nextjs`·`vercel:react-best-practices`)로 라우팅, 디자인 판단은 **artifact-design**(전역), 차트는 **dataviz**(전역). 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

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

### 설치된 디자인 스킬 클러스터 — `skills/` 9종 (A~B · 2026-07-19 vetting 통과·전역 symlink)
- **정의**: 이 폴더 `skills/`가 SSOT, `~/.claude/skills/`에 symlink — 전 프로젝트 자동 발동. "고급스러운 UI" 요청의 실행층.
- **핵심**:
  - **impeccable** (pbakaus v3.9.1) — 종합 디자인 스킬의 최상급. `/impeccable [craft|shape|critique|audit|polish|bolder|quieter|typeset|layout|colorize|animate|delight|overdrive|…]` 22커맨드 + 절대금지 패턴(side-stripe·gradient text·hero-metric·eyebrow 스캐폴드) + AI-slop 2차 테스트 + 로컬 detect 엔진. **각색**: phone-home(버전체크) 차단·`npx impeccable` 사전허용 제거 — 스크립트는 전부 로컬·무네트워크.
  - **premium-design** (Kinetic Luxe) — "럭스·에디토리얼·하이엔드" 전용. 13 컴포넌트(TSX) + design-tokens + motion-principles. 트리거: 'premium/luxe/editorial/high end/atelier'.
  - **web-design-guidelines** (vercel-labs) — UI 코드 준수 감사(접근성·UX·베스트프랙티스). ⚠️ 런타임에 vercel-labs raw.githubusercontent 최신 규칙 fetch.
  - **emilkowalski 6종** — 모션 taste층(위 큐레이트 절의 실설치분): improve-animations(8축 audit)·review-animations(diff 리뷰, 명시 호출 전용)·find-animation-opportunities·apple-design·emil-design-eng·animation-vocabulary.
- **근거**: exa fan-out 조사 + 클론 실사(훅·네트워크·전역오염 스캔) 2026-07-19. 비채택(C급·중복) = nodfe·ckw-design·cc-polymath·gregorymm·AIDesigner — [LEDGER](../../../guide/LEDGER.md) 기록.
- **적용**: 판단=artifact-design·frontend-design → 실행=impeccable(일반)/premium-design(럭스) → 모션=emilkowalski+Kinetics → 감사=web-design-guidelines·`/impeccable audit`.

### 무료 API·보일러플레이트 카탈로그 (2026-08-16 좋아요 배치)
- **정의**: 앱/프로토타입 제작 시 바로 쓰는 무료 리소스 레포 2종.
- **핵심**:
  - **public-apis**(github.com/public-apis/public-apis) — 무료 공개 API 최대 큐레이션(30+ 카테고리: finance·news·weather·games 등, 다수 무인증). 프로토타입 데이터 소스 1차 참조처. star 수치는 미검증.
  - **shadcndashboard** — shadcn/ui + Base UI + Next.js + Tailwind v4 admin dashboard kit. 위 "컴포넌트·디자인시스템" 표준 스택과 동일 계열 — 관리자 패널 보일러플레이트 후보(리포 URL 본문 부재 — 사용 전 실물 확인).
- **근거**: @FareaNFts·@TheTechDiggest (2026-08-16 X likes)
- **적용**: `미적용` — 신규 웹 프로젝트 시 1차 참조.

## 기존 aibrain 매핑 (중복 회피)
- artifact-design(전역)=디자인 판단 기준 · dataviz(전역)=차트 · vercel:{shadcn,nextjs,react-best-practices}(플러그인)=배선 · Figma 커넥터=디자인 진입. 이 문서=그 위 *큐레이트 지도*(무엇을 언제).

## 2026-07-26 좋아요 관찰 (흡수·비등재)
- **UI 디테일/모션 아카이브 사이트**(@VibeEverything) — Kinetics·emilkowalski 스킬이 이미 커버 → 신규 항목 없음, 실행층 유지.
- **Apple HIG** — 공개 문서 재공유일 뿐 · apple-design 스킬 경로로 충분.
- **Awesome-design-md**("Figma for agents") 리스트클 — impeccable/premium-design과 중복 위험 · 설치 전 스킵.
