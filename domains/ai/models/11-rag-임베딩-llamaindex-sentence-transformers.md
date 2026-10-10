---
title: RAG·임베딩 — LlamaIndex · sentence-transformers · (LangChain)
summary: LlamaIndex(RAG·하이브리드 검색 강점) · sentence-transformers(로컬 임베딩, 외부전송0) · LangChain/LangGraph(에이전트 오케스트, 코드량↑).
tags: [ai-models, rag]
status: active
updated: 2026-07-12
related: [README.md]
---

# RAG·임베딩 — LlamaIndex · sentence-transformers · (LangChain)

> 장: [ai/models — AI 모델·API (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

> 소속 절: ⭐ 로컬-우선 LLM 구축 스택 (2026-07-12 조사 — ⚠️ **mac(M4 16GB) 전제 절** · win 현행은 위 "로컬 LLM 실전"과 local-ai-win.md)

- **정의**: LlamaIndex(RAG·하이브리드 검색 강점) · sentence-transformers(로컬 임베딩, 외부전송0) · LangChain/LangGraph(에이전트 오케스트, 코드량↑).
- **핵심**: 검색-heavy=LlamaIndex, 오케스트=LangGraph(→[../agents](../agents/README.md)). 로컬 임베딩+로컬 LLM이면 RAG 전 과정 외부전송 0.
- **근거**: pip install {llama-index, sentence-transformers, langchain-community}
- **적용**: 문서 Q&A·지식베이스 로컬 구축.
