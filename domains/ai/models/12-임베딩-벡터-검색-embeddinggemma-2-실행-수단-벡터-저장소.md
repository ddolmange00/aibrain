---
title: 임베딩·벡터 검색 — EmbeddingGemma 2 · 실행 수단 · 벡터 저장소 (2026-10-07 조사, win 주력 기준)
summary: 공시·뉴스·문서를 벡터로 바꿔 중복 제거·군집·유사 검색·매핑에 쓰는 로컬 스택 후보 묶음. 외부 전송 0.
tags: [ai-models]
status: active
updated: 2026-10-07
related: [README.md]
---

# 임베딩·벡터 검색 — EmbeddingGemma 2 · 실행 수단 · 벡터 저장소 (2026-10-07 조사, win 주력 기준)

> 장: [ai/models — AI 모델·API (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

> 소속 절: ⭐ 로컬-우선 LLM 구축 스택 (2026-07-12 조사 — ⚠️ **mac(M4 16GB) 전제 절** · win 현행은 위 "로컬 LLM 실전"과 local-ai-win.md)

- **정의**: 공시·뉴스·문서를 벡터로 바꿔 중복 제거·군집·유사 검색·매핑에 쓰는 로컬 스택 후보 묶음. 외부 전송 0.
- **핵심 — EmbeddingGemma 2**(Google, 2026-10-06 공개, Gemma 4 기반):
  - **Apache 2.0**. 전체 740M = 텍스트 270M + 비전 170M + 오디오 300M(필요할 때만 로드). 출력 768차원, Matryoshka로 512·256·128 축소(256까지 손실 거의 없음 — 공식 표기, 축소 뒤 L2 재정규화). 컨텍스트 8,192토큰. 작업 접두어("search"·"clustering" 등)를 붙여야 품질이 난다.
  - 점수(벤더 자기보고 = P4): 다국어 MTEB v2 61.15 → 61.36(v1과 사실상 같음), 코드 68.76 → 78.68. **한국어 개별 점수는 공식 자료에 없음(미확인)**. v2만의 새 가치는 문서 안 표·차트 이미지 검색(비전).
  - **float16 금지**(NaN·조용한 품질 저하 — 모델 카드). CPU는 fp32 권장. 그런데 onnx-community 저장소엔 fp16·q4f16 판도 있어 충돌 — 안전성 미확인이라 int8 ONNX나 GGUF Q8_0 우선.
  - 파일 크기: GGUF Q8_0 310MB·BF16 558MB / ONNX fp32 1,084MB·int8 314MB. 블로그의 191MB는 Pixel 휴대폰 양자화 수치라 PC로 옮길 수 없다. 실행 중 메모리·지연은 미측정.
  - 실행: transformers·sentence-transformers(6.1+), llama.cpp GGUF, Ollama `embeddinggemma-2`, transformers.js(WebGPU), vLLM, LiteRT.
- **핵심 — Rust 실행**: fastembed-rs(https://github.com/Anush008/fastembed-rs)는 **v1(300m, Q4)만** 지원. candle엔 임베딩 예제 없음. ort(https://github.com/pykeio/ort)로 ONNX 직접 로드가 유일한 v2 경로 [추정, fp16 주의].
- **핵심 — 저메모리 대안**: model2vec `potion-multilingual-128M`(https://huggingface.co/minishlab/potion-multilingual-128M, MIT, 한국어 태그) — 정적 임베딩이라 아주 가볍다. 중복 제거 1차 필터 후보.
- **핵심 — 벡터 저장소**: LanceDB(https://github.com/lancedb/lancedb, Rust 코어·내장형·열 지향 Lance 포맷 → Parquet 원칙과 맞음, 1순위) · sqlite-vec(https://github.com/asg017/sqlite-vec, SQLite 확장, 2026-05 이후 커밋 공백) · USearch(https://github.com/unum-cloud/USearch, HNSW, Rust 바인딩).
- **근거**: https://blog.google/innovation-and-ai/technology/developers-tools/embeddinggemma-2/ · https://ai.google.dev/gemma/docs/embeddinggemma/model_card_2 · https://huggingface.co/ggml-org/embeddinggemma-2-GGUF · https://huggingface.co/onnx-community/embeddinggemma-2-ONNX (수집 2026-10-07, P1 공식 문서 — 벤치마크 점수만 P4). 각 저장소 README(수집 2026-10-07, P1). 재검증 = 모델 30일 → **2026-11-06**, 도구 90일 → 2027-01-05.
- **적용**: `미적용`. STOCKBOT 제안(2026-10-07 대표님 브리핑): 개발 종료 뒤 1회성 오프라인 실측(공시·뉴스 중복 제거 정밀도: v2 Q8 256차원 vs v1 vs model2vec, 저장 LanceDB) → 관계망 종목↔테마 매핑·과거 유사 공시 검색. 매매 가중 0(관측 전용), LLM 역할 확장이므로 대표님 승인 대상.
