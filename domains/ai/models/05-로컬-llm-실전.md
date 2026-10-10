---
title: 로컬 LLM 실전 (하드웨어 현실 — 머신별)
summary: 로컬 모델 실사용 기준 — 어떤 하드웨어에서 뭐가 쓸 만한가.
tags: [ai-models, llm]
status: active
updated: 2026-10-07
related: [README.md]
---

# 로컬 LLM 실전 (하드웨어 현실 — 머신별)

> 장: [ai/models — AI 모델·API (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 로컬 모델 실사용 기준 — 어떤 하드웨어에서 뭐가 쓸 만한가.
- **핵심**: **win 12GB VRAM(현행 주력)**: 판정선 = VRAM 예산 9,530 MiB(local-ai-win.md §3) · gemma4:12b 100% GPU 적재·한국어 9초 · deepseek-r1:14b(REFUTE)·qwen3.5:9b(한국어 대량·256K ctx)·gemma4:26b-a4b(MoE 활성 4B라 초과에도 실용) 실측 가동 · **mac 16GB(구)**: 7~8B(Q4) 쾌적·14B 빠듯·32B+ 무리.
- **근거**: main/local-ai-win.md 2026-08-08~09 실측 · @iwashi86(구 mac 관찰)
- **적용**: installed.yaml `env.win.ollama`(win 현행) · `local_llm:` 절(mac 전용)
