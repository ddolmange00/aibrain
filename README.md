# aibrain — 이식 가능한 지식·작업방식 창고 (단일 진입 지도)

> **aibrain = 양방향 공유뇌.** 어느 프로젝트든 여기서 지식·작업방식을 꺼내 쓰고(흡수), 자기가 만든 재사용 자산을 되돌려 놓는다(환류). 마스터 위치 = `~/aibrain/`(SSOT, 유일한 원본).
> 전역 레이어: `~/.claude/CLAUDE.md`가 [main/instructions/PRINCIPLES.md](main/instructions/PRINCIPLES.md)를 전 프로젝트에 자동 주입.
> 이 파일 하나가 구조·사용법 전부다 — 여기서 시작한다.
>
> ⚠️ **2026-07-03 정리:** 자율 루프 코어(`engine/`)·흡수 원천 파이프(`sources/`)·검증 스크립트(`tools/`)는 불필요 판단으로 제거됨. 현재 aibrain = **지식·작업방식 창고(3버킷)**. 필요할 때 깨끗이 재구축한다.

## 1. 전체 구조 (핵심 3버킷)

| 폴더                           | 무엇                                                                                                                                                                                                                                     | 언제 참조               |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| **[guide/](guide/GUIDE.md)** | 📖 aibrain 활용 가이드 — [GUIDE.md](guide/GUIDE.md)(운영규칙 전부)·[LEDGER.md](guide/LEDGER.md)(자산 원장)·[INDEX.md](guide/INDEX.md)(Obsidian 허브)                                                                                         | 항상 먼저 / 새 카테고리 전 필독 |
| **[main/](main/README.md)**  | 🧰 통합 메인 클로드 키트(전 프로젝트 공용) — [PRINCIPLES.md](main/instructions/PRINCIPLES.md)(행동원칙)·[agents/AGENTS.md](main/agents/AGENTS.md)(서브에이전트)·[PIPELINE.md](main/instructions/PIPELINE.md)(5단계)·[skills](main/skills/README.md)·installed.yaml | 작업 방식·에이전트·스킬·도구    |
| **[domains/](domains/)**     | 🧠 카테고리별 지식(재료) — invest{stocks,crypto}·ai{coding,models,agents}. 각 폴더: README·material·ideas·projects                                                                                                                                 | 그 주제 작업 시           |

> ⚠️ **탐색 규칙(sprawl 억제)**: 도메인 자산은 아래 **§1.5 색인**으로 찾는다(폴더 직접 뒤지지 말 것). `main/skills/_vendor/`(raw clone)는 인덱스·그래프 제외. maturity A(검증)·B(사용가능)부터 꺼내 쓴다.

## 1.5 도메인 백과사전 색인

> 도메인 트리 색인(정적). Obsidian 동적 뷰(Dataview) = [guide/INDEX.md](guide/INDEX.md). 항목 양식 = [domains/_TEMPLATE/ITEM.md](domains/_TEMPLATE/ITEM.md).

<!--INDEX_START-->
### 🧠 도메인 백과사전 색인

| 도메인 | 상태 | 갱신 | material | ideas | projects |
|---|---|---|---:|---:|---:|
| [ai](domains/ai/README.md) | active | 2026-07-03 | 0 | 0 | 0 |
| ├ [agents](domains/ai/agents/README.md) | active | 2026-07-03 | 1 | 0 | 0 |
| ├ [coding](domains/ai/coding/README.md) | active | 2026-07-03 | 1 | 0 | 0 |
| └ [models](domains/ai/models/README.md) | active | 2026-07-03 | 2 | 0 | 0 |
| [invest](domains/invest/README.md) | active | 2026-07-03 | 0 | 0 | 0 |
| ├ [crypto](domains/invest/crypto/README.md) | active | 2026-07-03 | 2 | 30 | 13 |
| └ [stocks](domains/invest/stocks/README.md) | active | 2026-07-03 | 5 | 5 | 0 |

> material=원천 착지(raw staging) · ideas=미적용 아이디어 · projects=적용사례(case). 항목 양식 = `domains/_TEMPLATE/ITEM.md`.
<!--INDEX_END-->

## 2. 의도별 진입점

| 하려는 것 | 어디부터 |
|---|---|
| 📥 지식/자산 꺼내쓰기(흡수) | [guide/INDEX.md](guide/INDEX.md) → [LEDGER.md](guide/LEDGER.md) → 해당 domain/main 자산 복사·참조 |
| 📤 내가 만든 걸 환류(기여) | [guide/GUIDE.md](guide/GUIDE.md) §2 환류 루프 → 일반화 → 배치 → LEDGER 등재 |
| 🔁 타프로젝트가 만든 패턴 채택 | `main/instructions/`·`domains/`에서 복사·각색 → LEDGER `adopted_by`에 내 프로젝트명 추가 |
| 🧰 핵심 명령어·스킬 | [main/skills/README.md](main/skills/README.md) 핵심 6무브 데크 |
| 🔍 무료 도구/스킬/MCP 찾기 | `main/installed.yaml` + 도메인 `skills/ROUTING.md` |

## 3. 양방향 흐름 (한 그림)
```
   외부(좋아요·repo·논문) ──INGEST──▶ ┌──────────────┐ ──ADOPT──▶ 프로젝트 B
                                       │   aibrain     │
   프로젝트 A ──CONTRIBUTE(환류)─────▶ │  (LEDGER)     │ ◀──CONTRIBUTE── 프로젝트 …
                                       └──────────────┘
   추적 = guide/LEDGER.md (origin: external|project:X · adopted_by: [채택 프로젝트])
```

## 4. 핵심 원칙 (문서 위생)
1. **환류는 일반화 후에만.** 프로젝트 경로·심볼·키 박힌 자산은 등재 금지.
2. **새 폴더·새 인덱스 남발 금지.** 탐색은 §1.5 색인 하나로 수렴 · Obsidian 동적뷰는 guide/INDEX 보조.
3. **빈 폴더·중복 카탈로그 금지.** 슬롯은 채울 때 생성.
4. **비슷한 문서를 새로 만들지 않는다.** 기존 파일에 절 추가가 기본(2026-07-03 대정리 원칙).
5. **대량 변경 전 백업.** git(원격 = `github.com/ddolmange00/aibrain`).

현재 버전: `VERSION` 파일 참조.
