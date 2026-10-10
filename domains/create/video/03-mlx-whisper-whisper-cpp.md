---
title: mlx-whisper · whisper.cpp — 자막·트랜스크립트 (A·M4)
summary: 로컬 음성→자막. mlx-whisper=M4 GPU 가속, whisper.cpp=크로스플랫폼 native.
tags: [create, video, mlx-whisper, whisper.cpp]
status: active
updated: 2026-08-16
related: [README.md]
---

# mlx-whisper · whisper.cpp — 자막·트랜스크립트 (A·M4)

> 장: [create/video — 영상편집·제작 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 로컬 음성→자막. mlx-whisper=M4 GPU 가속, whisper.cpp=크로스플랫폼 native.
- **핵심**: 로컬·미전송 · **mlx-whisper가 M4서 whisper.cpp보다 빠름**(수치는 블로그 벤치 `unverified` — 실기 벤치 권장).
- **근거**: pypi `mlx-whisper`(ml-explore) · github.com/ggml-org/whisper.cpp.
- **적용**: 기존 agent-reach transcribe(설치됨)가 자막 커버 → mlx-whisper는 **M4 가속 대안**으로만(속도 우위 시 승계, 중복 신설 아님).
