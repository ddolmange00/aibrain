---
type: board
status: active
updated: 2026-07-02
tags: [aibrain, start-here, navigation, entry-point]
---

# START HERE — aibrain 진입 가이드 (외부 프로젝트용)

> **aibrain = 양방향 공유뇌 + 이식형 자율 키트.** 어느 프로젝트든 여기서 ①지식·자산을 꺼내 쓰고(흡수)
> ②자기가 만든 재사용 자산을 되돌려 놓는다(환류). 이 파일 = "구조가 뭐고 어딜 봐야 하나"의 단일 지도(라우팅 전용, 상세는 링크).
> 전역 레이어: `~/.claude/CLAUDE.md`가 `main/instructions/MAIN.md`를 전 프로젝트에 자동 주입(2026-07-02).

## 0. 처음 오면 이 순서로 (3분)
1. **이 파일** — 전체 지도 + 의도별 진입점(아래).
2. **[guide/INDEX.md](guide/INDEX.md)** — 살아있는 허브(Obsidian 홈, Dataview). 무엇이 있고 무엇이 최근에 들어왔는지 한눈에.
3. 필요한 의도(§2)로 점프.

## 1. 전체 구조 (폴더 = 무엇 / 언제 읽나)

| 폴더 | 무엇 | 언제 참조 |
|---|---|---|
| **[guide/](guide/README.md)** | 📖 **[1] aibrain 활용 가이드** — [INDEX](guide/INDEX.md)(허브)·[LEDGER](guide/LEDGER.md)(원장)·[CATEGORY_STANDARD](guide/CATEGORY_STANDARD.md)(카테고리 생성)·CONTRIBUTION_LOOP·templates | **항상 먼저 / 새 카테고리 전 필독** |
| **main/** | 🧰 **[2] 통합 메인 클로드 키트** (전 프로젝트 공용·계속 업그레이드) — instructions·**agents**·skills·plugins·cli | 작업 방식·에이전트·스킬·도구 |
| **domains/** | 🧠 **[3] 카테고리별 지식(재료)** — invest{stocks,crypto}·ai{coding,models}. 각 4칸(material·ideas·projects·README) | 그 주제 작업 시 |
| **sources/** | 📥 흡수 원천 — twitter 좋아요 분류 + reference + taxonomy(분류기) + **archive/**(분류 완료 raw 압축 보관, live엔 요약 카드만 — INTAKE_STANDARD §5) | 1차 자료 수집 |
| **engine/** | ⚙️ 자율 루프 코어·가드(POLICY·APPROVAL·EVOLUTION) — **불변** | 도리/가드 |
| **tools/** · **메모/** | 검증 스크립트 · 설계 노트 | 무결성·배경 |

> ⚠️ **탐색 규칙(sprawl 억제):** 자산은 **guide/INDEX(큐레이트)**로 찾는다 — 폴더를 직접 뒤지지 말 것.
> `main/skills/_vendor/`(통째 clone된 raw 5천여 파일)는 인덱스/그래프 **제외**. "있다 ≠ 보인다."
> 자산은 **maturity A(검증)·B(사용가능)부터** 꺼내 쓴다(C 초안·D 아이디어는 뒤로).

## 2. 의도별 진입점 (use-case → 어디)

| 하려는 것 | 어디부터 |
|---|---|
| 🆕 **새 프로젝트 시작** | `guide/templates/*` 복사·작성 + `engine/` 복사. 설치법 = [README.md](README.md) §설치. |
| 📥 **지식/자산 꺼내쓰기(흡수)** | [guide/INDEX.md](guide/INDEX.md) → [ABSORPTION_LEDGER](guide/LEDGER.md) §4 "필요 정보 싹 가져오기" RAG 쿼리 → 해당 domain/shared 자산 복사·참조. |
| 📤 **내가 만든 걸 환류(기여)** | [guide/CONTRIBUTION_LOOP.md](guide/CONTRIBUTION_LOOP.md) → 일반화 → `main/instructions/`(범용) 또는 `domains/<d>/` 배치 → LEDGER §1-c 등재(origin=project:X). |
| 🔁 **타프로젝트가 만든 패턴 채택** | [main/instructions/](main/instructions/) 에서 복사·각색 → LEDGER §1-c 그 행 `adopted_by` 에 내 프로젝트명 추가. |
| 🧭 **도리·가드 확인** | `engine/POLICY.md`(범용 P0~P10) · `engine/APPROVAL.md`(승인 경계) — 프로젝트 코드가드(예: mainnet 차단)는 각 프로젝트 SSOT. |
| 🔍 **무료 도구/스킬/MCP 찾기** | INDEX "A등급 설치·검증" + `main/installed.yaml` + 도메인 `skills/ROUTING.md`. |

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
- **새 폴더·새 인덱스 남발 금지.** 탐색은 guide/INDEX 하나로 수렴(sprawl 억제).
- aibrain 대량 변경 전 백업 — git 활성(2026-06-27 init, remote 없음) + tar 백업 병행. 최근 tar = `~/aibrain_backup_20260627_phaseE.tar.gz`.
