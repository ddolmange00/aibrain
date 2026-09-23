# RewampUI — 원본 보관본 (vendored mirror)

> **출처**: https://www.rewampui.com · 저장소 https://github.com/palakonweb/Rewamp-UI · 커밋 `45e2460e58c7306abe9fc783fa0584bbadb81086` (2026-09-21, palakonweb) · 보관 2026-09-23 대표님 지시("아예 그냥 그대로 저장하는거도 좋아보인다").
> **사용 조건(원문)**: README — "A copy-paste React component library … you drop directly into your codebase. No NPM wrapper package; **you own the code**." · 배포 CLI `rewampui`(npm) `package.json` license = **MIT** · 사이트 크레딧 — "Every component in this library is a study, remix, or homage - none of it is claimed as original work. … This project simply collects, adapts, and re-implements those ideas in one place for convenience." · 저장소 루트에 LICENSE 파일은 없다(2026-09-23 GitHub API 확인).
> **저작자 표기**: Made by Palak (palakonweb) — https://github.com/palakonweb. 이 코드를 다른 프로젝트에 옮길 때 파일 머리 주석에 이 출처 한 줄을 남긴다.
> **보관 범위**: 코드 전체 원본 그대로(`src/`·`registry/`·`cli/`·`scripts/`·`data/`(허구 데모 데이터)·설정 파일). **제외**: `public/`·`src/assets/`(이미지·영상 등 미디어 약 8.2MB — 미디어 자산은 복제하지 않는다) · `package-lock.json` · `.edge_profile/`(브라우저 흔적).
> **성격**: 외부 원본. 여기 파일은 고치지 않는다(원본 대조용). 우리 제품에 쓰는 코드는 이 보관본을 읽고 **대상 스택으로 다시 쓴다** — React + framer-motion 원본을 Svelte 5 로 옮길 때: `layoutId` 공유 레이아웃 → FLIP/`crossfade`, spring(stiffness/damping) → `svelte/motion` `spring` 또는 Motion(motion.dev), `AnimatePresence` → `{#key}` + transition.

## 학습 포인트 (impeccable 스킬에 반영: `reference/encyclopedia/brief-grammar.md` §8-b · `specimens.md`)

- **컴포넌트마다 자기 프롬프트를 들고 있다**: 쇼케이스 파일마다 `promptContent` 상수 + `src/components/componentPrompts.js`(구조화 프롬프트 전량). 형식 = `Visual Identity(hex) → Baseline State → Interaction(스프링 수치·반경 px·주기) → Responsive → Performance(Canvas·rAF·React 재렌더 0) → Tech Stack → Dependencies`.
- **에이전트 규칙 파일**: `src/Agent.md` — 서체·색 토큰을 모든 에이전트가 따르게 하는 강제 규칙(색은 CSS 변수로만, 브랜드색은 포인트로만, 컴포넌트별 font-family 지정 금지, 대체 서체로 조용히 바꾸지 말고 표시).
- **정적 데모 데이터**: `scripts/generate-data.js` — 장식용 데모 데이터를 마운트마다 난수로 만들지 않고 한 번 생성해 JSON 으로 import(런타임 계산 0).

## 색인 (registry 75 — 분류 · 이름 · 구현 파일 · 의존성 · 2026-09-23 실렌더 확인)

| 분류 | 이름 | 구현 파일 | npm 의존성 | 실렌더 확인 |
|---|---|---|---|---|
| ai-ui | fluid-morph-orb | `src/components/ui/FluidMorphOrb.tsx` | three |  |
| ai-ui | marbled-fluid-orb | `src/components/ui/MarbledFluidOrb.tsx` | three |  |
| ai-ui | particle-dot-orb | `src/components/ui/ParticleDotOrb.tsx` | three |  |
| ai-ui | particle-morph-orb | `src/components/ui/ParticleMorphOrb.tsx` | three |  |
| ai-ui | wireframe-ring-orb | `src/components/ui/WireframeRingOrb.tsx` | three |  |
| bgs | ambient-glow-orbs | `src/components/ui/AmbientGlowOrbsShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | ascii-matrix-hover | `src/components/ui/AsciiMatrixHoverShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | cosmic-dust | `src/components/ui/CosmicDustShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | digital-rain | `src/components/ui/DigitalRainShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | elastic-line-grid | `src/components/ui/ElasticLineGridShowcase.jsx` | lucide-react |  |
| bgs | gradient-wave-background | `src/components/ui/GradientWaveBackgroundShowcase.jsx` | — |  |
| bgs | hyperspeed-warp | `src/components/ui/HyperspeedWarpShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | layered-paper-waves-background | `src/components/ui/LayeredPaperWavesBackgroundShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | liquid-cursor-gradient | `src/components/ui/LiquidCursorGradientShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | particle-wave | `src/components/ui/ParticleWaveShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | pixel-cloud-background | `src/components/ui/PixelCloudBackgroundShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | pixel-snow-background | `src/components/ui/PixelSnowBackgroundShowcase.jsx` | — |  |
| bgs | plexus-engine | `src/components/ui/PlexusEngineShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | refracted-beams | `src/components/ui/RefractedBeamsShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | ripple-grid | `src/components/ui/RippleGridShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | silk-waves-background | `src/components/ui/SilkWavesBackgroundShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | sine-ribbons | `src/components/ui/SineRibbonsShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | soft-aurora | `src/components/ui/SoftAuroraShowcase.jsx` | framer-motion, lucide-react |  |
| bgs | spotlight-grid | `src/components/ui/SpotlightGridShowcase.jsx` | framer-motion, lucide-react | 커서 근처 격자선만 밝아짐 |
| bgs | water-caustics-background | `src/components/ui/WaterCausticsBackgroundShowcase.jsx` | framer-motion, lucide-react |  |
| buttons | book-a-call-button | `src/components/ui/BookACallButton.jsx` | framer-motion, lucide-react |  |
| buttons | chrome-border-button | `src/components/ui/ChromeBorderButtonShowcase.jsx` | framer-motion, lucide-react |  |
| buttons | gloss-button | `src/components/ui/GlossButtonShowcase.jsx` | framer-motion, lucide-react |  |
| buttons | googly-eyes-button | `src/components/ui/GooglyEyesButtonShowcase.jsx` | framer-motion, lucide-react |  |
| buttons | neumorphic-download-button | `src/components/ui/NeumorphicDownloadButtonShowcase.jsx` | framer-motion, lucide-react |  |
| buttons | rainbow-button | `src/components/ui/RainbowButtonShowcase.jsx` | framer-motion, lucide-react |  |
| buttons | shimmer-button | `src/components/ui/ShimmerButtonShowcase.jsx` | framer-motion, lucide-react |  |
| buttons | slide-to-confirm-button | `src/components/ui/SlideToConfirmButtonShowcase.jsx` | framer-motion, lucide-react | 클릭 → 아이콘이 점선 궤적 남기며 이동 → 빈 알약 → 2.2s "✓ Order Placed" |
| cards | arch-card-carousel | `src/components/ui/ArchCardCarousel.tsx` | — |  |
| cards | diagonal-card-stack | `src/components/ui/DiagonalCardStack.jsx` | framer-motion |  |
| cards | editorial-3-d-orbit-carousel | `src/components/ui/Editorial3DOrbitCarousel.jsx` | framer-motion, lucide-react |  |
| cards | folder-tab-card | `src/components/ui/FolderTabCard.jsx` | framer-motion, lucide-react |  |
| cards | frosted-folder-card | `src/components/ui/FrostedFolderCard.tsx` | framer-motion |  |
| cards | orbital-card-arch | `src/components/ui/OrbitalCardArch.jsx` | framer-motion |  |
| cards | perspective-flip-deck | `src/components/ui/PerspectiveFlipDeck.jsx` | framer-motion |  |
| cards | wallet-card-reveal | `src/components/ui/WalletCardReveal.tsx` | framer-motion, lucide-react |  |
| controls | theme-toggle | `src/components/ui/ThemeToggle.jsx` | framer-motion, lucide-react |  |
| cursors | halftone-dot-cursor | `src/components/ui/HalftoneDotCursor.jsx` | — |  |
| cursors | pill-trail-cursor | `src/components/ui/PillTrailCursor.tsx` | — |  |
| navbars | circular-radial-navbar | `src/components/ui/CircularRadialNavbarShowcase.jsx` | framer-motion, lucide-react |  |
| navbars | curtain-reveal-navbar | `src/components/ui/CurtainRevealNavbarShowcase.jsx` | framer-motion, lucide-react |  |
| navbars | dark-mode-mobile-navbar | `src/components/ui/DarkModeMobileNavbarShowcase.jsx` | framer-motion, lucide-react |  |
| navbars | fluid-wave-navbar | `src/components/ui/FluidWaveNavbar.tsx` | framer-motion, lucide-react |  |
| navbars | hero-morph-navbar | `src/components/ui/HeroMorphNavbarShowcase.jsx` | framer-motion, lucide-react |  |
| navbars | jelly-scoop-navbar | `src/components/ui/JellyScoopNavbarShowcase.jsx` | framer-motion |  |
| navbars | liquid-underline-navbar | `src/components/ui/LiquidUnderlineNavbarShowcase.jsx` | framer-motion | hover → 손글씨형 물결 밑줄이 그려짐(60→220ms) |
| navbars | magnetic-pill-navbar | `src/components/ui/MagneticPillNavbarShowcase.jsx` | framer-motion |  |
| navbars | morphing-tab-navbar | `src/components/ui/MorphingTabNavbarShowcase.jsx` | framer-motion, lucide-react | 클릭 → 선택 알약이 늘어났다 새 탭에 안착(layoutId, spring 420/30) |
| navbars | orbiting-planets-navbar | `src/components/ui/OrbitingPlanetsNavbarShowcase.jsx` | framer-motion, lucide-react |  |
| navbars | pill-expand-navbar | `src/components/ui/PillExpandNavbarShowcase.jsx` | framer-motion, lucide-react |  |
| navbars | pixel-dot-navbar | `src/components/ui/PixelDotNavbarShowcase.jsx` | framer-motion, lucide-react |  |
| search-bars | animated-search-demo | `src/components/ui/AnimatedSearchDemo.jsx` | framer-motion, lucide-react |  |
| search-bars | morph-search-capsule | `src/components/ui/MorphSearchCapsule.jsx` | framer-motion | 클릭 → 캡슐이 입력창으로 펼쳐지고 커서 표시 |
| shared | skeleton | `src/components/ui/Skeleton.jsx` | — |  |
| sidebars | flower-sidebar | `src/components/ui/FlowerSidebarShowcase.jsx` | framer-motion, lucide-react |  |
| sidebars | kinetic-lens-sidebar | `src/components/ui/KineticLensSidebar.jsx` | framer-motion |  |
| sidebars | sidebar | `src/components/ui/Sidebar.jsx` | framer-motion, lucide-react |  |
| text | aurora-text | `src/components/ui/AuroraTextShowcase.jsx` | framer-motion, lucide-react |  |
| text | character-scramble-text | `src/components/ui/CharacterScrambleTextShowcase.jsx` | framer-motion, lucide-react | 클릭 → 글자당 3프레임씩 왼쪽부터 확정, 1.4s에 완성(60/250/600/1400ms 프레임) |
| text | flip-3-d-text | `src/components/ui/Flip3DTextShowcase.jsx` | framer-motion, lucide-react |  |
| text | gradient-reveal-text | `src/components/ui/GradientRevealTextShowcase.jsx` | framer-motion, lucide-react |  |
| text | kinetic-reel-text | `src/components/ui/KineticReelText.jsx` | framer-motion | 단어가 세로 릴로 교대(이전·다음 단어가 위아래 흐리게) |
| text | split-text-reveal | `src/components/ui/SplitTextRevealShowcase.jsx` | framer-motion, lucide-react |  |
| text | spotlight-text | `src/components/ui/SpotlightTextShowcase.jsx` | framer-motion, lucide-react |  |
| text | typewriter-text | `src/components/ui/TypewriterTextShowcase.jsx` | framer-motion, lucide-react |  |
| text | velocity-marquee-text | `src/components/ui/VelocityMarqueeTextShowcase.jsx` | framer-motion, lucide-react | 두 줄이 반대 방향으로 흐름, 드래그 속도에 따라 가속 |
| text | word-by-word-text | `src/components/ui/WordByWordTextShowcase.jsx` | framer-motion, lucide-react |  |
| toggles | day-night-sky-toggle | `src/components/ui/DayNightSkyToggleShowcase.jsx` | framer-motion, lucide-react |  |
| toggles | glass-orb-toggle | `src/components/ui/GlassOrbToggle.tsx` | framer-motion |  |
| toggles | landscape-orb-toggle | `src/components/ui/LandscapeOrbToggleShowcase.jsx` | framer-motion, lucide-react |  |

합계 75개. 실렌더 확인 = 헤드리스 Chrome 1440×900 에서 원 사이트 쇼케이스를 열어 클릭·hover 후 시간대별 프레임을 본 것.
