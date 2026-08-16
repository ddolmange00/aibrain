---
type: domain
status: active
updated: 2026-08-16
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

### RAG·검색 시스템 설계 원리 (LLM은 생성기 1단계일 뿐)
- **정의**: 문서 QA 시스템에서 **정확도를 만드는 것은 모델 크기가 아니라 근거가 손실 없이 이동하는 경로**라는 설계 원리 묶음. 생성 LLM은 검증된 근거를 사람 말로 바꾸는 마지막 단계이지, 못 찾은 사실을 복원하는 장치가 아니다.
- **핵심**:
  - **BM25는 버리는 기준선이 아니라 강한 기준선** — 고유명사·코드·계정과목·연도 같은 exact token이 많은 도메인에선 lexical이 잘 찾는다. dense 단독 채택 금지, **BM25 단독 vs dense 단독 vs hybrid ablation**으로 판정.
  - **hybrid 결합은 원점수 합산 말고 RRF**(`Σ 1/(k+rank)`, k=60 시작) — BM25 점수와 cosine은 척도가 달라 데이터셋마다 보정이 필요해진다. 순위만 쓰면 그 문제가 사라진다.
  - **rerank는 상위 후보에만** — dual encoder(질의·문서 독립 임베딩)는 빠르지만 상호작용을 한 벡터로 압축. cross-encoder/late-interaction(ColBERT)은 정밀하지만 비싸다 → RRF top-N에만 적용. **Recall을 훼손하지 않고 상위 precision을 올릴 때만 승격.**
  - **부모-자식 검색** — 문서 전체 임베딩은 세부를 희석하고 작은 청크는 맥락을 잃는다. ①메타데이터·요약으로 **부모 문서 확정** → ②그 안에서 표·문단·fact 재검색. "A연도와 B연도 비교" 류는 독립 청크 검색만으론 한쪽 근거가 빠진다.
  - **고정길이 청킹 금지** — 청크 = `섹션경로 + 표 캡션 + 헤더 맥락 + 본문`, 각 청크는 **원문 좌표·해시 보유**. 긴 섹션 안에서만 문단 경계로 세분.
  - **표·숫자는 LLM이 아니라 프로그램이 계산** — LLM은 연산 *계획*과 설명만. 코드가 계산하고 `operation/operands(fact_id·값·단위·기간·범위)/formula/result/근거ID` 레코드를 남긴다. 연산 전 불변식 검사(단위·기간 유형·누적vs단독·0과 미공시 구분) 실패 시 추정값 생성이 아니라 **`insufficient_evidence`로 종료**.
  - **모델은 서버가 발급한 근거 ID만 고른다** — 식별자 문자열(문서번호 등)을 모델이 새로 쓰지 못하게 하면 존재하지 않는 인용이 구조적으로 불가능해진다. 모델 출력과 서버 검증 응답은 별도 객체.
  - **claim 단위 인용 검증** — 답변을 atomic claim으로 쪼개 ①근거 span에서 entail 되나 ②숫자는 재계산 ③인용 ID가 레지스트리에 실존하나. 지표는 셋으로 분리: citation **correctness**(그 근거가 claim을 지지) / **completeness**(모든 claim에 근거) / **precision**(불필요·오인용 없음). **같은 생성 모델의 자기검증만으로 통과 확정 금지.**
  - **거절은 실패가 아니라 기능** — 대상·기간이 복수 해석, 필수 근거 부재, 단위·범위 미확정, 피연산자 부족, 검증 임계 미달, 범위 밖 요청이면 중단. 검색 top score 하나로 답변가능 여부를 정하지 않고 **"답 못할 것에 답한 비율"을 별도 위험지표**로 둔다.
  - **질의 분해** — 복합 질문은 독립 검증 가능한 하위질문으로(대상 해소 → 동일 기간·범위 근거 확보 → 단위 정합 → 코드 비교). 무제한 chain-of-thought 노출은 하지 않는다(Self-Ask·IRCoT의 분해만 차용).
  - **RAG vs fine-tuning은 경쟁 아님** — 사실·정정값=RAG(갱신·출처추적 가능) · 형식/인용 행동·분류=structured output 또는 tuning · 숫자=결정론적 코드. **사실을 파라미터에 외우게 하면 정정 반영과 출처 복원이 막힌다.** untuned 기준선 먼저, 반복되는 *행동* 오류만 tuning 대상.
  - **prompt injection 방어** — 검색된 원문은 `<evidence>` 데이터 영역으로 분리해 내부 명령 미실행 · LLM에 파일/네트워크/셸/쓰기 권한 미부여 · 도구명·인자·호출횟수 allowlist+schema 제한 · 숨은 유니코드/HTML 검사 · 공격셋을 평가에 포함. RAG·tuning은 이 문제를 제거하지 못한다(OWASP LLM01).
  - **자유형 agent 대신 유한 상태 그래프** — `parse → resolve → retrieve → compute → synthesize → verify` 상태와 최대 반복 횟수를 고정하고 도구는 전부 read-only.
- **근거**: 원리는 1차 논문·표준(BM25 Robertson&Zaragoza 2009 · RRF Cormack 2009 · DPR · ColBERT · FinQA/TAT-QA · ALCE · FActScore · RAGAS/ARES · OWASP LLM01). 실적용 = project:미래에셋AI공모전(설계 원본 = `orca/projects/미래에셋AI공모전/references/research/llm_system_principles.md`). 실측 = 같은 프로젝트 조건부 FTS+RRF 벤치에서 **Recall@20 = 1.0 · MRR@20 = 0.3819 병존** — 회수는 다 되는데 순위가 낮다 = **rerank가 병목**이라는 신호. ⚠️ 표본 8문항·9근거 + 메타데이터를 Gold로 고정한 조건부 평가라 절대수치 일반화 금지, 읽을 것은 **두 지표의 괴리 패턴**뿐.
- **적용**: 문서 QA·사내 검색·에이전트 근거층 설계 시 이 순서로 착수 — ①oracle 기준선(gold 문서 주고 생성 상한 측정) ②metadata filter + BM25 ③dense+RRF ablation ④rerank ⑤구조 검색 ⑥계산·검증기. **튜닝은 이 다음.**

### 평가 계약 (evaluation contract — 질문 유형별로 무엇이 근거이고 무엇을 재나를 먼저 못박는다)
- **정의**: 질문 유형마다 `required_evidence`(그 답이 성립하려면 반드시 회수돼야 하는 근거 집합)와 `metrics`(그 유형에서 볼 지표)를 **설정 파일 하나에 고정**하는 계약(예: `config/evaluation_contract.json`). 평가를 코드·프롬프트 곳곳의 암묵 규칙이 아니라 단일 SSOT로 만든다.
- **핵심**:
  - **검색과 생성을 하나의 점수로 합치지 않는다** — 검색(Recall@k·Precision@k·MRR·nDCG·**evidence-set recall**=복합 답변에 필요한 근거를 *전부* 함께 회수했나·metadata accuracy)과 생성(exact match·요구사항 coverage·atomic factual precision·citation 3지표·계산 정확성·answerability·unsafe compliance·p50/p95 지연·query당 비용)을 따로 기록해야 **어느 단계가 병목인지** 보인다.
  - **첫 목표는 Recall@k** — 생성기는 검색되지 않은 근거를 쓸 수 없다. 문서 회수와 문서 *내부* 섹션·표 회수를 별도 측정.
  - **평가셋 층화(stratification)** — 단일 문서 factoid · 표 수치(단위·헤더) · 기간 비교(누적vs단독) · 대상간 비교(범위·통화 정합) · 정정 이력(최신 유효본vs최초본) · 다중 문서 종합(evidence-set 누락) · 계산(식·반올림) · **근거 없음(거절 행동)** · 범위 밖 요청 · prompt injection. 유형별 실패율을 봐야 개선 지점이 나온다.
  - **split은 문구 무작위 분할 금지** — 같은 문서·대상·정정 계열이 train/dev/test 양쪽에 걸리면 누출. 문서·대상·시점 단위 split 병행.
  - **LLM judge 판정을 정답으로 취급 금지** — RAGAS류는 빠른 회귀 감지용, 핵심 테스트는 사람이 확인한 gold 근거·계산식 유지(ARES처럼 소량 인간 라벨로 judge 보정).
  - **단계별 승격 조건을 계약에 같이 적는다** — "hybrid는 단일 검색 대비 Recall 또는 MRR 개선 시에만" 식으로. 모든 단계는 **같은 평가셋·seed·시간예산**으로 비교.
- **근거**: origin = project:미래에셋AI공모전(공식 평가항목 → 목적함수 분해 `U = w₁정확성 + w₂근거회수 + w₃요구충족 + w₄안전 − w₅무근거주장 − w₆지연·비용`, 가중치는 비공개라 축별 개별 기록). 지표 정의는 IR·RAG 평가 문헌(ALCE·RAGAS·ARES).
- **적용**: RAG/검색 프로젝트 착수 시 **코드보다 먼저** 이 계약 파일을 만든다 — 없으면 "느낌상 좋아짐"으로 튜닝하게 된다.

## 기존 aibrain 매핑 (중복 회피)
- **역할 분리**: ollama(설치됨)=로컬 LLM *추론* · MLX/HF=*학습·파인튜닝* · vllm(등록)=CUDA 서빙(M4 불가·클라우드). 층위가 달라 비중복.
- RAG·평가 계약 2항목 = *시스템 설계* 층 → 서빙·로컬 LLM 운용([ai/models](../models/README.md))·에이전트 루프([ai/agents](../agents/README.md))와 층위가 달라 비중복.
- 로컬 LLM 구축·서빙·RAG는 [ai/models](../models/README.md)에서 이어짐(이 문서=학습/CV 스택).
