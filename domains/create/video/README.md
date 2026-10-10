---
type: domain
status: active
updated: 2026-10-11
tags: [aibrain, domain, create, video]
parent: create
title: create/video — 영상편집·제작 (백과사전 표지)
summary: 코드/CLI·AI 영상 도구. 로컬-우선(무료·미전송) A급 우선, 클라우드·유료는 명시. ⚠️ 2026-07-12 조사분은 mac(M4) 전제 — mlx-whisper 는 mac 전용, win…
skills: [investigate, motion-video]
---
# create/video — 영상편집·제작 (백과사전 표지)

> 코드/CLI·AI 영상 도구. 로컬-우선(무료·미전송) A급 우선, 클라우드·유료는 명시. ⚠️ 2026-07-12 조사분은 mac(M4) 전제 — mlx-whisper 는 **mac 전용**, win 주력 머신은 whisper.cpp(CUDA)·faster-whisper 경로. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). 도구 설치 = 승인 후([installed.yaml](../../../main/installed.yaml)).
> **실행 = [motion-video 스킬](skills/motion-video/SKILL.md)**(도메인 스킬 클러스터 SSOT, setup-windows.ps1이 전역 junction으로 배포). 코드 구동 모션 항목(09~14)은 지식 정본이고, 절차·렌더러(`scripts/render.mjs`, 의존성 0, Chrome CDP 직구동)·토큰(`assets/motion.js`)은 스킬에 있다. 대표님 2026-10-11 "모션영상 작업 엄청 많이 필요" — 고밀도 항목 허용·스킬화 근거.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** 영상 제작은 로컬 도구 조합이 기본이다. 편집은 ffmpeg, 무음 컷은 Auto-Editor, 자막은 whisper 계열, 코드 기반 영상은 Remotion이 맡고, 키프레임 추출은 시각 분석의 입력이 된다. 처음부터 코드로 그리는 모션 영상(런칭·로고·3D 제품 샷·루프 GIF)은 지시형 프롬프트로 수치를 고정하고, 렌더 계약을 지킨 HTML/three.js를 프레임 단위로 렌더해 랩 루프로 고친 뒤, 코드 합성 사운드와 X 규격으로 마감한다(09~14, 실행 = motion-video 스킬). 유료·전송이 따르는 클라우드 급행(Opus Clip·Descript·CapCut)은 속도가 필요할 때만 쓴다. 실제 조합 순서는 핵심 워크플로 항목에 있다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [ffmpeg — 편집 핵심 (A·로컬)](01-ffmpeg.md) — 자막 번인·자르기·인코딩·리사이즈·크롭의 만능 CLI.
- [Auto-Editor — 무음·정지 자동컷 (A·로컬)](02-auto-editor.md) — 긴 영상의 무음·정지 구간을 자동 제거하는 CLI(v31.2.0, 2026-07).
- [mlx-whisper · whisper.cpp — 자막·트랜스크립트 (A·M4)](03-mlx-whisper-whisper-cpp.md) — 로컬 음성→자막. mlx-whisper=M4 GPU 가속, whisper.cpp=크로스플랫폼 native.
- [키프레임 추출 → 시각 분석 (A·로컬)](04-키프레임-추출-시각-분석.md) — 영상에서 장면전환·대표 프레임을 이미지로 뽑아 멀티모달 분석(자막만으론 못 읽는 화면 정보 확보).
- [Remotion — React 코드→영상 (A·로컬 렌더)](05-remotion.md) — React 코드로 영상을 프로그래매틱 생성(데이터·자막·모션 배선).
- [AI 클라우드 급행 — Opus Clip · Descript · CapCut (⚠️유료·전송)](06-ai-클라우드-급행-opus-clip-descript-capcut.md) — 롱폼→바이럴 짧폼 자동추출(Opus Clip)·텍스트기반 편집/더빙(Descript)·짧폼 캡션(CapCut).
- [영상 — 핵심 워크플로](07-핵심-워크플로.md) — 영상 제작 핵심 워크플로 — 실제 되는 흐름 3개.
- [영상 — 기존 aibrain 매핑](08-기존-aibrain-매핑.md) — yt-dlp·agent-reach transcribe 등 설치된 도구와 이 장 항목의 역할 구분.
- [HyperFrames — HTML+GSAP→영상, 에이전트용 (A·로컬 렌더)](09-hyperframes.md) — HTML·CSS·GSAP 타임라인을 MP4로 렌더하는 에이전트용 오픈소스(Apache-2.0)와 엔진 선택 규칙(HTML·Remotion·HyperFrames·Three.js·Motion).
- [코드 구동 모션 — 렌더 계약·프레임 고정 렌더 (A·로컬)](10-코드-구동-모션-렌더-계약.md) — LLM이 프레임을 그리는 코드를 쓰고 헤드리스 브라우저가 프레임을 고정해 찍는 제작 방식 — 렌더 계약·renderAt(t)·닫힌식 스프링·CDP 렌더러 실측.
- [지시형 모션 프롬프트 — 형용사를 수치로 (A)](11-지시형-모션-프롬프트.md) — 형용사를 재질·조명·카메라·박자·스프링 수치로 바꾸는 8줄 템플릿(GOAL~QA)과 금지 목록·주연/조연 위계.
- [모션 수치표 — 프레임 단위 (A)](12-모션-수치표.md) — 이징 cubic-bezier·감쇠비·길이·스태거·박자 그리드·홀드·WCAG를 프레임 단위로 환산한 기본값표와 "느낌" 피드백 번역.
- [랩 루프 — 렌더·관찰·수정 (A)](13-랩-루프.md) — 첫 렌더를 초안으로 보고 스틸·콘택트시트·어니언스킨·앞뒤 프레임 비교·수치 감사로 프레임 번호 노트를 써서 고치는 반복.
- [코드 합성 사운드·루프·X 내보내기 (A)](14-코드-합성-사운드-루프-x-내보내기.md) — Web Audio 코드 합성 효과음(그림 +1프레임, -14 LUFS/-1 dBTP)·측정 기반 싱크·무이음 루프·X용 MP4/GIF 내보내기 규격과 실측.
<!-- toc:end -->
