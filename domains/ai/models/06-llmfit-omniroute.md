---
title: llmfit · OmniRoute — 하드웨어 적합 모델 탐색 + 다중 프로바이더 게이트웨이 (도구, 미설치 · 2026-09-13)
summary: 로컬 모델 선택과 프로바이더 라우팅을 자동화하는 오픈소스 2종(gh api 실존 확인).
tags: [ai-models, llmfit, omniroute]
status: active
updated: 2026-09-13
related: [README.md]
---

# llmfit · OmniRoute — 하드웨어 적합 모델 탐색 + 다중 프로바이더 게이트웨이 (도구, 미설치 · 2026-09-13)

> 장: [ai/models — AI 모델·API (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 로컬 모델 선택과 프로바이더 라우팅을 자동화하는 오픈소스 2종(gh api 실존 확인).
- **핵심**:
  - **llmfit**(`AlexsJones/llmfit`, MIT, 36k★) — 내 GPU/RAM에 **어떤 모델이 어느 양자화로 맞는지** 한 명령으로 판정·다운로드·벤치. 현행 수동 판정선(local-ai-win.md §3 VRAM 예산 9,530MiB)을 대체할 수 있는지 실측 후 결정 — **12GB VRAM 기준 gemma4/qwen3.5 판정과 일치하는지가 채택 조건**.
  - **OmniRoute**(`diegosouzapw/OmniRoute`, MIT, 65k★) — 단일 엔드포인트로 352 프로바이더·1200+ 모델 라우팅(무료 게이트웨이). ⚠️ **키가 게이트웨이를 경유** — 셀프호스트가 아니면 코드·키 외부 송출 표면. 로컬 배포 전제로만 후보. 현행 orca 로컬 LLM 배정(gemma4:12b 단일 적재)과의 충돌 검토 필요.
- **근거**: @charliejhills (2026-09-11) → gh api 확인(별·라이선스). 성능 주장은 미검증.
- **적용**: `미적용` — llmfit은 저위험(로컬 읽기) → 1회 실측 후 판정.
