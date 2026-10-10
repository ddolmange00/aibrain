---
type: domain
status: active
updated: 2026-08-16
tags: [aibrain, domain, create, video]
parent: create
title: create/video — 영상편집·제작 (백과사전 표지)
summary: 코드/CLI·AI 영상 도구. 로컬-우선(무료·미전송) A급 우선, 클라우드·유료는 명시. ⚠️ 2026-07-12 조사분은 mac(M4) 전제 — mlx-whisper 는 mac 전용, win…
skills: [investigate]
---
# create/video — 영상편집·제작 (백과사전 표지)

> 코드/CLI·AI 영상 도구. 로컬-우선(무료·미전송) A급 우선, 클라우드·유료는 명시. ⚠️ 2026-07-12 조사분은 mac(M4) 전제 — mlx-whisper 는 **mac 전용**, win 주력 머신은 whisper.cpp(CUDA)·faster-whisper 경로. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). 도구 설치 = 승인 후([installed.yaml](../../../main/installed.yaml)).

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** 영상 제작은 로컬 도구 조합이 기본이다. 편집은 ffmpeg, 무음 컷은 Auto-Editor, 자막은 whisper 계열, 코드 기반 영상은 Remotion이 맡고, 키프레임 추출은 시각 분석의 입력이 된다. 유료·전송이 따르는 클라우드 급행(Opus Clip·Descript·CapCut)은 속도가 필요할 때만 쓴다. 실제 조합 순서는 핵심 워크플로 항목에 있다.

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
<!-- toc:end -->
