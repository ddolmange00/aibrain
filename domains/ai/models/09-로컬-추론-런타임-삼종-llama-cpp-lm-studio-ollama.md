---
title: 로컬 추론 런타임 삼종 — llama.cpp · LM Studio · Ollama
summary: llama.cpp(GGUF 범용·최광 모델커버, Metal) · LM Studio(GUI+OpenAI호환 서버, MLX+llama.cpp 자동선택) · Ollama(기존 설치, 간편 서버·툴 백엔드).
tags: [ai-models]
status: active
updated: 2026-07-12
related: [README.md]
---

# 로컬 추론 런타임 삼종 — llama.cpp · LM Studio · Ollama

> 장: [ai/models — AI 모델·API (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

> 소속 절: ⭐ 로컬-우선 LLM 구축 스택 (2026-07-12 조사 — ⚠️ **mac(M4 16GB) 전제 절** · win 현행은 위 "로컬 LLM 실전"과 local-ai-win.md)

- **정의**: llama.cpp(GGUF 범용·최광 모델커버, Metal) · LM Studio(GUI+OpenAI호환 서버, MLX+llama.cpp 자동선택) · Ollama(기존 설치, 간편 서버·툴 백엔드).
- **핵심**: 라우팅 = MLX 포맷=속도 / GGUF=모델 커버리지. 전부 7~8B Q4 M4 쾌적. ⚠️ **LM Studio는 앱 자체가 폐쇄소스**(추론은 로컬·텔레메트리 정책 미정밀검증) → 순수 오픈소스는 llama.cpp/MLX-LM 직접.
- **근거**: github.com/ggml-org/llama.cpp · lmstudio.ai · (ollama 설치됨)
- **적용**: 추론 백엔드 선택지. 로컬-우선이면 llama.cpp/MLX-LM.
