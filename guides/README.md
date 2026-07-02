---
type: board
status: active
updated: 2026-07-02
tags: [aibrain, guides, governance, operating, patterns]
---

# guides — 운영 지침 & 공유 패턴 (library 밖, 운영 키트 층)

> **지침은 지식 자산이 아니라 "시스템을 굴리는 규칙"** → `library/`(꺼내쓰는 창고) 밖, `engine`·`templates`와 나란히.
> 성격이 다르면 한 폴더에 섞지 않는다 — **안(aibrain 운영)과 밖(프로젝트 간 공유)을 분리.** (2026-07-02 개편, [[도메인_크래프트_2축_설계]])

## 구성 (성격별 분리)
| 폴더 | 성격 | 무엇 | 예 |
|---|---|---|---|
| **[operating/](operating/)** | 🏠 **안** — aibrain **자체** 운영 규칙 | 이 시스템을 어떻게 관리·기여하나 | [CATEGORY_STANDARD](operating/CATEGORY_STANDARD.md)(카테고리 생성 양식) · [CONTRIBUTION_LOOP](operating/CONTRIBUTION_LOOP.md)(환류 도리) |
| **[patterns/](patterns/)** | 🌐 **밖** — 프로젝트 간 **공유·누적** 방법론·도리 | 어느 프로젝트나 채택하는 재사용 지식 | holistic-refactor · repo-file-organization |

## 안/밖 판정 규칙 (새 지침 추가 시)
- **aibrain 자체를 운영/관리하는 규칙인가?** → `operating/` (안)
- **다른 프로젝트가 서로 공유하며 누적하는 방법론·도리인가?** → `patterns/` (밖). 원장 = `library/ABSORPTION_LEDGER.md`(origin·adopted_by 추적).
- **둘 다 필요하면** 각각 만든다(한 파일에 두 성격 섞지 말 것).

## 관계
- `engine/` = 불변 커널(자율루프·가드). guides = 그 위 **가변 운영 도리**(변경은 근거+기록).
- `library/` = 지식 자산. patterns의 채택(adopt)·환류(contribute) 추적은 `library/INDEX.md` + `ABSORPTION_LEDGER.md`.
