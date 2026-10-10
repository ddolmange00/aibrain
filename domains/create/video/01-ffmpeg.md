---
title: ffmpeg — 편집 핵심 (A·로컬)
summary: 자막 번인·자르기·인코딩·리사이즈·크롭의 만능 CLI.
tags: [create, video, ffmpeg]
status: active
updated: 2026-08-16
related: [README.md]
---

# ffmpeg — 편집 핵심 (A·로컬)

> 장: [create/video — 영상편집·제작 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 자막 번인·자르기·인코딩·리사이즈·크롭의 만능 CLI.
- **핵심**: 모든 영상 워크플로의 백본 · 로컬·안전 · 자막 번인 `ffmpeg -i in.mp4 -vf "subtitles=sub.srt" out.mp4`.
- **근거**: `brew install ffmpeg` — 현행.
- **적용**: installed.yaml 등록 후보. 짧폼·자막·합성 최종 단계.
