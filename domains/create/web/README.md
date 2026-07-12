---
type: domain
status: active
updated: 2026-07-12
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

## 기존 aibrain 매핑 (중복 회피)
- artifact-design(전역)=디자인 판단 기준 · dataviz(전역)=차트 · vercel:{shadcn,nextjs,react-best-practices}(플러그인)=배선 · Figma 커넥터=디자인 진입. 이 문서=그 위 *큐레이트 지도*(무엇을 언제).
