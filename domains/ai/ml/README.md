---
type: domain
status: active
updated: 2026-09-11
tags: [aibrain, domain, ai-ml]
parent: ai
title: ai/ml — 머신러닝·딥러닝·컴퓨터비전
summary: ML/DL/CV 스택(Apple Silicon 대상)과 RAG·평가 계약 설계 원리. 항목은 개별 문서로 분리.
skills: [investigate]
---
# ai/ml — 머신러닝·딥러닝·컴퓨터비전 (백과사전 표지)

> ML/DL/CV를 **배우고 직접 만드는** 검증된 스택. 대상 하드웨어 = **MacBook Air M4 16GB, CUDA 없음** → Apple Silicon(MLX/Metal/MPS) + 16GB에서 실제 되는 규모만 A급, 무거운 CUDA-전용은 "클라우드 필요"로 명시. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). 로컬 LLM 추론·구축 = [../models](../models/README.md), 에이전트 = [../agents](../agents/README.md). 도구 설치 = 승인 후([installed.yaml](../../../main/installed.yaml)).

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** M4 16GB(CUDA 없음)에서 로컬로 학습·추론하는 스택(MLX·PyTorch MPS·OpenCV/YOLO·scikit-learn/MLflow)과 워크플로·학습 경로를 앞쪽에 두고, 뒤쪽은 RAG·검색 시스템 설계 원리 — 평가 계약, 근거층 데이터 모델, 결정론 라우팅, 수치 답변 계약, 대량 QA 성장 루프 — 와 드론 원격탐사 사례 요약이다. 사례 전문은 드론 다중분광 장에 있다.

## 항목 문서

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [Apple MLX — M4의 1급 학습 프레임워크](01-apple-mlx.md) — Apple 공식 배열·학습 프레임워크(ml-explore/mlx). unified memory를 살려 Apple Silicon 네이티브로 학습·파인튜닝.
- [PyTorch(MPS) · fastai — 표준 DL, Metal 가속](02-pytorch-mps.md) — PyTorch = 표준 딥러닝 프레임워크(Metal/MPS backend) · fastai = 그 위 고수준 API(강의 짝).
- [컴퓨터비전 — OpenCV + Ultralytics YOLO + CoreML](03-컴퓨터비전.md) — OpenCV(고전 CV·전처리, CPU 완전적합) + YOLO(객체탐지·세그·포즈) + coremltools(→CoreML 변환, ANE 추론).
- [고전 ML·실험 인프라 — scikit-learn · Jupyter · MLflow](04-고전-ml-실험-인프라.md) — scikit-learn(회귀·트리·클러스터, CPU) · Jupyter(노트북) · MLflow(로컬 실험추적 OSS).
- [핵심 워크플로 (M4 16GB 전 과정 로컬)](05-핵심-워크플로.md) — 실제로 되는 3개 파이프라인.
- [학습 경로 (검증된 무료 자원만 — 하이프 배제)](06-학습-경로.md) — 입문→원리→중급의 A급 무료 커리큘럼.
- [RAG·검색 시스템 설계 원리 (LLM은 생성기 1단계일 뿐)](07-rag-검색-시스템-설계-원리.md) — 문서 QA 시스템에서 정확도를 만드는 것은 모델 크기가 아니라 근거가 손실 없이 이동하는 경로라는 설계 원리 묶음. 생성 LLM은 검증된 근거를 사람 말로 바꾸는 마지막 단계이지, 못 찾은 사실을…
- [평가 계약 (evaluation contract — 질문 유형별로 무엇이 근거이고 무엇을 재나를 먼저 못박는다)](08-평가-계약.md) — 질문 유형마다 requiredevidence(그 답이 성립하려면 반드시 회수돼야 하는 근거 집합)와 metrics(그 유형에서 볼 지표)를 설정 파일 하나에 고정하는 계약(예: config/eva…
- [문서 코퍼스를 LLM 근거층으로 만드는 데이터 모델 (벡터 DB보다 canonical schema·provenance가 먼저)](09-문서-코퍼스를-llm-근거층으로-만드는-데이터-모델.md) — 표·시점·정정 이력을 가진 문서 코퍼스(공시·계약·규정·보고서)를 LLM 근거로 가공할 때, 청크 임베딩 전에 불변 원본 → 좌표 달린 파싱 조각 → 검증 fact → claim 계층과 식별자·시…
- [결정론 라우팅 우선 — LLM 도구선택은 잔여 질문에만](10-결정론-라우팅-우선.md) — 모든 질문을 LLM에 먼저 보내 도구를 고르게 하지 않고, 코드로 확정 가능한 질문은 서버가 직접 도구를 실행하며 해석·요약이 필요한 잔여만 LLM Function Calling에 맡기는 라우팅…
- [수치 답변 계약 — 표시 배율·요청 단위·질문 전제도 계산만큼 결정론 대상](11-수치-답변-계약.md) — 숫자 답변은 계산보다 표시·단위·전제 단계에서 더 자주 틀린다는 관측에서 나온 계약 묶음. 값을 맞게 찾아도 렌더링과 질문 해석에서 틀린다.
- [대량 QA 성장 루프 — 자기일관성이 아니라 원천으로 확증한 정답과 대조](12-대량-qa-성장-루프.md) — LLM 서비스를 수천~수만 문항으로 두드려 결함 클래스를 캐내는 반복 루프. 핵심은 채점 기준을 "답변이 백엔드 값과 일관적인가"가 아니라 "원천에서 재조회해 확증한 실제 값과 같은가"에 두는 것.
- [드론 다중분광 원격탐사 — 정답이 없는 대상의 학습·평가 (사례 전문)](13-드론-다중분광-원격탐사.md) — 짐벌·지상기준점·반사판·면(面) 정답이 전부 없는 조건에서 5밴드 드론 영상을 정사합성하고 의미분할로 수면 녹조를 탐지한 10주 프로젝트의 기술 기록. 사진측량(SfM) → 반사율 보정 → 분할…
<!-- toc:end -->

## 기존 aibrain 매핑 (중복 회피)
- **역할 분리**: ollama(설치됨)=로컬 LLM *추론* · MLX/HF=*학습·파인튜닝* · vllm(등록)=CUDA 서빙(M4 불가·클라우드). 층위가 달라 비중복.
- 드론 다중분광 원격탐사 사례(project:kwater-algae 환류) = *정답 없는 대상의 라벨·평가 설계 + 사진측량 전처리* 층 → 위 CV 항목(OpenCV·YOLO·CoreML = 도구 스택)과 층위가 달라 비중복. 평가 계약 항목과는 상보 — 그쪽은 LLM 답변 채점, 이쪽은 면(面) 산출물 채점.
- RAG·평가 계약·코퍼스 데이터 모델·결정론 라우팅·수치 답변 계약·대량 QA 루프 6항목(project:미래에셋AI공모전 환류) = *LLM 근거층 시스템 설계* 층 → 서빙·로컬 LLM 운용([ai/models](../models/README.md))·에이전트 루프([ai/agents](../agents/README.md))와 층위가 달라 비중복.
- 로컬 LLM 구축·서빙·RAG는 [ai/models](../models/README.md)에서 이어짐(이 문서=학습/CV 스택).
