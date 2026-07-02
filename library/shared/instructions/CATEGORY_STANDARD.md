---
type: instruction
status: active
updated: 2026-07-02
tags: [aibrain, taxonomy, category, standard, governance]
---

# 카테고리 생성 표준 (새 폴더 만들 때 반드시 이 양식)

> 트리거: 대표님 2026-07-02 — "새 카테고리 신설할 때 정해진 양식으로 폴더 생성하도록 지침에 추가."
> 설계 = [[도메인_크래프트_2축_설계]]. sprawl 억제 원칙(`START_HERE.md` §4)과 함께 읽는다.

## 0. 먼저: 이게 어느 축인가 (3지선다 — 새 폴더 만들기 전 반드시 판정)

| 성격 | 축 | 위치 | 이름 규칙 | 예 |
|---|---|---|---|---|
| **주제 지식·아이디어**(무엇에 대해 아나) | 도메인=재료 | `domains/` | **명사** | invest, ai, stocks |
| **재사용 실행법**(어떻게 만드나 — 명령어·프롬프트·서브에이전트) | 크래프트=기계 | `crafts/` | **동사** | analyze, write, investigate |
| **읽을거리·흡수 대기**(아직 소화 안 된 원천) | 원천 | `sources/` | 명사 | reference, twitter |

> 헷갈리면: "이걸로 *산출물을 만드나*(craft)? 아니면 *산출물의 대상 지식*인가(domain)? 아니면 그냥 *읽을 것*인가(source)?"
> 도구(CLI·MCP)는 카테고리가 아니라 `_registry/installed.yaml` 장비.

## 1. 부모로 묶는 기준
같은 상위주제를 공유하는 잎이 **2개 이상**이면 부모 폴더로 묶는다(백과사전형 확장).
- 예: stocks+crypto → `invest/`, coding+models → `ai/`. 미래 옵션·폴리마켓 = invest 밑 잎 추가.
- 공통 지식은 부모 `instructions/COMMON.md`, 고유 지식은 잎.

## 2. 표준 슬롯 (양식 = `domains/_TEMPLATE/`)
`README.md`(필수) + 아래를 **내용이 생길 때만** 생성(빈 폴더·빈 .gitkeep 스캐폴딩 금지):
- `instructions/` 지침 · `skills/ROUTING.md` 스킬 라우팅 · `resources/` 자료 · `playbooks/` 레시피 · `ideas/` 적용 아이디어(도메인) · `PIPELINE.md` 고유 흐름(있으면 SSOT)

> **빈 폴더 금지:** 슬롯은 채울 때 만든다. 양식은 `_TEMPLATE`가 보관. (2026-07-02 정리에서 빈 .gitkeep 51개 제거.)

## 3. 스킬 단일 집
작업형 스킬은 `crafts/<c>/skills/ROUTING.md`로 수렴. 도메인 `skills/`는 **주제 고유 앱**만(예: invest/stocks의 UZI-Skill).

## 4. 등록 (기계판독 색인 — 폴더만 만들고 끝내지 말 것)
1. `_registry/domains.yaml` 또는 `crafts.yaml`에 항목 추가(부모/자식·classifier_key·path).
2. 분류기 키(`taxonomy.json`)는 **불변** — 새 주제면 여기 키 추가는 별도 판단(classify.py 영향 검토 후).
3. `INDEX.md` 표에 한 줄. (페이지는 계속 1개 — 새 인덱스 만들지 말 것.)
4. 외부/프로젝트 자산 승격 시 `ABSORPTION_LEDGER.md` 등재.

## 5. 구조 변경은 전 카테고리 일괄 (반쪽짜리 금지)
분류·계층을 바꾸면 **모든 카테고리에 동시 적용**하고 참조를 전수 갱신한다. 한 개만 바꾸고 멈추면 축이 어긋난다.
→ 상세 = [shared/patterns/holistic-refactor.md](../patterns/holistic-refactor.md).
