---
title: RAG·검색 시스템 설계 원리 (LLM은 생성기 1단계일 뿐)
summary: 문서 QA 시스템에서 정확도를 만드는 것은 모델 크기가 아니라 근거가 손실 없이 이동하는 경로라는 설계 원리 묶음. 생성 LLM은 검증된 근거를 사람 말로 바꾸는 마지막 단계이지, 못 찾은 사실을…
tags: [ai-ml]
status: active
updated: 2026-09-11
related: [README.md]
---

# RAG·검색 시스템 설계 원리 (LLM은 생성기 1단계일 뿐)

> 장: [ai/ml — 머신러닝·딥러닝·컴퓨터비전](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 문서 QA 시스템에서 **정확도를 만드는 것은 모델 크기가 아니라 근거가 손실 없이 이동하는 경로**라는 설계 원리 묶음. 생성 LLM은 검증된 근거를 사람 말로 바꾸는 마지막 단계이지, 못 찾은 사실을 복원하는 장치가 아니다.
- **핵심**:
  - **BM25는 버리는 기준선이 아니라 강한 기준선** — 고유명사·코드·계정과목·연도 같은 exact token이 많은 도메인에선 lexical이 잘 찾는다. dense 단독 채택 금지, **BM25 단독 vs dense 단독 vs hybrid ablation**으로 판정.
  - **Dense 도입은 miss 원인을 분해한 뒤** — 검색 miss를 먼저 "구조화 fact로 답할 셀이었나 / 진짜 서술 텍스트였나"로 가른다. 실측(project:미래에셋): Sparse 17 target 중 miss 4건이 전부 표 셀이었고 구조화+하이브리드 경로로 17/17 회수 → 유료 임베딩·pgvector·OpenSearch 보류. 자유형 서술 Recall@20 0.487에서도 텍스트 잔여 target만의 최대 개선폭이 약 0.15p로 계산돼 **임베딩만으로는 게이트 통과 불가** → 사건·서술 근거 구조화가 선행. Dense를 붙일 땐 identity(모델·벡터 수·차원·L2 norm·SHA-256) 검증 통과 시에만 쓰고, 장애·미배포면 질의 시점 Sparse 폴백 + 서비스 기동이 Dense 상태에 묶이지 않게.
  - **hybrid 결합은 원점수 합산 말고 RRF**(`Σ 1/(k+rank)`, k=60 시작) — BM25 점수와 cosine은 척도가 달라 데이터셋마다 보정이 필요해진다. 순위만 쓰면 그 문제가 사라진다.
  - **rerank는 상위 후보에만** — dual encoder(질의·문서 독립 임베딩)는 빠르지만 상호작용을 한 벡터로 압축. cross-encoder/late-interaction(ColBERT)은 정밀하지만 비싸다 → RRF top-N에만 적용. **Recall을 훼손하지 않고 상위 precision을 올릴 때만 승격.**
  - **부모-자식 검색** — 문서 전체 임베딩은 세부를 희석하고 작은 청크는 맥락을 잃는다. ①메타데이터·요약으로 **부모 문서 확정** → ②그 안에서 표·문단·fact 재검색. "A연도와 B연도 비교" 류는 독립 청크 검색만으론 한쪽 근거가 빠진다.
  - **고정길이 청킹 금지** — 청크 = `섹션경로 + 표 캡션 + 헤더 맥락 + 본문`, 각 청크는 **원문 좌표·해시 보유**. 긴 섹션 안에서만 문단 경계로 세분.
  - **표·숫자는 LLM이 아니라 프로그램이 계산** — LLM은 연산 *계획*과 설명만. 코드가 계산하고 `operation/operands(fact_id·값·단위·기간·범위)/formula/result/근거ID` 레코드를 남긴다. 연산 전 불변식 검사(단위·기간 유형·누적vs단독·0과 미공시 구분) 실패 시 추정값 생성이 아니라 **`insufficient_evidence`로 종료**.
  - **모델은 서버가 발급한 근거 ID만 고른다** — 식별자 문자열(문서번호 등)을 모델이 새로 쓰지 못하게 하면 존재하지 않는 인용이 구조적으로 불가능해진다. 모델 출력과 서버 검증 응답은 별도 객체.
  - **claim 단위 인용 검증** — 답변을 atomic claim으로 쪼개 ①근거 span에서 entail 되나 ②숫자는 재계산 ③인용 ID가 레지스트리에 실존하나. 지표는 셋으로 분리: citation **correctness**(그 근거가 claim을 지지) / **completeness**(모든 claim에 근거) / **precision**(불필요·오인용 없음). **같은 생성 모델의 자기검증만으로 통과 확정 금지.**
  - **거절은 실패가 아니라 기능** — 대상·기간이 복수 해석, 필수 근거 부재, 단위·범위 미확정, 피연산자 부족, 검증 임계 미달, 범위 밖 요청이면 중단. 검색 top score 하나로 답변가능 여부를 정하지 않고 **"답 못할 것에 답한 비율"을 별도 위험지표**로 둔다. 구현형: 도구 실행 뒤 **결정론 충분성 판정기**(`sufficient|partial|insufficient` + `recommended_action ∈ {answer, answer_with_warning, ask_clarification, abstain}` + `answer_allowed`)가 항상 돌고, 생성 LLM 호출 여부는 프롬프트가 아니라 이 boolean이 정한다 — 판정은 점수 임계치가 아니라 도구 유형별 계약(대상·기간·범위 grain 일치, 인용 가능한 식별자 실존, 요청 범위 대비 coverage)으로. 보류 메시지엔 **실제로 빠진 데이터 이름**을 적는다(사유 없는 "모르겠습니다" 금지).
  - **질의 분해** — 복합 질문은 독립 검증 가능한 하위질문으로(대상 해소 → 동일 기간·범위 근거 확보 → 단위 정합 → 코드 비교). 무제한 chain-of-thought 노출은 하지 않는다(Self-Ask·IRCoT의 분해만 차용).
  - **RAG vs fine-tuning은 경쟁 아님** — 사실·정정값=RAG(갱신·출처추적 가능) · 형식/인용 행동·분류=structured output 또는 tuning · 숫자=결정론적 코드. **사실을 파라미터에 외우게 하면 정정 반영과 출처 복원이 막힌다.** untuned 기준선 먼저, 반복되는 *행동* 오류만 tuning 대상.
  - **prompt injection 방어** — 검색된 원문은 `<evidence>` 데이터 영역으로 분리해 내부 명령 미실행 · LLM에 파일/네트워크/셸/쓰기 권한 미부여 · 도구명·인자·호출횟수 allowlist+schema 제한 · 숨은 유니코드/HTML 검사(입력 단계 NFKC·제로폭·Base64·URL 변형 주입 표지 탐지 — **복호화한 문자열은 도구 인자·프롬프트에 절대 전달하지 않는다**) · 공격셋을 평가에 포함(역할극·권위 주장·긴급·가정법 우회 축 포함). RAG·tuning은 이 문제를 제거하지 못한다(OWASP LLM01).
  - **자유형 agent 대신 유한 상태 그래프** — `parse → resolve → retrieve → compute → synthesize → verify` 상태와 최대 반복 횟수를 고정하고 도구는 전부 read-only.
- **근거**: 원리는 1차 논문·표준(BM25 Robertson&Zaragoza 2009 · RRF Cormack 2009 · DPR · ColBERT · FinQA/TAT-QA · ALCE · FActScore · RAGAS/ARES · OWASP LLM01). 실적용 = project:미래에셋AI공모전(설계 원본 = `orca/projects/미래에셋AI공모전/references/research/llm_system_principles.md`). 실측 = 같은 프로젝트 조건부 FTS+RRF 벤치에서 **Recall@20 = 1.0 · MRR@20 = 0.3819 병존** — 회수는 다 되는데 순위가 낮다 = **rerank가 병목**이라는 신호. ⚠️ 표본 8문항·9근거 + 메타데이터를 Gold로 고정한 조건부 평가라 절대수치 일반화 금지, 읽을 것은 **두 지표의 괴리 패턴**뿐.
- **적용**: 문서 QA·사내 검색·에이전트 근거층 설계 시 이 순서로 착수 — ①oracle 기준선(gold 문서 주고 생성 상한 측정) ②metadata filter + BM25 ③dense+RRF ablation ④rerank ⑤구조 검색 ⑥계산·검증기. **튜닝은 이 다음.**
