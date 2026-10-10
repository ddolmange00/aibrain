---
type: domain
status: active
updated: 2026-10-07
tags: [aibrain, domain, ai-models]
parent: ai
title: ai/models — AI 모델·API (백과사전 표지)
summary: 무료 LLM·로컬 모델(vLLM/Ollama)·API 제공처 + 로컬-우선 LLM 구축 스택(대표님 "로컬 AI 회사" 비전). ⚠️ "무료 Claude/API 우회"류 다수 — 약관·보안 리스크…
---
# ai/models — AI 모델·API (백과사전 표지)

> 무료 LLM·로컬 모델(vLLM/Ollama)·API 제공처 + **로컬-우선 LLM 구축 스택**(대표님 "로컬 AI 회사" 비전). ⚠️ "무료 Claude/API 우회"류 다수 — 약관·보안 리스크, 실사용 전 검증 필수. 대상 머신 = **2대(2026-08-08~)**: ①win 주력 = Windows 11 + RTX 5070 Ti 12GB(CUDA sm_120) — **현행 로컬 스택 SSOT = [main/local-ai-win.md](../../../main/local-ai-win.md) + installed.yaml `env.win.ollama`(12모델)** ②mac 구개발기 = M4 16GB CUDA 없음(아래 MLX 절은 이쪽 전용). ML 학습·CV = [../ml](../ml/README.md), 에이전트 = [../agents](../agents/README.md).

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** 모델·API 지식은 두 축이다. 하나는 무료 LLM 목록·우회툴 경계·오픈 웨이트 동향·하드웨어 적합 탐색처럼 어떤 모델을 어디서 얼마에 쓰는지의 지도이고, 다른 하나는 로컬-우선 LLM 구축 스택(MLX-LM, 추론 런타임, 파인튜닝, RAG·임베딩, 로컬 AI 회사 아키텍처)이다. 구축 스택 절은 mac(M4 16GB) 전제로 조사된 것이므로 win 현행은 `로컬 LLM 실전` 항목과 main/local-ai-win.md를 우선한다. 무료 API 우회류는 약관·보안 리스크가 있어 승인 경계 항목을 먼저 본다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [vLLM — 로컬 LLM 고성능 서빙](01-vllm.md) — Ollama 대안, 처리량·효율 우선 로컬 서빙 엔진.
- [오픈 웨이트 에이전트 모델 동향 (Qwen / 병합 / 양자화) — 관찰](02-오픈-웨이트-에이전트-모델-동향-관찰.md) — Qwen3.x 계열 에이전트 능력·FP4 MoE 양자화·커뮤니티 다단계 파인튜닝 병합(Fable-Fusion 류 명칭)이 2026-07 좋아요에 대량 등장.
- [awesome-freellm-apis — 무료 LLM 목록](03-awesome-freellm-apis.md) — 무료 LLM/API 제공처 모음 레포(로컬 카드 스냅샷 = 28개 제공업체·242+ 모델, 2026-06 수집 — 원 repo 자동 갱신형이라 수치는 수집 시점 값).
- [무료 API 우회툴 = APPROVAL 경계](04-무료-api-우회툴-approval-경계.md) — "무료 Claude Code/API 무제한"류(free-claude-code 등) 리다이렉트 도구.
- [로컬 LLM 실전 (하드웨어 현실 — 머신별)](05-로컬-llm-실전.md) — 로컬 모델 실사용 기준 — 어떤 하드웨어에서 뭐가 쓸 만한가.
- [llmfit · OmniRoute — 하드웨어 적합 모델 탐색 + 다중 프로바이더 게이트웨이 (도구, 미설치 · 2026-09-13)](06-llmfit-omniroute.md) — 로컬 모델 선택과 프로바이더 라우팅을 자동화하는 오픈소스 2종(gh api 실존 확인).
- [AI 모델 — 2026-09-13 좋아요 관찰 (비등재·게이트)](07-2026-09-13-좋아요-관찰.md) — 2026-09-13 좋아요 관찰 중 비등재·게이트 판정 — 레이어별 추론, 시한부 무료 티어, 무검열 27B 재등장.
- [MLX-LM — M4의 1급 LLM 추론·파인튜닝 (A+)](08-mlx-lm-m4의-1급-llm-추론-파인튜닝.md) — Apple 공식 MLX 기반 LLM 런타임(ml-explore/mlx-lm). unified memory·Metal 가속.
- [로컬 추론 런타임 삼종 — llama.cpp · LM Studio · Ollama](09-로컬-추론-런타임-삼종-llama-cpp-lm-studio-ollama.md) — llama.cpp(GGUF 범용·최광 모델커버, Metal) · LM Studio(GUI+OpenAI호환 서버, MLX+llama.cpp 자동선택) · Ollama(기존 설치, 간편 서버·툴 백엔…
- [파인튜닝 — MLX-LM(로컬) · unsloth · axolotl](10-파인튜닝-mlx-lm-unsloth-axolotl.md) — MLX-LM LoRA(로컬 1순위) · unsloth(고속 SFT/DPO/GRPO, 2026 Apple Silicon 공식지원 착수·성숙 진행중) · axolotl(YAML, CUDA중심=클라우드…
- [RAG·임베딩 — LlamaIndex · sentence-transformers · (LangChain)](11-rag-임베딩-llamaindex-sentence-transformers.md) — LlamaIndex(RAG·하이브리드 검색 강점) · sentence-transformers(로컬 임베딩, 외부전송0) · LangChain/LangGraph(에이전트 오케스트, 코드량↑).
- [임베딩·벡터 검색 — EmbeddingGemma 2 · 실행 수단 · 벡터 저장소 (2026-10-07 조사, win 주력 기준)](12-임베딩-벡터-검색-embeddinggemma-2-실행-수단-벡터-저장소.md) — 공시·뉴스·문서를 벡터로 바꿔 중복 제거·군집·유사 검색·매핑에 쓰는 로컬 스택 후보 묶음. 외부 전송 0.
- ["로컬 AI 회사" 최소 아키텍처 (오픈소스·로컬 완결 — 대표님 비전)](13-로컬-ai-회사-최소-아키텍처.md) — 외부 API키 없이 로컬만으로 도는 AI 스택 스케치.
- [awesome-freellm-apis — 무료 LLM API 목록 (live 카드, 원문 README.ko 보존)](material/awesome-freellm-apis.md)
<!-- toc:end -->
