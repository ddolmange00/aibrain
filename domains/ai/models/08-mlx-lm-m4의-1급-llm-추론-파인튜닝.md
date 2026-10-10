---
title: MLX-LM — M4의 1급 LLM 추론·파인튜닝 (A+)
summary: Apple 공식 MLX 기반 LLM 런타임(ml-explore/mlx-lm). unified memory·Metal 가속.
tags: [ai-models, mlx-lm]
status: active
updated: 2026-07-12
related: [README.md]
---

# MLX-LM — M4의 1급 LLM 추론·파인튜닝 (A+)

> 장: [ai/models — AI 모델·API (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

> 소속 절: ⭐ 로컬-우선 LLM 구축 스택 (2026-07-12 조사 — ⚠️ **mac(M4 16GB) 전제 절** · win 현행은 위 "로컬 LLM 실전"과 local-ai-win.md)

- **정의**: Apple 공식 MLX 기반 LLM 런타임(ml-explore/mlx-lm). unified memory·Metal 가속.
- **핵심**: M4 최적 · Ollama 대비 30~50%↑(2차출처, M4 Air 실측 아님·참고값) · LoRA/DoRA/QLoRA/full 파인튜닝 로컬 가능(7B LoRA ≈30~90분, 피크 RAM ~7GB) · 외부전송 0. **로컬 LLM 스택의 신규 코어.**
- **근거**: github.com/ml-explore/mlx-lm · `pip install mlx-lm`
- **적용**: installed.yaml 등록 후보(로컬·vetting 무우려). 파인튜닝→GGUF 변환→Ollama/LM Studio 재투입.
