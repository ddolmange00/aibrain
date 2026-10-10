---
title: 파인튜닝 — MLX-LM(로컬) · unsloth · axolotl
summary: MLX-LM LoRA(로컬 1순위) · unsloth(고속 SFT/DPO/GRPO, 2026 Apple Silicon 공식지원 착수·성숙 진행중) · axolotl(YAML, CUDA중심=클라우드).
tags: [ai-models]
status: active
updated: 2026-07-12
related: [README.md]
---

# 파인튜닝 — MLX-LM(로컬) · unsloth · axolotl

> 장: [ai/models — AI 모델·API (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

> 소속 절: ⭐ 로컬-우선 LLM 구축 스택 (2026-07-12 조사 — ⚠️ **mac(M4 16GB) 전제 절** · win 현행은 위 "로컬 LLM 실전"과 local-ai-win.md)

- **정의**: MLX-LM LoRA(로컬 1순위) · unsloth(고속 SFT/DPO/GRPO, 2026 Apple Silicon 공식지원 착수·성숙 진행중) · axolotl(YAML, CUDA중심=클라우드).
- **핵심**: **16GB 로컬 파인튜닝 = MLX-LM이 실질 유일 A급** · unsloth 공식은 상승세(커뮤니티 unsloth-mlx는 `unverified`) · 대형·풀파인튜닝·axolotl은 클라우드.
- **근거**: github.com/{ml-explore/mlx-lm, unslothai/unsloth, axolotl-ai-cloud/axolotl}
- **적용**: 로컬 파인튜닝 = MLX-LM 경로 고정.
