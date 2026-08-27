# UX 방법론·프로세스 사전

방법론은 의식을 치르는 체크리스트가 아니라 **현재 가장 위험한 가정을 가장 싸게 검증하는
도구**입니다. 산출물 개수가 아니라 의사결정이 바뀌었는지로 종료합니다.

## 질문에 맞는 방법

| 알고 싶은 것 | 먼저 쓸 방법 | 산출물 | 함정 |
| --- | --- | --- | --- |
| 누구의 어떤 문제가 큰가 | contextual interview, observation | problem evidence, current workaround | 선호 질문만 하고 실제 행동을 안 봄 |
| 어떤 일을 해결하려는가 | JTBD interview, task analysis | job, trigger, desired outcome, constraints | persona를 인구통계 포스터로 만듦 |
| 정보 구조를 어떻게 묶나 | content inventory, card sorting, tree testing | taxonomy, label, findability result | 내부 조직도를 navigation으로 복제 |
| flow가 이해되는가 | user flow, wireflow, cognitive walkthrough | decision points, recovery paths | happy path만 그림 |
| 화면이 쓸 만한가 | moderated usability test | task success, errors, quotes, severity | “어때요?”라고 의견만 물음 |
| 여러 시안 중 방향 | concept test, preference with rationale | comprehension and tradeoff | 예쁜 것을 투표로 결정 |
| 현행 문제를 빨리 찾나 | heuristic review + accessibility audit | evidence-ranked findings | taste를 heuristic처럼 포장 |
| 출시 후 효과가 있나 | funnel/cohort + experiment | behavior change, guardrails | 클릭률 하나만 최적화 |
| 복합 서비스 경계 | service blueprint, journey map | frontstage/backstage, failure handoff | 실제 운영자·정책을 빼고 화면만 봄 |
| AI 기능 신뢰 | capability/error probe, human-AI eval | calibrated trust, correction success | demo의 성공 사례만 보여 줌 |

## 최소 설계 루프

### 1. Frame

- 사용자, 상황, 현재 대안, 성공 결과, 위험을 한 문단으로 씁니다.
- business goal과 user outcome을 분리합니다.
- known/assumption/unknown을 표시하고 가장 위험한 unknown 하나를 고릅니다.

### 2. Model

- 주요 객체와 관계를 content model로 정의합니다.
- 사용자의 실제 용어를 navigation·label에 씁니다.
- 주 과업을 trigger→action→feedback→recovery로 나눕니다.
- 권한·오프라인·중복·취소·재시작 경로를 함께 그립니다.

### 3. Select patterns

[patterns.md](patterns.md)에서 이름을 고르고 각 패턴의 `사용할 때/피할 때`를 대조합니다.
두 후보가 남으면 구현 비용보다 사용자 오류·복귀·접근성 비용을 먼저 비교합니다.

### 4. Prototype

- 이해 검증: content와 흐름이 있는 low-fi.
- interaction 검증: focus·keyboard·responsive가 있는 coded prototype.
- visual 검증: 실제 token·content·이미지로 high-fi.

정적 한 장으로 drag, loading, error recovery, responsive를 검증했다고 말하지 않습니다.

### 5. Evaluate

대표 사용자에게 “이 화면을 평가해 주세요” 대신 실제 과업을 줍니다. 진행자는 힌트를
주지 않고 관찰하며, 성공/부분성공/실패, 시간, 오류, 회복, 확신을 기록합니다.

### 6. Refine and ship

근본 원인별로 finding을 합치고 높은 위험부터 수정합니다. 같은 시나리오를 재시험한 뒤
analytics와 support signal을 연결합니다.

## 주요 산출물의 정의

| 명칭 | 정의 | 최소 포함 |
| --- | --- | --- |
| Persona | 반복되는 행동·목표·제약을 대표하는 연구 기반 모델 | evidence, behavior, context; 가상 biography 금지 |
| JTBD | 특정 상황에서 이루려는 진전 | when, motivation, outcome, current workaround |
| Journey Map | 시간에 따른 사용자 행동·접점·감정·문제 | stage, task, evidence, owner, opportunity |
| Service Blueprint | 사용자 접점 뒤의 사람·프로세스·시스템 | frontstage, backstage, support, failure handoff |
| Information Architecture | content/object를 찾고 이해하는 구조 | taxonomy, labels, hierarchy, cross-links |
| User Flow | 목표 달성을 위한 화면·결정·상태 경로 | entry, decision, success, cancel, error, resume |
| Wireframe | 구조·위계·내용을 검증하는 저충실도 화면 | real labels/data shape, annotations |
| Prototype | 특정 가정을 검증할 상호작용 모형 | scenario, fidelity boundary, test question |
| Design System | 재사용 가능한 결정과 구현 계약 | tokens, components, patterns, governance |
| Usability Test | 대표 사용자가 과업을 수행하는 관찰 연구 | tasks, participants, measures, findings, clips/notes |
| Heuristic Evaluation | 원칙에 비추어 전문가가 찾는 빠른 검토 | scope, evidence, severity, limitation |

## Usability test 설계

- 한 번의 formative round는 대표 segment별 5명 전후로 큰 패턴을 찾는 데 유용하지만,
  고정된 마법 숫자는 아닙니다. 위험·다양성·발견 곡선에 따라 늘립니다.
- task는 UI 용어를 답으로 주지 않습니다. “필터 버튼을 누르세요” 대신 “지난달 실패한
  주문만 찾아보세요”라고 씁니다.
- 성공 기준을 사전 정의합니다: 완료, critical error 0, 힌트 수, 시간 범위.
- severity는 빈도만이 아니라 task block, 데이터 손실, 회복 가능성, 영향 범위를 봅니다.

## 정량 지표

| 층 | 예시 | 해석 |
| --- | --- | --- |
| outcome | activation, retained task completion, resolved case | 제품 가치에 가까움 |
| behavior | task success, time, error, undo, search reformulation | UX 변화의 직접 신호 |
| perception | confidence, ease, trust calibration, SUS/UMUX-Lite | 행동과 함께 봄 |
| guardrail | accessibility failure, support contact, cancellation, regret | 전환 최적화의 부작용 방지 |

click-through 하나가 좋아져도 취소·오류·후회가 늘면 개선이 아닙니다. A/B test 사례는
동일한 traffic source, audience, pricing, product maturity를 보장하지 않으므로 그대로
복제하지 않고 가설 후보로만 사용합니다.

## 복합 application

숙련 사용자의 비선형 작업에서는 단순화가 기능 삭제를 뜻하지 않습니다.

- learning by doing과 live preview를 제공합니다.
- 더 빠른 방법을 문맥 안에서 알려 줍니다.
- rigid wizard 대신 skip/back/branch를 허용합니다.
- note, history, saved view로 working memory를 외부화합니다.
- export/deep link로 다른 tool과의 전환을 지원합니다.
- progressive disclosure로 clutter를 줄이되 capability는 보존합니다.
- primary/secondary 정보 사이 이동을 빠르게 하고 중요한 변화를 salient하게 만듭니다.

## Human-AI UX

AI 기능은 처음·사용 중·틀렸을 때·시간이 지난 뒤를 따로 설계합니다.

- 처음: 할 수 있는 것과 잘 못하는 정도, 예시 input, data boundary.
- 사용 중: input과 output을 함께 보여 주고 source·status·latency를 노출.
- 틀렸을 때: edit, retry, compare, undo, version history, human escalation.
- 시간이 지난 뒤: granular feedback와 global control을 구분하고 memory/personalization을
  보고·수정·삭제할 수 있게 함.
- 고위험 적용: save/share/execute 직전 review friction과 책임 주체를 명확히 함.

## 결정 기록

중요 UI 결정은 아래 6줄이면 충분합니다.

```md
Decision: pagination을 사용한다.
Context: 사용자가 결과를 비교하고 다시 같은 위치로 돌아온다.
Alternatives: infinite scroll, load more.
Evidence: task observation 6/8명이 이전 결과로 반복 복귀.
Tradeoff: page 전환 비용이 생기지만 위치·URL·접근성을 얻는다.
Verify: 복귀 성공률, 결과 탐색 시간, keyboard sequence.
```

이 기록이 있으면 AI가 다음 세션에서 유행이나 개인 취향으로 결정을 뒤집지 않습니다.
