---
type: domain
status: active
updated: 2026-07-03
tags: [aibrain, domain, ai-models]
parent: ai
---
# ai/models — AI 모델·API (백과사전 표지)

> 무료 LLM·로컬 모델(vLLM/Ollama)·API 제공처. ⚠️ "무료 Claude/API 우회"류 다수 — 약관·보안 리스크, 실사용 전 검증 필수.

## ⭐ 핵심 (백과사전 항목 — 양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### vLLM — 로컬 LLM 고성능 서빙
- **정의**: Ollama 대안, 처리량·효율 우선 로컬 서빙 엔진.
- **핵심**: 대량 서빙에 유리 · GPU 필요 · installed.yaml 로컬모델 후보.
- **근거**: github.com/vllm-project/vllm (A)
- **적용**: main/installed.yaml local_llm 후보

### awesome-freellm-apis — 무료 LLM 목록
- **정의**: 136+ 무료 LLM/API 제공처를 모은 레포.
- **핵심**: 무료 티어 탐색 시작점 · 제공처 약관·보안 개별 검증 필요.
- **근거**: github.com/open-free-llm-api/awesome-freellm-apis (A)
- **적용**: material/awesome-freellm-apis.md 카드(본문 인라인)

### 무료 API 우회툴 = APPROVAL 경계
- **정의**: "무료 Claude Code/API 무제한"류(free-claude-code 등) 리다이렉트 도구.
- **핵심**: ⚠️ 약관 위반·코드 외부송출 보안 리스크 · 보관만, 사용은 승인 경계. free-claude-code는 제외(약관 위반).
- **근거**: @enoch4306 등 (C→보관)
- **적용**: `미적용` (가드 대상)

### 로컬 LLM 실전 (하드웨어 현실)
- **정의**: 로컬 모델 실사용 후기 — 어떤 하드웨어에서 쓸 만한가.
- **핵심**: M2 Mac 64GB에서 최근 모델 체감 급상승 · Ollama qwen2.5-coder 세팅됨.
- **근거**: @iwashi86 (B)
- **적용**: main/installed.yaml local_llm(Ollama qwen2.5-coder:7b)

## 3축
- `material/` — 원천 착지 + 큐레이션 로그: [from-likes.md](material/from-likes.md) · [awesome-freellm-apis.md](material/awesome-freellm-apis.md).
- `ideas/` — 미적용 아이디어 (생기면 생성).
- `projects/` — 적용사례 (생기면 생성).
- `README.md`(이 파일) — 핵심 표지.

## 분류기 키
classifier_key=`ai-models` → 이 폴더 material. (원천 분류 파이프 `sources/`는 2026-07-03 제거 — 재구축 대기.)
