---
type: board
status: active
updated: 2026-06-27
tags: [aibrain, start-here, navigation, entry-point]
---

# START HERE — aibrain 진입 가이드 (외부 프로젝트용)

> **aibrain = 양방향 공유뇌 + 이식형 자율 키트.** 어느 프로젝트든 여기서 ①지식·자산을 꺼내 쓰고(흡수)
> ②자기가 만든 재사용 자산을 되돌려 놓는다(환류). 이 파일 = "구조가 뭐고 어딜 봐야 하나"의 단일 지도(라우팅 전용, 상세는 링크).

## 0. 처음 오면 이 순서로 (3분)
1. **이 파일** — 전체 지도 + 의도별 진입점(아래).
2. **[library/INDEX.md](library/INDEX.md)** — 살아있는 허브(Obsidian 홈, Dataview). 무엇이 있고 무엇이 최근에 들어왔는지 한눈에.
3. 필요한 의도(§2)로 점프.

## 1. 전체 구조 (폴더 = 무엇 / 언제 읽나)

| 폴더 | 무엇 | 언제 참조 |
|---|---|---|
| **[library/](library/README.md)** | 🧠 지식·자산 아카이브(2축: 도메인×크래프트 + sources·shared) | **자산 꺼내쓰기/환류** — 대부분 여기 |
| ├ [library/INDEX.md](library/INDEX.md) | 살아있는 허브(MOC + Dataview, 양방향) | **항상 먼저** |
| ├ [library/ABSORPTION_LEDGER.md](library/ABSORPTION_LEDGER.md) | 단일 양방향 원장(origin·adopted_by·maturity) | "무슨 자산이 어디서 와서 누가 쓰나" |
| ├ library/domains/&lt;d&gt;/ | **재료**(주제 지식·아이디어): invest{stocks,crypto}·ai{coding,models} | 그 주제 작업 시 |
| ├ library/crafts/&lt;c&gt;/ | **기계**(재사용 실행법): analyze·investigate·write·present + skills 단일 집 | 작업 방식·명령어·팀 |
| ├ library/sources/ | 흡수 대기 원천(twitter·reference) | 읽을거리·미소화 자료 |
| ├ library/shared/ | 도메인 무관 범용(patterns·instructions·skills·mcp·cli) | cross-project 도리·도구 |
| ├ library/shared/instructions/[CATEGORY_STANDARD](library/shared/instructions/CATEGORY_STANDARD.md) | 🆕 새 카테고리 생성 양식(도메인/크래프트/원천 판정) | **새 폴더 만들기 전 필독** |
| ├ library/shared/patterns/ | 범용 도리·방법론(프로젝트 환류 결과, 예: holistic-refactor) | 재사용 패턴 |
| └ library/_registry/ | 기계판독 색인(domains·crafts·taxonomy·skill_routing·installed) | 탐색·자동화 |
| **[engine/](README.md)** | ⚙️ 자율 루프 코어 + 범용 가드(POLICY·APPROVAL·EVOLUTION) — **불변** | 도리/가드 확인, 새 프로젝트 설치 |
| **templates/** | 새 프로젝트 골격(CHARTER·PROFILE·CHECKS·AUTHORITY) | 새 프로젝트 부트스트랩 |
| **tools/** | 검증 스크립트(manifest·validate_state) | 무결성 점검 |
| **메모/** | 설계 노트(예: [[양방향_지식교환_설계]]) | 배경·결정 이력 |

> ⚠️ **탐색 규칙(sprawl 억제):** 자산은 **INDEX + _registry(큐레이트)**로 찾는다 — 폴더를 직접 뒤지지 말 것.
> `library/shared/skills/_vendor/`(통째 clone된 raw 5천여 파일)는 인덱스/그래프 **제외**. "있다 ≠ 보인다."
> 자산은 **maturity A(검증)·B(사용가능)부터** 꺼내 쓴다(C 초안·D 아이디어는 뒤로).

## 2. 의도별 진입점 (use-case → 어디)

| 하려는 것 | 어디부터 |
|---|---|
| 🆕 **새 프로젝트 시작** | `templates/*` 복사·작성 + `engine/` 복사. 설치법 = [README.md](README.md) §설치. |
| 📥 **지식/자산 꺼내쓰기(흡수)** | [library/INDEX.md](library/INDEX.md) → [ABSORPTION_LEDGER](library/ABSORPTION_LEDGER.md) §4 "필요 정보 싹 가져오기" RAG 쿼리 → 해당 domain/shared 자산 복사·참조. |
| 📤 **내가 만든 걸 환류(기여)** | [shared/instructions/CONTRIBUTION_LOOP.md](library/shared/instructions/CONTRIBUTION_LOOP.md) → 일반화 → `shared/patterns/`(범용) 또는 `domains/<d>/` 배치 → LEDGER §1-c 등재(origin=project:X). |
| 🔁 **타프로젝트가 만든 패턴 채택** | [shared/patterns/](library/shared/patterns/) 에서 복사·각색 → LEDGER §1-c 그 행 `adopted_by` 에 내 프로젝트명 추가. |
| 🧭 **도리·가드 확인** | `engine/POLICY.md`(범용 P1~P9) · `engine/APPROVAL.md`(승인 경계) — 프로젝트 코드가드(예: mainnet 차단)는 각 프로젝트 SSOT. |
| 🔍 **무료 도구/스킬/MCP 찾기** | INDEX "A등급 설치·검증" + `_registry/installed.yaml` + 도메인 `skills/ROUTING.md`. |

## 3. 양방향 흐름 (한 그림)
```
   외부(좋아요·repo·논문) ──INGEST──▶ ┌──────────────┐ ──ADOPT──▶ 프로젝트 B
                                       │   library     │
   프로젝트 A ──CONTRIBUTE(환류)─────▶ │  (단일 원장)  │ ◀──CONTRIBUTE── 프로젝트 …
                                       └──────────────┘
   추적 = ABSORPTION_LEDGER (origin: external|project:X · adopted_by: [채택 프로젝트])
```

## 4. 절대 규칙 (요약 — 상세는 engine/)
- **engine/ 는 불변 코어.** 가드 의미 변경(완화)은 증거 + 승인 필요(`engine/EVOLUTION.md`).
- **환류는 일반화 후에만.** 프로젝트 경로·심볼·키 박힌 자산은 등재 금지(타프로젝트서 죽은 자산).
- **새 폴더·새 인덱스 남발 금지.** 탐색은 INDEX + _registry 하나로 수렴(sprawl 억제).
- aibrain 대량 변경 전 백업(현재 git 부재 → tar). 최근 = `~/aibrain_backup_20260627_phaseE.tar.gz`.
