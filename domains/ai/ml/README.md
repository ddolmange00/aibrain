---
type: domain
status: active
updated: 2026-07-12
tags: [aibrain, domain, ai-ml]
parent: ai
---
# ai/ml — 머신러닝·딥러닝·컴퓨터비전 (백과사전 표지)

> ML/DL/CV를 **배우고 직접 만드는** 검증된 스택. 대상 하드웨어 = **MacBook Air M4 16GB, CUDA 없음** → Apple Silicon(MLX/Metal/MPS) + 16GB에서 실제 되는 규모만 A급, 무거운 CUDA-전용은 "클라우드 필요"로 명시. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). 로컬 LLM 추론·구축 = [../models](../models/README.md), 에이전트 = [../agents](../agents/README.md). 도구 설치 = 승인 후([installed.yaml](../../../main/installed.yaml)).

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### Apple MLX — M4의 1급 학습 프레임워크
- **정의**: Apple 공식 배열·학습 프레임워크(ml-explore/mlx). unified memory를 살려 Apple Silicon 네이티브로 학습·파인튜닝.
- **핵심**: M4 최적 · 16GB로 양자화 7B급 LoRA 파인튜닝·소형 학습 가능 · 로컬 완결(데이터 미송출). 로컬 LLM 파인튜닝의 축(모델 서빙은 [ai/models](../models/README.md) MLX-LM/ollama).
- **근거**: github.com/ml-explore/mlx (Apple 공식, 활발) — 2026 현행 확인.
- **적용**: installed.yaml 등록 후보(로컬·vetting 무우려).

### PyTorch(MPS) · fastai — 표준 DL, Metal 가속
- **정의**: PyTorch = 표준 딥러닝 프레임워크(Metal/MPS backend) · fastai = 그 위 고수준 API(강의 짝).
- **핵심**: MPS는 **beta** — 소형 학습·추론 OK, 대형 풀파인튜닝은 클라우드. ⚠️ macOS 26(Tahoe) MPS 미탐지 회귀 이슈(#167679) — 설치 시 PyTorch↔macOS 버전 조합 확인.
- **근거**: developer.apple.com/metal/pytorch · fastai v2.8.7(2026-02 유지보수).
- **적용**: 입문·중급 실습 기본 프레임워크.

### 컴퓨터비전 — OpenCV + Ultralytics YOLO + CoreML
- **정의**: OpenCV(고전 CV·전처리, CPU 완전적합) + YOLO(객체탐지·세그·포즈) + coremltools(→CoreML 변환, ANE 추론).
- **핵심**: **YOLO11=안정·프로덕션 권장**, YOLO26(2026-01·NMS-free) 신규 · 소형(n/s)은 M4 로컬 학습·추론 OK, 대형(x)=클라우드. ⚠️ **YOLO=AGPL-3.0**(상용/배포 시 라이선스 검토 필수). 변환은 `torch.jit.trace` 안정 경로.
- **근거**: github.com/{opencv, ultralytics, apple/coremltools} — 현행.
- **적용**: 이미지분류·객체탐지 앱 파이프라인(아래 워크플로).

### 고전 ML·실험 인프라 — scikit-learn · Jupyter · MLflow
- **정의**: scikit-learn(회귀·트리·클러스터, CPU) · Jupyter(노트북) · MLflow(로컬 실험추적 OSS).
- **핵심**: 전부 CPU·로컬 적합 · MLflow=self-host라 데이터 유출 0(클라우드 W&B는 B급 — 메타데이터 전송 주의). HuggingFace transformers/datasets=사전학습 모델·데이터 허브(추론·LoRA 적합).
- **근거**: scikit-learn·Jupyter·MLflow(Databricks OSS)·HF — 현행.
- **적용**: 모든 실험의 기본 substrate.

### 핵심 워크플로 (M4 16GB 전 과정 로컬)
- **정의**: 실제로 되는 3개 파이프라인.
- **핵심**: ①**이미지분류 앱**: PyTorch(MPS)/fastai 소형 CNN 학습→coremltools 변환(.mlpackage)→Vision/CoreML 앱 탑재(ANE). ②**객체탐지**: OpenCV 데이터준비→YOLO11n/s 파인튜닝(로컬)→CoreML/직접추론. ③**로컬 LLM 파인튜닝**: MLX+mlx-lm으로 양자화 7B LoRA→로컬 추론([ai/models](../models/README.md) 연계). 대형·풀파인튜닝은 전부 클라우드.
- **근거**: 조사팀 검증(2026-07-12).
- **적용**: 프로젝트 시작 시 이 골격에서.

### 학습 경로 (검증된 무료 자원만 — 하이프 배제)
- **정의**: 입문→원리→중급의 A급 무료 커리큘럼.
- **핵심**: **입문** fast.ai *Practical Deep Learning*(course.fast.ai, 무료 30h+, top-down) + scikit-learn 공식 튜토리얼 · **원리** Karpathy *Neural Networks: Zero to Hero*(무료 YouTube, backprop→GPT 코드 구축, 내부이해 최고평) · **중급** HuggingFace LLM Course(무료 12챕터) · **CV** OpenCV 공식 + Ultralytics Docs.
- **근거**: 각 공식 사이트 실존 확인. (Karpathy *LLM101n*/`nanochat`는 개념·repo 실존하나 커리큘럼 완결 `unverified`.)
- **적용**: 대표님 ML 학습 로드맵.

## 기존 aibrain 매핑 (중복 회피)
- **역할 분리**: ollama(설치됨)=로컬 LLM *추론* · MLX/HF=*학습·파인튜닝* · vllm(등록)=CUDA 서빙(M4 불가·클라우드). 층위가 달라 비중복.
- 로컬 LLM 구축·서빙·RAG는 [ai/models](../models/README.md)에서 이어짐(이 문서=학습/CV 스택).
