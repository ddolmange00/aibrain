---
type: board
status: active
updated: 2026-07-02
tags: [aibrain, guide, usage]
---

# guide — aibrain 활용 가이드 (aibrain 안에서 어떻게 작업하나)

> aibrain를 **쓰고·관리하는 방법**. (전 프로젝트 공용 지침·스킬은 `../main/`, 카테고리 지식은 `../domains/`.)
> 3버킷 구조: **guide(활용)** · **main(통합 메인 키트)** · **domains(카테고리 지식)** + sources(원천)·engine(불변 커널).

## 이 폴더
| 파일 | 무엇 |
|---|---|
| [INDEX.md](INDEX.md) | 살아있는 허브(Dataview) — **항상 먼저** |
| [LEDGER.md](LEDGER.md) | 자산 원장(origin·adopted_by·maturity) |
| [CATEGORY_STANDARD.md](CATEGORY_STANDARD.md) | **새 카테고리 만들기 전 필독** — 도메인/크래프트/원천 판정 + 양식 |
| [CONTRIBUTION_LOOP.md](CONTRIBUTION_LOOP.md) | 환류 도리(프로젝트 → aibrain → 타프로젝트) |
| templates/ | 새 프로젝트 골격(CHARTER·PROFILE·CHECKS·AUTHORITY) |

## 자주 하는 일
- **지식 꺼내쓰기** → [INDEX](INDEX.md) → [LEDGER](LEDGER.md) → 해당 `../domains/` 또는 `../main/` 복사·참조.
- **새 카테고리 추가** → [CATEGORY_STANDARD](CATEGORY_STANDARD.md) 양식대로.
- **내가 만든 것 환류** → [CONTRIBUTION_LOOP](CONTRIBUTION_LOOP.md) → 일반화 → `../main/instructions`(방법론)·`../domains/`(주제) 배치 → LEDGER 등재.

## 원칙
- 빈 폴더·중복 카탈로그 금지. 탐색은 이 INDEX로 수렴(sprawl 억제).
- 구조 변경은 전 카테고리 일괄(반쪽짜리 금지 = `../main/instructions/holistic-refactor.md`).
