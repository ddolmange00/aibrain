---
title: HyperFrames — HTML+GSAP→영상, 에이전트용 (A·로컬 렌더)
summary: HTML·CSS·GSAP 타임라인을 MP4로 렌더하는 에이전트용 오픈소스(Apache-2.0)와 엔진 선택 규칙(HTML·Remotion·HyperFrames·Three.js·Motion).
tags: [create, video, hyperframes, gsap, motion]
status: active
updated: 2026-10-11
related: [README.md, skills/motion-video/SKILL.md]
---

# HyperFrames — HTML+GSAP→영상, 에이전트용 (A·로컬 렌더)

> 장: [create/video — 영상편집·제작 (백과사전 표지)](README.md) — 항목 문서. 실행 절차·렌더러 = [motion-video 스킬](skills/motion-video/SKILL.md).

- **정의**: 에이전트가 HTML·CSS·GSAP 타임라인을 쓰면 CLI가 MP4로 렌더하는 HeyGen의 오픈소스 도구("Write HTML. Render video. Built for agents.").
- **핵심**: Apache-2.0이라 회사 규모 라이선스 조건이 없습니다(Remotion과 차이) · Node 22+·FFmpeg 필요 · `npx hyperframes init` → `preview` → `render` · Claude Code 플러그인 있음(`claude plugin marketplace add heygen-com/hyperframes`).
- **엔진 선택 규칙**(@flxrnc): 10초 미만 아이디어 1개 → 순수 HTML/CSS · 시리즈·템플릿·데이터 영상 → Remotion · 웹페이지·GSAP식 사고 → HyperFrames · 3D → Three.js · 영상이 아니라 제품 UI 안의 모션 → Motion(MIT)·GSAP. 엔진과 수치를 프롬프트 OUTPUT 줄에 명시해야 모델이 임의로 고르지 않습니다(예: "Remotion composition, 1920x1080, 30 fps, 450 frames").
- **근거**: github.com/heygen-com/hyperframes(Apache-2.0·★60k·2026-10-10 push, 확인 2026-10-11) · GSAP 100% 무료(SplitText·MorphSVG 포함)는 기사 주장이라 미검증 · @flxrnc 2026-09-30.
- **적용**: 미적용(설치는 승인 후).
