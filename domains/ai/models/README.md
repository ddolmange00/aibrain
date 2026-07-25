---
type: domain
status: active
updated: 2026-07-26
tags: [aibrain, domain, ai-models]
parent: ai
---
# ai/models — AI 모델·API (백과사전 표지)

> 무료 LLM·로컬 모델(vLLM/Ollama)·API 제공처 + **로컬-우선 LLM 구축 스택**(대표님 "로컬 AI 회사" 비전). ⚠️ "무료 Claude/API 우회"류 다수 — 약관·보안 리스크, 실사용 전 검증 필수. 대상 = **M4 16GB, CUDA 없음** → Apple Silicon 우선. ML 학습·CV = [../ml](../ml/README.md), 에이전트 = [../agents](../agents/README.md).

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### vLLM — 로컬 LLM 고성능 서빙
- **정의**: Ollama 대안, 처리량·효율 우선 로컬 서빙 엔진.
- **핵심**: 대량 서빙에 유리 · GPU 필요 · installed.yaml 로컬모델 후보.
- **근거**: github.com/vllm-project/vllm
- **적용**: main/installed.yaml local_llm 후보

### 오픈 웨이트 에이전트 모델 동향 (Qwen / 병합 / 양자화) — 관찰
- **정의**: Qwen3.x 계열 에이전트 능력·FP4 MoE 양자화·커뮤니티 다단계 파인튜닝 병합(Fable-Fusion 류 명칭)이 2026-07 좋아요에 대량 등장.
- **핵심**: M4 16GB 현실 = 7~8B Q4가 실사용 상한에 가깝다 · 27B/35B "3B 비용" 주장은 벤더 마케팅 → **실측 전 미채택** · 로컬 스택은 아래 MLX-LM·llama.cpp 경로 유지 · 웹 우회 API(gemini-web2api 등) = 약관 위반 후보 → 무료 API 우회 항목과 동일 게이트.
- **근거**: @streamerfunch·@0x0SojalSec·@analogalok (2026-07-26 X likes) — 벤치 수치 미검증
- **적용**: `미적용` (관찰·벤치 대기) · 실사용은 Ollama qwen2.5-coder:7b 유지

### awesome-freellm-apis — 무료 LLM 목록
- **정의**: 136+ 무료 LLM/API 제공처를 모은 레포.
- **핵심**: 무료 티어 탐색 시작점 · 제공처 약관·보안 개별 검증 필요.
- **근거**: github.com/open-free-llm-api/awesome-freellm-apis
- **적용**: material/awesome-freellm-apis.md 카드(본문 인라인)

### 무료 API 우회툴 = APPROVAL 경계
- **정의**: "무료 Claude Code/API 무제한"류(free-claude-code 등) 리다이렉트 도구.
- **핵심**: ⚠️ 약관 위반·코드 외부송출 보안 리스크 · 보관만, 사용은 승인 경계. free-claude-code는 제외(약관 위반).
- **근거**: @enoch4306 등 (보관)
- **적용**: `미적용` (가드 대상)

### 로컬 LLM 실전 (하드웨어 현실)
- **정의**: 로컬 모델 실사용 후기 — 어떤 하드웨어에서 쓸 만한가.
- **핵심**: M2 Mac 64GB에서 최근 모델 체감 급상승 · Ollama qwen2.5-coder 세팅됨. 16GB 현실 = 7~8B(Q4) 쾌적, 14B 빠듯, 32B+ 무리.
- **근거**: @iwashi86
- **적용**: main/installed.yaml local_llm(Ollama qwen2.5-coder:7b)

---
## ⭐ 로컬-우선 LLM 구축 스택 (2026-07-12 조사 — M4 16GB, 전부 2026 현행 확인)

### MLX-LM — M4의 1급 LLM 추론·파인튜닝 (A+)
- **정의**: Apple 공식 MLX 기반 LLM 런타임(ml-explore/mlx-lm). unified memory·Metal 가속.
- **핵심**: M4 최적 · Ollama 대비 30~50%↑(2차출처, M4 Air 실측 아님·참고값) · LoRA/DoRA/QLoRA/full 파인튜닝 로컬 가능(7B LoRA ≈30~90분, 피크 RAM ~7GB) · 외부전송 0. **로컬 LLM 스택의 신규 코어.**
- **근거**: github.com/ml-explore/mlx-lm · `pip install mlx-lm`
- **적용**: installed.yaml 등록 후보(로컬·vetting 무우려). 파인튜닝→GGUF 변환→Ollama/LM Studio 재투입.

### 로컬 추론 런타임 삼종 — llama.cpp · LM Studio · Ollama
- **정의**: llama.cpp(GGUF 범용·최광 모델커버, Metal) · LM Studio(GUI+OpenAI호환 서버, MLX+llama.cpp 자동선택) · Ollama(기존 설치, 간편 서버·툴 백엔드).
- **핵심**: 라우팅 = MLX 포맷=속도 / GGUF=모델 커버리지. 전부 7~8B Q4 M4 쾌적. ⚠️ **LM Studio는 앱 자체가 폐쇄소스**(추론은 로컬·텔레메트리 정책 미정밀검증) → 순수 오픈소스는 llama.cpp/MLX-LM 직접.
- **근거**: github.com/ggml-org/llama.cpp · lmstudio.ai · (ollama 설치됨)
- **적용**: 추론 백엔드 선택지. 로컬-우선이면 llama.cpp/MLX-LM.

### 파인튜닝 — MLX-LM(로컬) · unsloth · axolotl
- **정의**: MLX-LM LoRA(로컬 1순위) · unsloth(고속 SFT/DPO/GRPO, 2026 Apple Silicon 공식지원 착수·성숙 진행중) · axolotl(YAML, CUDA중심=클라우드).
- **핵심**: **16GB 로컬 파인튜닝 = MLX-LM이 실질 유일 A급** · unsloth 공식은 상승세(커뮤니티 unsloth-mlx는 `unverified`) · 대형·풀파인튜닝·axolotl은 클라우드.
- **근거**: github.com/{ml-explore/mlx-lm, unslothai/unsloth, axolotl-ai-cloud/axolotl}
- **적용**: 로컬 파인튜닝 = MLX-LM 경로 고정.

### RAG·임베딩 — LlamaIndex · sentence-transformers · (LangChain)
- **정의**: LlamaIndex(RAG·하이브리드 검색 강점) · sentence-transformers(로컬 임베딩, 외부전송0) · LangChain/LangGraph(에이전트 오케스트, 코드량↑).
- **핵심**: 검색-heavy=LlamaIndex, 오케스트=LangGraph(→[../agents](../agents/README.md)). 로컬 임베딩+로컬 LLM이면 RAG 전 과정 외부전송 0.
- **근거**: pip install {llama-index, sentence-transformers, langchain-community}
- **적용**: 문서 Q&A·지식베이스 로컬 구축.

### ⭐ "로컬 AI 회사" 최소 아키텍처 (오픈소스·로컬 완결 — 대표님 비전)
- **정의**: 외부 API키 없이 로컬만으로 도는 AI 스택 스케치.
- **핵심**:
  ```
  추론:    Ollama 또는 MLX-LM 서버 (7~8B Q4)
  UI/에이전트: OpenWebUI(팀 챗) 또는 AnythingLLM(문서RAG+에이전트, LanceDB 내장)
  RAG:     sentence-transformers(임베딩) + LlamaIndex / AnythingLLM 내장
  파인튜닝: MLX-LM LoRA → GGUF 변환 → 추론층 재투입
  오케스트: LangGraph (복잡 멀티스텝일 때만)
  ```
  전 구성요소 로컬 완결·데이터 미송출(LM Studio만 앱 폐쇄소스). OpenWebUI·AnythingLLM 모두 Docker 로컬.
- **근거**: github.com/{open-webui/open-webui, Mintplex-Labs/anything-llm} — 현행 확인.
- **적용**: 로컬 AI 회사 구축 착수 골격. 설치는 승인 후(installed.yaml 등록 대상).
