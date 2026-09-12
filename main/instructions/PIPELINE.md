---
type: instruction
status: active
updated: 2026-09-13
tags: [aibrain, pipeline, workflow, always-on]
---

# 작업 파이프라인 (PIPELINE — 5단계 × 에이전트 × 도구 × 산출물)

> 비자명한 작업의 canonical 흐름. 각 단계가 **설치된 도구를 실제 wield**하고 산출물이 `flow/`로 이어진다.
> 부품: 에이전트=[../agents/AGENTS.md](../agents/AGENTS.md) · 스킬=[../skills/](../skills/README.md) · 도구=[installed.yaml](../installed.yaml)(stage_map) · 소환규칙=[AGENTS.md §3](../agents/AGENTS.md) · flow 규약=[../../guide/GUIDE.md §3](../../guide/GUIDE.md).
> lead(메인 Claude)가 단계 간 통합·최종판단·구현. 사소한 작업은 단계 생략(과설계 회피).

## 5단계
| 단계                   | 에이전트                                                                                                        | 모델 배정 (지휘관/일꾼 2층 — PRINCIPLES §7-0, 비용 우선)                       | 실제 wield 도구·스킬                                                                                                                                  | flow 산출물                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| **1. 자료조사** research | 외부=`investigate`가 범용 조사원을 채널별 구성 · 내부 코드베이스=`researcher`(DISCOVER)                                          | 넓은 외부 조사·코드 지형은 상위 조사 모델, 단순 스캔은 경량 모델 가능                         | [investigate](../skills/investigate/SKILL.md) 스킬 + **agent-reach·exa·wigolo·yt-dlp**(stage_map.research)                         | `flow/<engine>/research.md`      |
| **2. 설계** design     | `brainstorming`(ideator 렌즈) + 내장 Plan                                                                       | 고난도 설계=**lead 직접(지휘관=현재 Fable 5 · PRINCIPLES §7-0 — 서브에이전트 배정 금지)** · 공백기=opus 지휘+§7-0-b 보정 · 서브 설계보조·일반 설계=opus(설계 품질이 하류 전체를 결정 — sonnet 금지)      | [brainstorming](../skills/brainstorming/SKILL.md)·thinking-models·[PRINCIPLES §4](PRINCIPLES.md)                                                | `flow/<engine>/plan.md`          |
| **3. 구현** implement  | `coder`(BUILD) 또는 lead                                                                                      | lead 직접(세션 모델). 기계적 반복 작업만 sonnet 위임            | [PRINCIPLES §3](PRINCIPLES.md)·[root-cause-trace](../skills/root-cause-trace/SKILL.md)·[safe-probe](../skills/safe-probe/SKILL.md) + 프로젝트 테스트도구 | 코드 + flow 진행표기                   |
| **4. 검수** review     | `code-reviewer`·`test-auditor`(전역) + `<domain>-reviewer`/`<domain>-auditor`(프로젝트 — verifier 어휘 폐기 2026-07-11, AGENTS §2) + [deep-review.js](../agents/deep-review.js) | **opus 고정**(sonnet 검수 금지 · deep-review 렌즈도 `SUB_MODEL`=opus). **고위험은 모델 티어를 올리지 않고 독립성을 올린다** — codex·grok 모델독립 REFUTE(§7-0). 서브에이전트 fable 금지, 최종검수 1회만 지휘관(lead) | [AGENTS §4](../agents/AGENTS.md)·deep-review 하니스·**codex·grok**·`<indep-model>`                                                                                | findings                         |
| **5. 보완** refine     | `coder` + root-cause-trace                                                                                  | 세션 모델                                             | 원칙 C/I·root-cause-trace                                                                                                                     | `flow/<engine>/impl-complete.md` |

## 흐름 규칙
- **단계 간 산출물이 다음 단계 입력** — research.md → plan.md → 구현 → 검수 findings → impl-complete.md. 각 단계는 이전 산출을 읽고 시작(원칙 A: 실물 근거).
- **설계 산출에 코드 지도 1장(2026-09-13, X likes §A3)** — 비자명 코드 변경의 `plan.md`는 "어디를 건드리면 무엇이 깨지나"를 먼저 보이는 지도로 연다: **주역 부품 ≤20 · 추적 흐름 3~5본 · 경계와 주 흐름은 첫 화면 · 변경 후 바뀐 부품은 stale 표시**. 산출은 전역 `artifact-diagramming`(외부 도구 미설치). 근거·출처 = [domains/ai/coding 코드 그래프 항목](../../domains/ai/coding/README.md).
- **도구를 진짜 쓴다** — 외부 research는 investigate가 agent-reach/exa/wigolo를 실제 호출하고, 코드베이스 researcher는 로컬 검색·read-only probe만 실행한다. 둘을 같은 역할로 섞지 않는다.
- **검수→보완 루프** — 검수 findings(CRITICAL/MAJOR)가 있으면 보완 후 재검수. CRITICAL 0 + impl-complete 기록으로 종료(AGENTS §1 심각도 게이트).
- **소환·병렬** = AGENTS §3(기본 solo·4경우만·3~5제한·중복금지·동일파일 동시수정금지). **구현은 lead/coder만**.
- **결과는 후보** — 서브 산출은 lead가 실코드 대조 후 채택(맹신 금지).

## 계획파일 남발 방지
스펙·조사·완료 기록은 **`flow/<engine>/` 트리에 수렴**(research.md·plan.md·impl-complete.md). 흩어진 계획파일 생성 금지 — 규약 = [guide/GUIDE.md §3](../../guide/GUIDE.md).
