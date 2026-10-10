---
type: reference
status: active
updated: 2026-10-07
tags: [aibrain, domain, create, web, design, references, inspiration]
parent: create/web
recheck: 2027-01-01
title: 디자인 레퍼런스 사이트 — 상황별로 어디를 열까 (95곳, 2026-10-03 확인 · 2026-10-05 컴포넌트 라이브러리 7곳 추가 · 2026-10-06 Prompt Motion 추가 · 2026-10-07 셰이더·데이터 화면 도구 6곳 추가)
summary: 상황별로 어느 디자인 레퍼런스 사이트를 열지 — 사이트 목록과 용도.
skills: [impeccable]
---
# 디자인 레퍼런스 사이트 — 상황별로 어디를 열까 (95곳, 2026-10-03 확인 · 2026-10-05 컴포넌트 라이브러리 7곳 추가 · 2026-10-06 Prompt Motion 추가 · 2026-10-07 셰이더·데이터 화면 도구 6곳 추가)

> **왜**: 대표님 지시(2026-10-03) — "behance 뿐 아니라 여러 디자인 사이트 … 조사해서 스킬 지침에 박아두고 … 어느 디자인 사이트를 참고하는지 볼 수 있게".
> **쓰는 법**: 맨 아래 "상황 → 먼저 열 곳"에서 지금 만드는 화면의 상황을 찾아 2–4곳을 연다. 빌린 것은 [design-feedback.md](design-feedback.md) 원장의 "참고한 사이트·작품" 칸과 결과물에 `요소 ← 사이트·작품`으로 남긴다. 스킬 연결 = [impeccable SKILL.md "레퍼런스 · 피드백 루프"](skills/impeccable/SKILL.md).
> **근거 등급**: "확인" 칸 = 2026-10-03 로컬 헤드리스 브라우저(`moli fetch`)로 직접 연 결과 = **P1(내 실행 출력)**. 요금·개수 = 각 사이트 자기 표기(P1 공식, 단 바뀔 수 있음). "[추정]"·"미검증" 표시는 직접 확인하지 않은 사용 팁. 조사 뒤 4곳(노트폴리오·Mobile Patterns·Mobbin 요금·Spotted in Prod)을 다시 열어 표와 일치함을 확인했다.
> **재검증**: 도구류 90일 규칙 → **2027-01-01**에 생사·요금·리다이렉트를 다시 본다. 지나면 지우지 말고 `stale:` 표기.
> **2026-10-05 추가**: 대표님이 전달한 X 게시물 "Opus 5.5 / Sonnet 5.5로 UI를 만든다면 북마크 필수 10개 리소스"의 10곳. 셋(Component Gallery·Uiverse·21st.dev)은 이미 있어 확인 날짜만 갱신했고, 일곱(shadcn/ui·Aceternity UI·Magic UI·Motion Primitives·jiro.build는 §5, Spline·Unicorn Studio는 §6)을 새로 넣었다. 확인 = 헤드리스 렌더 + 페이지 텍스트 + 오픈소스 3곳 GitHub 소스. 무엇을 빌리고 무엇을 빌리지 않을지는 [brief-grammar §8-d](skills/impeccable/reference/encyclopedia/brief-grammar.md), 라이브러리 기본 모션 값은 [animate.motion-grammar §2 교차 확인](skills/impeccable/reference/animate.motion-grammar.md).
> **2026-10-07 추가**: 대표님이 전달한 Shaders(shader-effects-inc/shaders)와, STOCKBOT 트레이딩 데스크 개선 조사에서 나온 데이터 화면 도구 5곳(LWC plugin-examples·uPlot·Perspective·sigma.js는 §11, Motion은 §6). 확인 = 공식 저장소·문서·npm/bundlephobia 페이지를 웹으로 읽은 결과(P1 공식 문서, 헤드리스 렌더 아님). 크기·GPU 메모리·프레임 비용은 **우리 화면에서 실측하지 않았다**. 같은 조사의 임베딩·벡터 도구(EmbeddingGemma 2·LanceDB 등)는 [ai/models](../../ai/models/README.md) "임베딩·벡터 검색" 절.
> **관계**: [brief-grammar §8-c](skills/impeccable/reference/encyclopedia/brief-grammar.md)(2026-09-23 영감 갤러리 4곳 + transitions.dev 상세)는 그대로 두고 여기서 가리킨다. 그중 godly.design은 이제 recent.design으로 연결된다(아래 §3·§2 표).

## 0. 제품 레퍼런스 — 실제 비행 앱 (사이트가 아니라 앱 자체)

| 앱 | 무엇을 빌렸나 / 빌릴 만한 것 | 확인 |
|---|---|---|
| **Flighty** (https://flighty.com) | 비행 추적 앱 — 어두운 바탕 위 큰 숫자·한 가지 강조색, 상태 타임라인. Figma Community에 "Flighty App" 재현 파일 있음(위 조사 §3) | 사이트 alive(2026-10-03 헤드리스 화면 확인) |
| Flightradar24 | time_count 지도 위 정보창(어두운 제목 띠·큰 주황 ID·가는 선 칸) | 2026-10-03 이전 세션 조사(time_count STATUS v0.9.0) — 이번에 재확인 안 함 |
| Locus Map · ForeFlight · Garmin Pilot | time_count 밝은 지도·가장자리에 붙은 정보 띠·AppShape 규칙 | 2026-10-03 이전 세션 조사(time_count STATUS v0.8.1) — 재확인 안 함 |


목적: 앱·웹 UI를 설계하기 전에 에이전트가 상황에 맞는 참고 사이트를 대표님께 묻지 않고 고를 수 있게 한다.

확인 방법: 로컬 헤드리스 브라우저 `moli fetch`(json·markdown, networkidle → load → domcontentloaded 순으로 재시도)로 각 URL을 실제로 열었다. 헤드리스에서 막힌 곳은 `curl`로 HTTP 상태와 `<title>`만 추가 확인했다. 로그인, 결제, 캡차 우회는 하지 않았다.

- "확인" 칸은 2026-10-03에 직접 본 내용만 적었다. 본문을 못 본 곳은 "내용 미확인"으로 표시했다.
- "접근" 칸의 가격은 해당 사이트의 /pricing 페이지에서 본 문구다. 요금 페이지가 없거나 열지 못한 곳은 "요금 미확인"으로 적었다.
- "검색 요령"에서 [확인]은 페이지에서 실제로 본 필터·경로이고, [추정]은 직접 검증하지 않은 사용 팁이다.

상태 요약(표의 행 기준, 서로 다른 사이트 89곳):
- 정상 79곳(2026-10-05 추가 7곳 포함 — Spline은 홈 본문이 헤드리스에서 클라이언트 오류였고 요금·예시·문서 페이지는 열림). 여기에는 다음이 포함된다.
  - Pttrns: 변질 의심
  - Cosmos: 루트 주소만 오류
  - Typewolf: 갱신이 멈췄을 수 있음
  - OGQ 그라폴리오: 마켓으로 바뀜
- 리다이렉트만 남은 이름 3곳(Screenlane, UI Sources, UI Movement). Godly→Recent와 scrnshts→ScreensDesign은 옮겨간 사이트의 행에 함께 적었다.
- 헤드리스에서 차단됨 3곳(Awwwards, Pinterest, Saaspo). 본문 미확인.
- 종료·사망 4곳(Mobile Patterns, UXArchive, UI Garage, 네이버 그라폴리오).

---

## 1. 모바일 앱 화면·흐름 (실제 출시 앱)

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Mobbin** | https://mobbin.com | 실제 출시된 iOS·웹 앱의 화면, 흐름, UI 요소 라이브러리. 홈 표기는 "1,428 apps, 621,500+ screens, 323,900 flows". | 실제 앱의 탭 바, 바텀시트, 설정, 온보딩, 페이월 흐름을 비교할 때. 네이티브 앱 리디자인의 1순위. | [확인] Screens / UI Elements / Flows / Text in Screenshots 탭이 있음. 패턴명(Bottom Sheet, Toast, Dialog, Settings, Onboarding 등)으로 찾음. [추정] Android 앱은 적거나 없음(홈 표기는 iOS·Web). | 무료 가입 시 앱 열람 "Limited", 컬렉션 최대 3개. Pro는 ₩14,000/월(연간 결제). `/discover/...`는 비로그인이면 로그인 페이지로 리다이렉트됨. | alive. 홈과 요금표는 열림. 둘러보기 화면은 로그인 필요. |
| **Refero** | https://refero.design | 웹앱·iOS 실제 제품 화면과 흐름. 이미지 검색과 "Research mode"(작업을 설명하면 참고 화면과 분석을 돌려줌), MCP 연결 기능이 있음. | 웹앱·SaaS 대시보드, 빈 상태, 결제 화면, 다크 모드 화면을 실제 제품 기준으로 볼 때. | [확인] Page Types(Dashboard, Paywall, Log In, 404 등)와 패턴(Dark Mode, Money Transfer, Calendar booking 등) 분류가 있음. 이미지 업로드로 비슷한 디자인을 찾을 수 있음. | 무료는 라이브러리의 약 3%만 열람. Pro $10/월(연 $120), Team $12/석. | alive |
| **Page Flows** | https://pageflows.com | iOS·Android·웹·이메일의 실제 사용자 흐름. 화면 녹화와 스크린 위주. | 가입, 로그인, 결제, 예약(Booking) 같은 다단계 흐름을 순서대로 볼 때. Android 흐름이 필요할 때. | [확인] 상단 탭 iOS / Android / Web / Email. Popular Flows(Onboarding, Booking, Buying, Chat), Screens(Sign Up, Dashboard, Search), UI Elements(Bottom sheet, Tabs) 분류. | 무료 플랜 없음. 3일 체험 후 $8.25~13/월. 홈의 일부 미리보기는 볼 수 있음. | alive. Screenlane과 UI Movement가 이 사이트로 리다이렉트됨. |
| **ScreensDesign** | https://screensdesign.com | iOS 상위 앱 2,746개의 전체 세션 녹화, 온보딩, 페이월, 스토어 스크린샷, 매출 추정치. | 앱스토어 스크린샷, 온보딩, 구독 페이월을 설계할 때(수익화 화면). | [확인] App Store Screens, Animation Explorer, Web Onboardings 메뉴. 카테고리별 탐색("acne tracker apps" 등). | Pro $24.92/월(연 $299). 무료 범위는 미확인. | alive. UI Sources(uisources.com)와 scrnshts.club이 이 사이트로 리다이렉트됨. |
| **Spotted in Prod** | https://www.spottedinprod.com | 실제 iOS 앱의 인상적인 디테일과 인터랙션 클립. | 마이크로 인터랙션, 제스처, 지도·차트·조밀한 UI의 실제 사례가 필요할 때. | [확인] 스타일 태그(Dense UI, Technical, Monochrome, Map, Chart, Data Viz, Liquid Glass, Waveform 등)와 제스처 태그(Long Press, Scrub, Pinch, Drag 등). 항공·계기형 화면은 Dense UI, Technical, Map, Data Viz 태그로 찾음. | 요금 페이지 없음(/pricing 404). 홈은 비로그인으로 열람됨. | alive |
| **Nicelydone** | https://nicelydone.club | 웹앱(SaaS) 화면, 컴포넌트, 흐름. 표기는 208,528 screens(Linear, Notion, Stripe 등). | SaaS의 설정, 초대, 빈 상태, 다운그레이드 같은 세부 흐름을 볼 때. | [확인] 흐름명 예시: "Delete account - Dropbox", "Empty state - Descript". | $0 무료 계정 있음(범위 미확인). Solo $15/월(연간). | alive |
| **Collect UI** | https://collectui.com | 매일 큐레이션되는 UI 샷 모음(카테고리별). | 특정 화면 유형(로그인, 캘린더 등)의 콘셉트 아이디어를 빠르게 훑을 때. | [확인] Categories, Trending 메뉴. [추정] Daily UI 챌린지 주제별로 분류됨. | 무료 열람 | alive. 콘셉트 샷 위주. |
| **Checklist Design** | https://www.checklist.design | 화면·컴포넌트·흐름별로 빠뜨리기 쉬운 요소의 체크리스트와 예시. | 설계를 마친 뒤 누락 검수(Map View, Login, Settings, Empty State, Tokens 등). | [확인] Mobile app / Web app / Website / Design system / Flows로 나뉨. Figma 플러그인과 Agent skill이 있음. | 요금 페이지 없음(/pricing 404). 열람은 무료로 보임. | alive |
| **UI-Patterns** | https://ui-patterns.com | UI 디자인 패턴 정의 사전과 스크린샷. | 패턴의 이름, 쓰임새, 문제·해법을 확인할 때. | [확인] Design Patterns, Screenshots 메뉴. | 패턴 열람은 무료. 카드덱은 $49부터 유료. | alive |
| **Growth.Design** | https://growth.design | 제품 UX 사례를 만화 형식으로 분석한 케이스 스터디. | 온보딩, 전환, 심리 원칙 근거가 필요할 때. | [확인] Case Studies, Principles 메뉴. | 무료 가입(이메일) | alive |
| Pttrns | https://www.pttrns.com | 옛 모바일 패턴 라이브러리. 현재는 WordPress 블로그 형태(Canva, Troubleshoot 카테고리, 광고 픽셀)이고 패턴 DB는 로그인 뒤에 있음. | 쓰지 않는 것이 좋음. | — | 가입 필요(내용 미검증) | alive지만 **변질 의심. 비추천.** |
| ~~Screenlane~~ | https://screenlane.com | → pageflows.com으로 리다이렉트 | — | — | — | redirect |
| ~~UI Sources~~ | https://www.uisources.com | → screensdesign.com으로 리다이렉트 | — | — | — | redirect |
| ~~UI Movement~~ | https://uimovement.com | → pageflows.com으로 리다이렉트 | — | — | — | redirect |
| ~~Mobile Patterns~~ | https://www.mobile-patterns.com | 404 Error | — | — | — | **dead** |
| ~~UXArchive~~ | https://uxarchive.com | Cloudflare 오류 "DNS points to prohibited IP" | — | — | — | **dead** |
| ~~UI Garage~~ | https://www.uigarage.net | "UI Garage is closing down" 종료 공지 | — | — | — | **closed** |

## 2. 웹·랜딩 페이지

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Land-book** | https://land-book.com | 웹사이트 갤러리. Websites, Sections, Mobile, Motion 분류. | 랜딩 페이지 전체 구성과 섹션 단위(히어로, 가격표)를 볼 때. | [확인] Sections 카테고리에서 섹션 단위로 탐색. | 요금 페이지 없음(/pricing 404). Pro 버튼은 있음. 열람은 무료. | alive |
| **Lapa Ninja** | https://www.lapa.ninja | 랜딩 페이지 7,500개 이상과 무료 템플릿·리소스. | 업종별 랜딩 사례(SaaS, Fintech, AI, App 등)를 볼 때. | [확인] 카테고리 수가 표시됨(SaaS 691, App 780, Bento Grid 75 등). | 열람 무료. PRO 있음. | alive. 첫 시도에서는 본문이 렌더되지 않았고 재시도에서 열림. |
| **Recent (구 Godly)** | https://recent.design | 웹, 인터페이스, 브랜딩, 모션 큐레이션. OG Images, App Screenshots, App Icons 분류가 있음. | 최신 감도 높은 웹·인터페이스 무드가 필요할 때. | [확인] All / Web / Interface / Branding / Product / Typography / Motion 필터. | 열람 무료 | alive. **godly.website는 recent.design?ref=godly로 리다이렉트됨.** |
| **Httpster** | https://httpster.net | 웹사이트 갤러리. 스타일과 유형별 개수가 표기됨. | 다크, 미니멀, 타이포 중심 등 스타일로 웹 레퍼런스를 고를 때. | [확인] Styles(Dark 259, Minimal 847, Typographic 1193, Unusual Navigation 215 등), Types(Application / Software 77 등). | 무료 | alive |
| **SiteInspire** | https://www.siteinspire.com | 웹 디자인 쇼케이스(스타일, 유형, 주제, 플랫폼별). | 에이전시, 포트폴리오, 타이포 중심 사이트를 참고할 때. | [확인] Categories / Styles / Types / Subjects / Platforms. | 무료 열람 | alive. 첫 접속은 429(Vercel Security Checkpoint)였고 재시도에서 200. |
| **Awwwards** | https://www.awwwards.com | 웹 어워드 수상작 갤러리. | 인터랙티브하고 실험적인 웹(3D, 스크롤 연출)을 볼 때. | [추정] 수상작을 카테고리와 태그로 필터. | 열람 무료(추정) | **헤드리스는 403 차단.** curl은 200(title "Awwwards - Website Awards - Best Web Design Trends"). 실제 브라우저에서는 열릴 것으로 추정. 본문 미확인. |
| **CSS Design Awards** | https://www.cssdesignawards.com | 일별 수상작. UI, UX, 혁신 점수와 심사평. | 수상작을 점수 기준과 함께 볼 때. | [확인] Nominees / Winners. | 무료 | alive. 2026 OCT 3 수상작을 확인함. |
| **SaaSFrame** | https://www.saasframe.io | SaaS 웹사이트 페이지 유형별 예시(404, About, Changelog, Pricing 등)와 앱 화면·이메일. | SaaS 마케팅 페이지와 앱 화면을 유형별로 볼 때. | [확인] 페이지 유형 카테고리와 개수 표시. | Pro $14~18/월. 무료 범위 미확인. | alive. 본문은 세 번째 시도에서 렌더됨. |
| **SaaS Landing Page** | https://saaslandingpage.com | SaaS 랜딩 840개. 섹션별(Pricing, FAQ, Testimonials) 분류. | SaaS의 가격표, FAQ, 후기 섹션을 비교할 때. | [확인] 섹션 필터. 자매 사이트 "SaaS Interface" 안내가 있음. | 무료 | alive |
| **Landingfolio** | https://www.landingfolio.com | 랜딩 페이지 영감, 템플릿, 컴포넌트. | 랜딩 섹션 컴포넌트를 볼 때. | — | 일부 무료(범위 미확인) | alive. title 확인. markdown 변환 결과에 SVG 잡음이 많아 본문은 거의 못 봄. |
| **One Page Love** | https://onepagelove.com | 원페이지 사이트와 템플릿. | 앱 소개용 단일 페이지(App 895, Landing Page 2018). | [확인] Category 개수 표시. | 무료 | alive |
| **Minimal Gallery** | https://minimal.gallery | 미니멀 웹 디자인 큐레이션. | 절제된 레이아웃과 여백이 필요한 웹을 볼 때. | [확인] AI, SAAS, Finance, Portfolio 등 분류. | 무료 | alive |
| **Dark Mode Design** | https://www.darkmodedesign.com | 다크 모드 웹사이트만 모은 갤러리. | 다크 UI의 대비, 강조색, 배경 계층을 볼 때(웹 위주). | 목록을 훑는 방식 | 무료 | alive |
| Saaspo | https://saaspo.com | SaaS 웹사이트 갤러리(이름만 보고 추정) | — | — | — | **blocked.** moli와 curl 모두 Cloudflare 챌린지(403). 내용 미확인. |

## 3. 작품 갤러리(종합): 콘셉트 시안이 많음

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Behance** | https://www.behance.net | Adobe의 포트폴리오 프로젝트. UX/UI 케이스 스터디(문제, 과정, 화면 전체)가 많음. | 한 앱의 화면 세트 전체와 스타일 일관성, 케이스 스터디 흐름을 볼 때. | [확인] `/search/projects/<검색어>` 경로. 정렬은 Recommended / Curated / Most Appreciated / Most Viewed / Most Recent. 필터는 Creative Fields, Tools, Color, Location. 결과에 "promoted" 항목이 섞임. [확인] "flight app ui design" 검색 결과는 Flight Buddy, AERO(항공권 예약), Travel Booking 등 **소비자용 예약 앱 위주**였음. "aviation dashboard ui" 검색 결과는 핀테크, CRM 등 무관한 프로젝트가 대부분이었음. 그러니 Behance에서는 넓은 검색어(flight app, travel app, dashboard dark)를 쓰는 편이 낫다. | 검색과 썸네일은 비로그인으로 열람 가능 | alive |
| **Dribbble** | https://dribbble.com | 디자이너의 단일 샷(이미지·애니메이션) 갤러리. | 특정 화면 하나의 비주얼 아이디어, 틈새 분야(항공, 계기) 시안을 찾을 때. | [확인] `/search/<검색어-하이픈>`(예: `/search/flight-app`). Filters에 Tags, Color, Timeframe이 있음. Related 태그가 제시됨(flight booking, boarding pass 등). [확인] `/search/aviation-dashboard` 결과에 "Aviation Dashboard UI — Flight Control Web Interface", "Tactical Aviation Control App — F-16 Flight", "Aroval AI Flight Tracking" 등 실제 항공 대시보드 시안이 나옴. 틈새 항공 화면은 Behance보다 Dribbble이 잘 걸림. | 검색 결과는 비로그인으로 열람 가능. 쿠키 동의 배너가 뜸. | alive |
| **Figma Community** | https://www.figma.com/community | 무료·유료 UI 킷, 템플릿, 플러그인, 위젯. | 화면 구조를 Figma 파일로 직접 뜯어보거나 UI 킷의 컴포넌트 구성을 볼 때. | [확인] `/community/search?resource_type=files&query=<검색어>`. 결과는 Files and templates / Plugins / Widgets로 나뉘고 가격(Free/Paid)이 표기됨. "flight app" 검색 결과: Flights Free App UI-Kit, Flighty App, Tripma Flight booking 등. | 검색과 열람은 비로그인으로 가능. [추정] 파일 복제(Open in Figma)는 로그인 필요. | alive |
| **Muzli** | https://muz.li / https://search.muz.li | 디자인 소식과 영감 큐레이션(크롬 새 탭 확장). 웹 전체 디자인 이미지 검색. | 여러 갤러리를 한 번에 검색할 때(Dashboard, Mobile app, Icon). | [확인] search.muz.li에서 색, 키워드, 스타일로 검색. | 무료 | alive |
| **Designspiration** | https://www.designspiration.com | 이미지, 색, 링크 저장·탐색(그래픽 위주). | 색과 그래픽 무드를 탐색할 때. | [추정] 색으로 검색 | 무료 가입. Pro 있음. | alive. 홈은 대부분 가입 유도 화면. |
| **Pinterest** | https://www.pinterest.com | 이미지 핀 모음 | 넓은 무드 수집 | [추정] "flight app ui", "dark dashboard ui" 등으로 검색 | [추정] 스크롤하면 로그인 요구 | **헤드리스는 타임아웃.** curl은 200(title "Pinterest"). 본문 미확인. |

## 4. 무드보드·수집

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Savee** | https://savee.com | 디자이너가 큐레이션한 시각 레퍼런스 저장 서비스(광고·알고리즘 없음 표방). Marketplace와 MCP가 있음. | 브랜드와 비주얼 무드보드를 만들 때 | — | 무료 가입 | alive. savee.it은 savee.com으로 연결됨. |
| **Cosmos** | https://www.cosmos.so/explore | 큐레이션된 이미지 클러스터(Interfaces, Typography, Motion, Graphic Design 등). | 인터페이스, 타이포 무드를 수집할 때 | [확인] Explore 카테고리 중 **Interfaces**. | 열람 무료. 저장은 가입 필요. | 루트(www.cosmos.so)는 "Something went wrong" 오류. **/explore는 정상.** |
| **Are.na** | https://www.are.na | 채널(보드) 기반 아이디어 수집과 연결 도구(15년 운영). | 리서치 자료를 채널로 묶어 공유할 때 | [추정] 채널 검색 | 무료 가입 | alive |

## 5. 컴포넌트·인터랙션 코드

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **shadcn/ui** | https://ui.shadcn.com | 복사해 소유하는 React 컴포넌트와 디자인 시스템 기반(Radix·Tailwind). Blocks(`dashboard-01`·로그인 등), Charts(Recharts), Directory, Typeset, Create 메뉴. 2026-08 신규: Message·Message Scroller·Attachment·Bubble·Questionnaire·Human in the Loop(에이전트 대화 화면용), 2026-09 `cn` 패키지 분리. | React 앱·대시보드·도구 UI의 **구조와 접근성 기본값**. 에이전트 대화 화면 부품. | [확인] 사이트 검색, `npx shadcn add <이름>`, Blocks·Charts 탭. 홈 데모 자체가 실제 컴포넌트(저축 목표·지급 한도·차트·알림)로 채워짐. | 무료("Open Source. Free forever." 표기). 요금 페이지 없음 | alive(2026-10-05 홈·블록·차트·changelog 렌더). 기본 모션: dialog 200ms·zoom 95, 메뉴류 100ms, sheet 500/300ms ease-in-out, sidebar width linear(§4 위반 주의) |
| **Motion Primitives** | https://motion-primitives.com | motion 기반 UI 프리미티브(beta). 사이드바 약 35개, 저장소 `components/core` 33개. 별도 유료 "Advanced"(pro.motion-primitives.com). | 앱 UI의 패널 전환·모핑 다이얼로그·숫자 전환·텍스트 효과 | [확인] `/docs/<slug>` | 무료, MIT. Advanced 요금 미확인 | alive(2026-10-05 홈·docs 렌더). 사이트 자체가 무채색·장식 없음. 대부분 `transition` 값을 사용처가 넘기는 구조. reduced-motion 처리 없음(소스 확인) |
| **Magic UI** | https://magicui.design | shadcn 짝꿍 애니메이션 컴포넌트·효과. "150+" 표기(사이드바 실측 약 80). Pro 템플릿 별도. | 랜딩 섹션 효과, 숫자 티커·알림 리스트·블러 등장 | [확인] `/docs/components/<slug>`, ⌘K | 컴포넌트 무료·MIT, Pro 템플릿 $199 1회(표기) | alive(2026-10-05 홈·컴포넌트·animated-list 렌더). 상단 보라 배너·CTA 무지개 글로우. number-ticker spring 100/60, animated-list spring 350/40·간격 1s, border-beam 6s linear 무한. reduced-motion 처리 없음(소스 확인) |
| **Aceternity UI** | https://ui.aceternity.com | 랜딩 페이지용 React·Tailwind·Motion 컴포넌트·블록·템플릿("200+", "180+ blocks" 표기, 컴포넌트 인덱스 링크 약 112). | 랜딩 히어로·섹션·배경 효과 — 제품 UI용 아님(스스로 "for beautiful landing pages") | [확인] ⌘K, `/components`, `/blocks`, `/pages` | 개별 컴포넌트 무료 복붙, 블록·템플릿 유료(Annual $169·Lifetime $199·Team $1,590 할인가 표기). 코드 라이선스 미확인 | alive(2026-10-05 홈·요금·컴포넌트 렌더). 홈은 흰 바탕·검정 CTA, "Framed hero" 블록의 빗금 거터 + 모노 라벨이 눈에 띔. 모션 소스 미확인(비공개) |
| **jiro.build** | https://jiro.build | 바이브코딩용 섹션·템플릿 **프롬프트** 라이브러리("1,223+ templates & components" 표기 — X 게시물의 "애니메이션 컴포넌트 1200+"는 섹션·템플릿 합계). MCP(Claude Code·Cursor·Codex에서 검색·설치), Jiro Builder(출시 전 대기자). | 포트폴리오·에이전시 랜딩 시안을 빨리 뽑을 때. 제품 UI 아님 | [확인] Featured / Newest / Free 탭, Templates 드롭다운 | 유료: 3개월 $48(하루 복사 제한), 연 $99, 평생 $179(할인가). 코드 라이선스 미확인 | alive(2026-10-05 홈 렌더, 미리보기 영상은 빈 상자). 홈이 보라·청록 빛줄기 + 어두운 바탕 + 동일 카드 그리드 + 대문자 eyebrow — AI티 견본 |
| **Component Gallery** | https://component.gallery | 디자인 시스템 95개에서 모은 컴포넌트 60종, 예시 2,671개. | 컴포넌트 이름, 변형, 여러 디자인 시스템의 구현 비교(웹) | [확인] Components / Design systems 탐색. 라이트·다크 전환. | 무료 | alive(2026-10-05 재확인, 수치 동일. Tabs 페이지 80 예시 중 Accessibility 태그 22) |
| **Uiverse** | https://uiverse.io | 커뮤니티가 만든 오픈소스 UI 요소. HTML/CSS, Tailwind, React, Figma로 복사 가능. | 버튼, 토글, 로더 등 작은 요소의 인터랙션 아이디어(웹) | [확인] Elements 검색, 태그(button·card·loader·dark·minimal) | 무료, MIT(사이트 표기) | alive(2026-10-05 재확인: 7,450 요소 표기, "AI Design Systems"·"UI Kits" 신규 메뉴. 사이트 자체는 보라→자홍 그라디언트 버튼·보라 글로우) |
| **21st.dev** | https://21st.dev | React 컴포넌트, 템플릿, shadcn 테마 12,000개 이상(히어로, 셰이더 배경 등). | React·shadcn 웹 화면의 블록을 찾을 때 | [확인] Components / Templates / Themes, `/community/components/s/<분류>`, MCP·CLI 검색 | Builder $6/월(연)·Builder+AI $15/월·Team $7.50/석. 컴포넌트별 라이선스 미확인 | alive(2026-10-05 재확인: "12,000+", 마케팅 블록 2,000+·UI 2,100+ 표기. 추천 항목은 Liquid Metal Hero·Hero ASCII·Background Beams 등 히어로 효과 위주. X 게시물의 "AI 에이전트 전제" 문구는 사이트에 없음 — AI chats 분류·MCP·Design Bug Bot이 있음) |
| **CodePen** | https://codepen.io | 프런트엔드 코드 샌드박스와 공개 Pen. | CSS·JS 인터랙션 실험, 애니메이션 구현 방식을 확인할 때 | [확인] Search Pens / Collections | 무료. 일부 기능은 유료. | alive(CodePen 2.0 안내) |
| Interfacer | https://interfacer.xyz | 무료 디자인 리소스 300개 이상(폰트, 목업, UI 킷). 영감 갤러리는 아님. | 무료 목업, UI 킷이 필요할 때 | — | 무료(상업 이용 가능 표기) | alive. 업데이트 빈도는 낮아 보임(미확인). |

## 6. 모션

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **LottieFiles** | https://lottiefiles.com | Lottie 애니메이션 커뮤니티와 도구. | 로딩, 성공, 빈 상태 일러스트 애니메이션 | [확인] 키워드 검색과 이미지로 시각 검색 | 무료 열람. 일부 유료. | alive |
| **Rive** | https://rive.app/marketplace | 인터랙티브 상태 머신 애니메이션 마켓플레이스(옛 Community). | 상태에 반응하는 인터랙티브 아이콘, 계기, 캐릭터 | [확인] Featured / Latest / For Hire. 예: "Interactive Icon Set". | 무료 열람 | alive. **옛 /community는 404, /community/files는 /marketplace로 연결됨.** 홈에 "Automotive", "Product UI" 사례 분류가 있음. |
| **transitions.dev** | https://transitions.dev | UI 전환 효과 43종 이상의 라이브러리와 Agent Skill(카드 리사이즈, 숫자 팝인, 모달, 패널 등). | 화면 전환과 상태 전환 모션을 정할 때(웹) | [확인] Library 분류: All / Essential / AI Agents / Effects / Texts / Pro | 일부 Pro 유료 | 헤드리스는 타임아웃. **curl로 본문 확인함**(title "Transitions.dev: UI transitions for AI agents"). alive. |
| **Prompt Motion** | https://www.prompt-motion.com | Claude Opus 5.5로 만든 모션 영상 모음(2026-10-06 기준 229편). 항목마다 영상 + 원문 **프롬프트(복사 버튼)** + 사용 모델·게시일 + 원작자 X 게시물 링크, 일부는 프롬프트 대신 Skill. 큐레이터 @p4nthera_. | 런칭·소개 영상, 히어로·브랜드 모션, 모션 그래픽을 Claude로 만들 때 **프롬프트·스킬 작성법**을 빌려올 때. 대표님 추천(2026-10-06 "대박이다 모션효과들") | [확인] 홈 필터 Prompt / Skill, "Pause previews". 상세 = `/<작성자>-<6자리>` | 무료 열람. 영상·프롬프트 저작권은 각 작성자(사이트 표기) | alive(2026-10-06 curl로 홈·상세 1건 확인, 헤드리스 미실행). 대부분 마케팅 모션 영상이라 제품 UI 전환 값의 근거가 아니다 — 제품 화면 값은 [animate.motion-grammar](skills/impeccable/reference/animate.motion-grammar.md)를 따른다 |
| **Spline** | https://spline.design | 브라우저 3D 편집기. 장면을 Public URL·Spline Viewer·Code·Self-Hosted로 내보냄(`@splinetool/runtime`). 커뮤니티 템플릿 복제. | 스플래시·히어로 3D, 제품 아이콘 — **브랜드 표면 전용** | [확인] `/examples`, community.spline.design, app.spline.design/library | 무료는 웹 내보내기에 워터마크. Hobby $12/월(연)부터 워터마크 제거, Pro $25/월. 커뮤니티 기본 "Standard Commercial License"(개인·상업 리믹스 허용) | alive(2026-10-05: 홈 본문은 헤드리스에서 "An error occurred on client", 요금·예시·문서는 열림). 문서에 Performance Panel(내보내기 크기·로딩 점수). 런타임 무게·reduced-motion 안내는 미확인 |
| **Unicorn Studio** | https://www.unicorn.studio | WebGL 셰이더·효과 편집기. Framer·Webflow·React(비공식 `unicornstudio-react`)·HTML·JS SDK로 임베드. | 히어로 배경·섹션 그래픽 — **브랜드 표면 전용** | [확인] `/inspiration` 태그(Light/Dark Mode·3D·Text·Mouse·Dither·Blur·Retro·Distortion·Generative) | 무료: 효과 75+, 로고 붙은 게시 8개. Legend $14/월(연): 로고 없음·상업 라이선스·JSON 내보내기. 갤러리 항목 복사는 로그인 필요 | alive(2026-10-05 홈·inspiration 렌더, 썸네일은 빈 상자). SDK ~50kb 표기. 성능 문서: 다운샘플 0.5·DPI 1–1.5·주변 장면 30fps 상한·`data-us-lazyload`·페이지당 장면 10개 미만(WebGL 컨텍스트 16 한도)·화면 밖 정지. reduced-motion·포스터 이미지 안내는 미확인 |
| **Shaders** | https://github.com/shader-effects-inc/shaders (문서 https://shaders.com) | 셰이더 효과를 컴포넌트로 쓰는 라이브러리. React·Vue·**Svelte 5**(`shaders/svelte`)·Solid·JS. 효과 199종(노이즈·그레인·그라디언트·유리·금속·전환 와이프·커서·왜곡) — `llms-full.txt` 표기. | 스플래시·대기 화면 배경 한 겹(FilmGrain·Paper·BlueNoise·Vignette 같은 조용한 효과를 무채색으로) — **브랜드 표면 전용** | [확인] shaders.com 효과 목록, `llms-full.txt` | 엔진·컴포넌트 MIT. 편집기·프리셋 1,000+ 는 유료 Pro(별도 약관) | 2026-10-07 저장소·문서 확인. **WebGPU 전용(WebGL 경로 없음, 소스 `gpu/index.ts`)** — 없으면 투명 canvas만 남음 → `setOnUnavailable`로 정적 대체 필수. 화면 안 60fps 상한·화면 밖 1fps, `setFrameRateCap`. **reduced-motion 처리 없음**(우리 쪽에서 막는다). bundlephobia 기본 진입점 757KB(gzip 98.5KB), Svelte 진입점만의 크기·GPU 메모리는 미측정. 대표 예시(MeshGradient·Aurora·보라 그라디언트·CursorTrail)는 AI티 견본 — 쓰지 않는다. 표·차트 위·상시 영역 금지 |
| **Motion** | https://motion.dev (https://github.com/motiondivision/motion) | JS 모션 라이브러리(옛 Framer Motion의 프레임워크 무관 판). 스프링·타임라인·스크롤·레이아웃 애니메이션. | 프레임워크 내장 전환(Svelte transition 등)으로 부족한 스프링·숫자 전환·레이아웃 모핑 | [확인] 문서 예제 | MIT(코어). 일부 예제·도구 유료 | 2026-10-07 저장소 확인. 값은 [animate.motion-grammar §2](skills/impeccable/reference/animate.motion-grammar.md)와 대조, reduced-motion 감싸기는 사용처 책임 |

## 7. 타이포그래피

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **눈누** | https://noonnu.cc | 상업적 이용이 가능한 한글 폰트 검색. | 한글 UI 서체를 고르거나 라이선스를 확인할 때 | [확인] 폰트명·디자이너 검색, 무료 폰트 목록, "무슨 폰트?" 기능 | 무료 | alive |
| **Google Fonts** | https://fonts.google.com | 웹 폰트 카탈로그 | 라틴 숫자·영문 서체, 가변 폰트 확인 | [확인] Language/Writing system, Feeling, Appearance(Monospaced 등) 필터 | 무료 | alive |
| **Fonts In Use** | https://fontsinuse.com | 실사용 타이포그래피 아카이브(주제, 업종별). | 서체가 실제 맥락에서 어떻게 쓰였는지 볼 때 | [확인] Topics(Automotive, Industrial Design 등) | 무료 열람 | alive |
| **Typewolf** | https://www.typewolf.com | 사이트별 사용 서체 소개, 폰트 리스트, 체크리스트. | 웹 서체 조합(페어링)을 참고할 때 | [확인] Font Lists / Lookbooks / Checklist | 무료. 가이드는 $39. | alive. **확인된 최신 게시일이 2025-12로 갱신이 멈췄을 수 있음.** |

## 8. 색

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Material Theme Builder** | https://material-foundation.github.io/material-theme-builder/ | 시드 색에서 M3 톤 팔레트와 라이트·다크 토큰을 생성. | Android·Compose 앱의 색 토큰을 정할 때 | — | 무료 | alive(앱 페이지라 본문 텍스트는 렌더되지 않음, title 확인) |
| **Leonardo** | https://leonardocolor.io | 목표 대비비 기반 접근성 색 스케일 생성(Adobe 오픈소스). | 다크 UI에서 대비가 보장된 색 단계가 필요할 때 | — | 무료 | alive(title 확인) |
| **Realtime Colors** | https://www.realtimecolors.com | 색과 폰트를 실제 사이트 레이아웃에 바로 적용해 미리보기. | 팔레트를 실제 화면에 얹어 검증할 때 | [확인] URL 파라미터로 색과 폰트 지정(`?colors=...&fonts=...`) | 무료 | alive |
| **Coolors** | https://coolors.co | 팔레트 생성, 대비 검사, 팔레트 시각화 도구 모음. | 팔레트 초안, 대비 검사 | [확인] Palette Generator / Contrast Checker / Palette Visualizer | 무료. Pro 있음. | alive |
| **Color Hunt** | https://colorhunt.co | 4색 팔레트 큐레이션 | 분위기별 팔레트 영감(Dark, Night, Space 등) | [확인] 태그 필터(Dark, Night, Sky, Navy 등) | 무료 | alive(재시도에서 렌더됨) |

## 9. 아이콘

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Material Symbols** | https://fonts.google.com/icons | Google 가변 아이콘(Fill, Weight, Grade, Optical Size 조절). | Android 앱 아이콘 일관성 | [확인] Category(Maps, Transit, Travel 등), 스타일, 굵기 조절 | 무료(Apache 2.0) | alive |
| **Phosphor** | https://phosphoricons.com | 유연한 아이콘 패밀리(여러 굵기). | 앱·웹 아이콘 세트 | 키워드 검색 | 무료 | alive. 아이콘 이름 변경 예고 공지가 있음. |
| **Lucide** | https://lucide.dev | 커뮤니티 아이콘 1,866개(v1.51.0). | 웹 React 아이콘 | 검색 | 무료(오픈소스) | alive |
| **Tabler Icons** | https://tabler.io/icons | 무료 벡터 아이콘 6,200개 이상 | 대시보드용 선형 아이콘 | 검색 | 무료 | alive |
| **Iconify** | https://icon-sets.iconify.design | 오픈소스 아이콘 세트 222개 통합 검색. 세트별 라이선스 표기. | 여러 세트를 한 번에 비교하고 라이선스를 확인할 때 | [확인] Category, Tag, License 필터 | 무료 | alive |
| **Noun Project** | https://thenounproject.com | 아이콘 1,000만 개와 사진. | 특수 개념 아이콘(항공 기호 등 희귀 대상) | 키워드 검색 | 무료는 출처 표기 조건. 유료 구독 있음. | alive |

## 10. 플랫폼 가이드라인·원칙

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Material Design 3** | https://m3.material.io | Google 디자인 시스템(Foundations, Styles, Components). | Android 컴포넌트 규칙, 간격, 상태, 모션 기준 | [확인] Foundations / Styles / Components / Blog | 무료 | alive. "Material at Google I/O 2026"(2026-05-19) 글 확인. |
| **Android Design** | https://developer.android.com/design | Android 디자인과 적응형 레이아웃 안내 | 폴더블·태블릿 적응형, Compose UI | — | 무료 | alive |
| **Wear OS UI Design** | https://developer.android.com/design/ui/wear | Wear OS(워치) 디자인 가이드 | 갤럭시워치 앱 화면 설계 | — | 무료 | alive |
| **Samsung One UI** | https://developer.samsung.com/one-ui | One UI 개요와 문서(Galaxy Watch 포함) | 삼성 기기 고유의 UI 관례 확인 | [확인] Overview / Docs | 무료 | alive |
| **Apple HIG** | https://developer.apple.com/design/human-interface-guidelines | Apple 휴먼 인터페이스 가이드라인 | iOS·watchOS 규칙, 접근성, 모션 원칙 | — | 무료 | alive |
| **Apple Design Resources** | https://developer.apple.com/design/resources/ | iOS 등의 공식 Figma·Sketch UI 킷과 템플릿 | 플랫폼 표준 컴포넌트 원본이 필요할 때 | — | 무료(Apple 약관) | alive |
| **Fluent 2** | https://fluent2.microsoft.design | Microsoft 디자인 시스템(색, 모션, 토큰, Wait UX). | 데스크톱·업무형 UI, 대기 UX 참고 | — | 무료 | alive |
| **Laws of UX** | https://lawsofux.com | UX 심리 법칙 모음(Fitts, Hick 등). | 터치 타깃, 선택지 수 같은 설계 근거 | — | 무료 | alive |

## 11. 데이터 조밀·대시보드·시각화 (항공 계기형 화면에 유용)

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **Dashboard Design Patterns** | https://dashboarddesignpatterns.github.io | 학술 연구 기반 대시보드 디자인 패턴 목록(장르, 트레이드오프, 프로세스). | 정보 밀도와 레이아웃 트레이드오프를 판단할 때 | [확인] Design Patterns / Dashboard Genres / Design Tradeoffs | 무료 | alive |
| **Data Viz Project** | https://datavizproject.com | Ferdio의 시각화 유형 100종(Family, Input, Function, Shape별). | 데이터 형태에 맞는 차트 유형을 고를 때 | [확인] Input / Function / Shape 필터 | 무료 | alive |
| **Data Viz Catalogue** | https://datavizcatalogue.com | 차트 유형 카탈로그(기능별 검색) | 차트 이름과 용도 확인 | [확인] Search by Function / List | 무료(광고 있음) | alive. 첫 시도는 광고 도메인으로 튀었고 재시도에서 정상. |
| **Lightweight Charts plugin-examples** | https://tradingview.github.io/lightweight-charts/plugin-examples/ | TradingView Lightweight Charts 공식 플러그인 예제(시리즈 프리미티브: 범위 음영·박스·세로선·툴팁·거래량 프로파일 등). | 금융 차트 위 지지·저항 존 박스, 구간 음영, 커스텀 십자선 판독 — LWC를 이미 쓰는 화면 | [확인] 예제 목록 → 각 예제 소스 링크 | 무료, Apache-2.0(LWC) | 2026-10-07 페이지 확인. STOCKBOT 데스크 존 박스 정식화 1순위 |
| **uPlot** | https://github.com/leeoniya/uPlot | 아주 작고 빠른 캔버스 시계열 차트. | 목록·표 안 스파크라인, 수천~수만 점 시계열을 가볍게 | [확인] README 데모 | 무료, MIT | 2026-10-07 저장소 확인. 메인 가격 차트는 LWC 유지, 보조 소형 차트에만 |
| **Perspective** | https://github.com/perspective-dev/perspective | WASM 기반 실시간 데이터 표·피벗·차트(스트리밍 갱신, Arrow 입력). | 수천 행 스캔 결과·대형 표를 정렬·피벗·필터하며 실시간 갱신 | [확인] 문서 예제 | 무료, Apache-2.0 | 2026-10-07 저장소 확인. 번들 크기·메모리는 미측정 — 도입 전 실측 |
| **StockCharts ChartSchool — RRG** | https://chartschool.stockcharts.com/table-of-contents/chart-analysis/chart-types/relative-rotation-graphs-rrg-charts | 상대강도 회전 그래프(JdK RS-Ratio·RS-Momentum) 설명: 사분면 4개의 말뜻, 시계 방향 회전, 꼬리(1점 = 1주), 꼬리 굵기 = 기준과의 거리, 순위는 RS-Ratio 우선 | 섹터·종목 상대강도를 회전 그래프로 그릴 때 축·사분면 문구와 읽는 법 | [확인] 본문 섹션 "JdK RS-Ratio / RS-Momentum / Interpretation" | 무료 | 2026-10-08 moli 로 본문 확인. 첫 적용 = STOCKBOT rs-flow 축 문구 |
| **PANARAY Rotation Graph 문서** | https://www.panaray.com/uploads/Documents/rotationgraph.htm | O'Neil PANARAY 의 회전 그래프 사용법: 섹터 → 산업군 → 종목으로 내려가는 드릴다운, 이름 클릭 = 강조, 이름 옆 화살표 = 들어가기, 위 링크로 되돌아가기, 꼬리 = 지난 4주("tadpole") | 계층(섹터→산업군→종목) 상대강도 탐색 화면의 조작 구성 | [확인] 문서 한 장 | 무료 열람 | 2026-10-08 확인. **헤드리스(moli)는 0바이트 — curl 로 열림**. 모든 단계를 전체 지수 기준으로 그림(부모 기준 아님) |
| **UpSet** | https://upset.app | 여러 집합의 교집합 시각화(행렬: 열 = 집합, 행 = 교집합, 채운 점을 선으로 이음, 옆에 크기 막대). 4–30개 집합, 대화형은 세로 배치 권장 | 한 원소가 여러 그룹에 동시에 속하는 걸 보여줄 때(다중 섹터 종목, 다중 태그) | [확인] HOME(기본 설명) · ADVANCED | 무료(논문 인용 요청) | 2026-10-08 moli 로 본문 확인. 개별 원소를 보려면 행을 원소로 바꿔 쓴다 |
| **Vega — Zoomable Circle Packing** | https://vega.github.io/vega/examples/zoomable-circle-packing/ | 원 묶음(circle packing) 계층을 눌러 들어가는 확대 + 자식 페이드 지연 예제(스펙 공개) | 덩어리 안 구성을 보여주며 아래 단계로 들어가는 전환 | [확인] View Source(JSON 스펙: duration·fade delay) | 무료, BSD | 2026-10-08 확인. Observable 의 d3 원본(@d3/zoomable-circle-packing)은 Vercel 보안 확인 화면에 막힘 |
| **d3 interpolateZoom** | https://d3js.org/d3-interpolate/zoom | van Wijk·Nuij "Smooth and efficient zooming and panning" 보간 — 두 화면 사이를 확대·이동할 때 경로 길이에 맞춘 권장 시간까지 준다 | 지도·그래프에서 한 점으로 카메라가 들어가거나 빠질 때 | [확인] interpolateZoom · rho | 무료, ISC | 2026-10-08 확인 |
| **Bloomberg SPLC(공급망 화면) 안내** | 예: https://libguides.cbs.dk (도서관 안내 다수) | 기업 하나를 가운데 두고 공급사·고객·경쟁사, 매출 노출도를 보는 Bloomberg 터미널 기능의 설명 | 기업 관계(공급·구매·경쟁)를 한 화면에 놓을 때의 구성 | [확인] 검색어 "Bloomberg SPLC supply chain" | 터미널은 유료, 안내 문서는 무료 | 2026-10-08 검색 결과 요약만 확인(실제 화면 캡처는 못 봄) |
| **sigma.js** | https://github.com/jacomyal/sigma.js | WebGL 그래프(네트워크) 렌더러, graphology 데이터 모델. | 노드 수천 개 관계망(섹터→분야→종목)이 SVG·캔버스로 느릴 때 | [확인] 예제 갤러리 | 무료, MIT | 2026-10-07 저장소 확인. 상시 GPU 부하는 셰이더와 같은 기준으로 판단 |

- 2026-10-07 조사에서 뺀 곳: Fey(인수 후 가입 닫힘 — 금융 앱 UI 참고로도 열람 불가), cosmos 그래프(저장소 경로 미확인).

## 12. 한국

| 사이트 | URL | 무엇 | 언제 여나 | 검색 요령 | 접근 | 확인 |
|---|---|---|---|---|---|---|
| **디자인 나침반** | https://designcompass.org | 한국어 디자인 매거진(브랜드, 서비스, 서체, 케이스 스터디 기사). | 국내외 서비스·브랜드 리뉴얼 소식과 해설을 볼 때 | [확인] 브랜드 / 서비스 / 서체 / 인사이트 / 케이스 스터디 | 기사 열람 무료. Plus 유료 글 있음. | alive |
| **토스 테크 (Design)** | https://toss.tech | 토스 기술 블로그. Design 카테고리에 실제 서비스 UX 개선기가 있음. | 한국 핀테크의 실제 UX 의사결정 근거(전환, 방해 최소화 등) | [확인] Engineering / Design / Product 탭 | 무료 | alive |
| **SEED Design (당근)** | https://seed-design.io | 당근 디자인 시스템(Foundations, Components, Patterns). 한국어 문서. | 한국어 UI 문구, 컴포넌트 규칙, 접근성 원칙 참고 | [확인] Foundations / Components / Patterns | 무료 | alive |
| **Montage (원티드)** | https://montage.wanted.co.kr | 원티드 디자인 시스템. Figma UI KIT과 Native Platform UI KIT(2026-03-09 갱신), Pretendard JP. | 한국어 서비스 디자인 시스템과 Figma 킷 참고 | [확인] Getting started / Foundations / Components | 무료 | alive |
| **pxd story** | https://story.pxd.co.kr | UX 컨설팅사 pxd 블로그(UX lab 1573편, GUI 가벼운 이야기 153편 등). | 한국어 UX 리서치와 GUI 해설 | [확인] 카테고리 메뉴 | 무료 | alive |
| **노트폴리오** | https://notefolio.net | 한국 크리에이티브 포트폴리오 네트워크. | 국내 디자이너 포트폴리오 탐색 | [확인] 발견 / 채용 / 커뮤니티 | 열람 무료 | alive. 홈 상단은 워크숍·부트캠프 광고 위주라 UI 레퍼런스 밀도는 낮음. |
| 눈누 | https://noonnu.cc | (7. 타이포 참조) | | | | alive |
| ~~그라폴리오(네이버)~~ | https://grafolio.naver.com | 503 "서비스에 접속할 수 없습니다" | — | — | — | **dead.** 검색으로 확인한 바로는 2023년 OGQ로 양도되었고 네이버 서비스는 종료. |
| OGQ 그라폴리오 | https://grafolio.ogq.me | 후속 서비스. 첫 화면이 배경화면, 이미지 등 디지털 상품 마켓. | UI 레퍼런스 용도로는 부적합 | — | — | alive(마켓) |

- 조사 대상에서 뺀 곳: brunch.co.kr/@kakao-it(카카오 정책산업 연구 브런치라 디자인 대상이 아님), wanted.co.kr/events(채용·이벤트 페이지). 원티드 디자인 자료는 Montage로 대체했다.

---

## 상황 → 먼저 열 곳

| 상황 | 먼저 열 곳 (순서대로) |
|---|---|
| 네이티브 모바일 앱 화면 리디자인 | **Mobbin**(실제 앱) → **Page Flows**(Android 흐름) → Behance·Dribbble(콘셉트) → **M3 / Android Design / HIG**(규칙) → Checklist Design(누락 검수) |
| 특정 흐름(온보딩, 가입, 결제, 설정) 설계 | Page Flows(순서) + Mobbin Flows + Nicelydone(SaaS) + Checklist Design Flows |
| 탭 바, 바텀시트, 토스트 같은 단일 컴포넌트 | Mobbin UI Elements → Component Gallery(이름과 변형) → M3 컴포넌트 규칙 |
| **항공·조종사용 계기형·데이터 조밀 화면**(비행시간, 계획, 지도 오버레이) | Dribbble `/search/aviation-dashboard`, `/search/flight-app`(실제 항공 대시보드 시안이 나옴) → Spotted in Prod 태그 **Dense UI / Technical / Map / Data Viz** → Dashboard Design Patterns(밀도 트레이드오프) → Data Viz Project(차트 유형). Behance는 "flight app" 검색 결과가 예약 앱 위주이니 검색어를 넓히거나 다르게 바꿔서 쓴다. [미검증 제안 검색어] "pilot logbook app", "EFB", "cockpit display", "flight tracker dark" |
| 지도 위 패널, 오버레이 UI | Spotted in Prod "Map" 태그 → Mobbin(지도 앱 화면) → Checklist Design "Map View" |
| 다크 UI | Spotted in Prod(Monochrome, Dense UI) + Refero의 "Dark Mode" 분류 + Dark Mode Design(웹) + Httpster Styles "Dark" → 색은 Material Theme Builder(다크 토큰)나 Leonardo(대비 보장) |
| 갤럭시워치(Wear OS) 화면 | Wear OS UI Design → Samsung One UI 문서 → Rive(작은 인터랙티브 계기) |
| 웹 랜딩, 소개 페이지 | Land-book(섹션) → Lapa Ninja(업종) → SaaS Landing Page(섹션 비교) → Recent/Godly·Httpster(감도) → One Page Love(앱 소개 단일 페이지) |
| SaaS 대시보드, 웹앱 | Refero → Nicelydone → SaaSFrame → Component Gallery |
| **트레이딩·금융 데스크**(실시간 시세·가격 차트·대량 표·관계망·브리핑) | Spotted in Prod(Dense UI·Technical·Monochrome·Chart·Scrub) → Dashboard Design Patterns(밀도) → **LWC plugin-examples**(차트 위 존·음영) → Perspective·uPlot(표·스파크라인) → sigma.js(관계망) → transitions.dev(탭·패널 전환, 숫자 팝인). 브리핑 구성은 Dashboard Design Patterns 장르 + 토스 테크 Design. 첫 적용 = STOCKBOT `ui/desk`(2026-10-07 조사) |
| **계층 탐색 + 상대강도**(시장 → 섹터 → 산업군 → 종목) | PANARAY Rotation Graph(드릴다운 조작) → StockCharts ChartSchool RRG(축·사분면 말) → Vega Zoomable Circle Packing·d3 interpolateZoom(들어가기 전환) |
| **한 원소가 여러 그룹에 속함**(다중 섹터 종목·다중 태그) | UpSet(행렬 구조) → Data Viz Project(Chord·Parallel Sets 비교) |
| **기업 관계**(공급·고객·경쟁) | Bloomberg SPLC 안내(구성) → sigma.js(노드 수천 개일 때 렌더러) |
| 감도 높은 실험적 웹(3D, 스크롤 연출) | Awwwards(실제 브라우저로) → CSS Design Awards → Recent |
| 한 앱의 화면 세트 전체와 스타일 통일성 | Behance 케이스 스터디(Most Appreciated 정렬) → Figma Community UI 킷(구조 분해) |
| 마이크로 인터랙션, 전환 모션 | Spotted in Prod 제스처 태그 → transitions.dev → Rive Marketplace → LottieFiles(일러스트 애니메이션) → CodePen(구현) |
| React·shadcn 제품 화면 부품(사이드바·표·명령 팔레트·에이전트 대화) | **shadcn/ui**(구조·접근성) → Component Gallery(이름·변형) → Motion Primitives(전환 값은 우리 토큰으로) → 21st.dev(분류 탐색, 코드 확인 뒤) |
| 랜딩 히어로·섹션 효과 | Aceternity·Magic UI·21st.dev "Animated heroes" — 효과는 한 화면 한 개, [brief-grammar §8-d](skills/impeccable/reference/encyclopedia/brief-grammar.md)의 "가져오지 않는 것" 먼저 확인 |
| 런칭 영상·브랜드 모션 그래픽을 Claude로 만들 때 | **Prompt Motion**(Prompt/Skill 필터 → 비슷한 영상의 프롬프트 복사·변형) → transitions.dev(UI 안 전환) — 결과물은 마케팅 표면 전용 |
| 3D·WebGL 배경(스플래시·히어로) | Spline(3D 장면) · Unicorn Studio(셰이더) · Shaders(Svelte 5 컴포넌트, **WebGPU 전용**) — 정지 포스터 먼저, 화면 안에 들어올 때만 로드, reduced-motion이면 로드 안 함, 제품 화면 금지 |
| 복붙 모션 컴포넌트를 가져올 때 | 소스를 열어 duration·spring을 [animate.motion-grammar §2](skills/impeccable/reference/animate.motion-grammar.md)와 대조 → reduced-motion 감싸기 → 출처 한 줄 |
| 한글 서체 선택 | 눈누(라이선스) → 디자인 나침반 "서체" 기사 → Montage(Pretendard 활용 예) |
| 색 토큰 설계 | Material Theme Builder(Android) → Leonardo(대비) → Realtime Colors(실화면 미리보기) |
| 아이콘 | Android는 Material Symbols, 웹은 Lucide·Phosphor·Tabler, 희귀 개념은 Noun Project, 라이선스 비교는 Iconify |
| 한국어 UX 문구, 국내 관례 | SEED Design(당근) → Montage(원티드) → 토스 테크 Design → pxd story |
| 무드보드 수집 | Cosmos /explore "Interfaces" → Savee → Are.na → Pinterest(로그인 필요 가능성) |
| 설계 근거와 검수 | Laws of UX → Checklist Design → HIG·M3 접근성 항목 |

---

## 주의사항

1. **콘셉트 시안과 출시 앱을 구분한다.** Behance와 Dribbble의 샷은 대부분 실제 데이터, 긴 문자열, 오류 상태, 접근성, 시스템 글꼴 확대, 작은 화면을 고려하지 않은 연출 이미지다. 항공 시안도 마찬가지로 "F-16 Tactical", "Luxury Private Jet" 같은 장식적 콘셉트가 많다. 레이아웃 규칙은 **Mobbin, Page Flows, Refero, Spotted in Prod 같은 실제 출시 앱 자료와 M3·HIG**로 정하고, 콘셉트 샷은 색, 밀도, 분위기 참고로만 쓴다.
2. **검색 결과의 질은 사이트마다 다르다.** Behance 검색에는 "promoted" 항목이 섞이고, 틈새 검색어("aviation dashboard ui")에서는 무관한 결과가 많았다. 같은 검색어로 Dribbble에서는 실제 항공 대시보드가 나왔다.
3. **라이선스.** 모든 갤러리 이미지는 저작권이 각 소유자에게 있다(Dark Mode Design 등에 "All screenshots © their respective owners" 표기). 참고만 하고 화면, 일러스트, 브랜드 요소를 복제하지 않는다. 코드와 에셋(Uiverse, Lucide, Material Symbols, Iconify 세트, Interfacer)은 항목별 라이선스를 확인한 뒤 사용한다. Noun Project 무료 아이콘은 출처 표기 조건이 있다. Figma Community 파일도 파일마다 라이선스가 다르다.
4. **로그인·유료 벽.** Mobbin 둘러보기는 로그인이 필요하고 무료는 일부만 볼 수 있다. Refero 무료는 약 3%, Page Flows는 무료 플랜이 없다(3일 체험). 에이전트는 계정을 만들거나 결제하지 않는다. 비로그인으로 보이는 범위만 쓰고, 그 이상이 필요하면 대표님께 보고한다.
5. **헤드리스 차단.** Awwwards(403), Pinterest(타임아웃), Saaspo(Cloudflare)는 자동 브라우저로 본문을 읽지 못했다. 캡차나 차단을 우회하지 않는다.
6. **죽었거나 옮겨간 이름.** Screenlane, UI Movement는 Page Flows로, UI Sources와 scrnshts는 ScreensDesign으로, Godly는 Recent로 옮겨갔다. Mobile Patterns, UXArchive, UI Garage, 네이버 그라폴리오는 사용할 수 없다. Pttrns는 블로그로 변질된 것으로 보인다. 옛 추천 목록에 이 이름들이 나오면 위 대응표를 따른다.
7. 이 표는 2026-10-03 시점의 관찰이다(2026-10-05 추가 행은 그날 관찰). 가격, 개수, 리다이렉트는 바뀔 수 있다.
8. **복붙 라이브러리는 접근성 계약을 가져오지 않는다.** Magic UI·Motion Primitives 소스 10개 파일에 reduced-motion 처리가 0건이었다(2026-10-05). 효과 컴포넌트(빔·글로우·셰이더·3D)는 판매 품목이지 그 사이트들의 기본값도 아니다 — shadcn·Aceternity·Magic UI·Motion Primitives 홈은 모두 흰 바탕·검정 CTA였다.

<!-- skills:start -->
관련 스킬: [impeccable](skills/impeccable/SKILL.md)
<!-- skills:end -->
