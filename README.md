# aibrain — 이식 가능한 자가발전 AI 뇌 (단일 진입 지도)

> **aibrain = 양방향 공유뇌 + 이식형 자율 키트.** 어느 프로젝트든 여기서 ①지식·작업방식을 꺼내 쓰고(흡수)
> ②자기가 만든 재사용 자산을 되돌려 놓는다(환류). 마스터 위치 = `~/aibrain/`(SSOT, 유일한 원본).
> 전역 레이어: `~/.claude/CLAUDE.md`가 [main/instructions/PRINCIPLES.md](main/instructions/PRINCIPLES.md)를 전 프로젝트에 자동 주입.
> 이 파일 하나가 구조·사용법·설치법 전부다 — 더 볼 필요 없이 여기서 시작한다.

## 1. 전체 구조 (7개 폴더, 그게 전부)

| 폴더 | 무엇 | 언제 참조 |
|---|---|---|
| **[guide/](guide/GUIDE.md)** | 📖 aibrain 활용 가이드 — [GUIDE.md](guide/GUIDE.md)(운영규칙 전부)·[LEDGER.md](guide/LEDGER.md)(자산 원장)·[INDEX.md](guide/INDEX.md)(Obsidian 허브)·templates/ | 항상 먼저 / 새 카테고리 전 필독 |
| **[main/](main/README.md)** | 🧰 통합 메인 클로드 키트(전 프로젝트 공용) — [PRINCIPLES.md](main/instructions/PRINCIPLES.md)(행동원칙)·[agents/AGENTS.md](main/agents/AGENTS.md)(서브에이전트)·[PIPELINE.md](main/instructions/PIPELINE.md)(5단계)·skills·installed.yaml | 작업 방식·에이전트·스킬·도구 |
| **[domains/](domains/)** | 🧠 카테고리별 지식(재료) — invest{stocks,crypto}·ai{coding,models,agents}. 각 폴더: README·material·ideas·projects | 그 주제 작업 시 |
| **[sources/](sources/)** | 📥 흡수 원천 — twitter 좋아요 분류 + reference + taxonomy(분류기) + archive/(압축 보관) | 1차 자료 수집 |
| **[engine/](engine/)** | ⚙️ 자율 루프 코어·가드(POLICY·APPROVAL·EVOLUTION·SYNC) — **불변**, 새 프로젝트에 복사되는 부분 | 도리/가드, 신규 프로젝트 설치 |
| **[tools/](tools/)** | 🩺 검증 스크립트 — `aibrain_doctor.py`(정합성 점검)·`aibrain_validate_state.py`·`aibrain_manifest.py` | 정리·무결성 점검 |

> ⚠️ **탐색 규칙(sprawl 억제)**: 자산은 [guide/INDEX.md](guide/INDEX.md)(큐레이트)로 찾는다 — 폴더를 직접 뒤지지 말 것. `main/skills/_vendor/`(raw clone)는 인덱스·그래프 제외. maturity A(검증)·B(사용가능)부터 꺼내 쓴다.

## 2. 의도별 진입점

| 하려는 것 | 어디부터 |
|---|---|
| 🆕 새 프로젝트 시작 | §4 설치 절차 |
| 📥 지식/자산 꺼내쓰기(흡수) | [guide/INDEX.md](guide/INDEX.md) → [LEDGER.md](guide/LEDGER.md) → 해당 domain/main 자산 복사·참조 |
| 📤 내가 만든 걸 환류(기여) | [guide/GUIDE.md](guide/GUIDE.md) §2 환류 루프 → 일반화 → 배치 → LEDGER 등재 |
| 🔁 타프로젝트가 만든 패턴 채택 | `main/instructions/`·`domains/`에서 복사·각색 → LEDGER `adopted_by`에 내 프로젝트명 추가 |
| 🧭 도리·가드 확인 | `engine/POLICY.md`(범용 가드) · `engine/APPROVAL.md`(승인 경계) |
| 🔍 무료 도구/스킬/MCP 찾기 | `main/installed.yaml` + 도메인 `skills/ROUTING.md` |
| 🩺 aibrain 자체 정합성 점검 | `python3 tools/aibrain_doctor.py` |

## 3. 양방향 흐름 (한 그림)
```
   외부(좋아요·repo·논문) ──INGEST──▶ ┌──────────────┐ ──ADOPT──▶ 프로젝트 B
                                       │   library     │
   프로젝트 A ──CONTRIBUTE(환류)─────▶ │  (LEDGER)     │ ◀──CONTRIBUTE── 프로젝트 …
                                       └──────────────┘
   추적 = guide/LEDGER.md (origin: external|project:X · adopted_by: [채택 프로젝트])
```

## 4. 설치 (새 프로젝트에 engine 적용)

`engine/`은 project-agnostic 자율 루프 코어. 지식 아카이브(guide/main/domains)는 **참조**만 하고, engine만 프로젝트로 **복사**한다.

```
1. cp -R ~/aibrain/engine        <project>/aibrain/engine
2. cp ~/aibrain/VERSION          <project>/aibrain/ENGINE_VERSION
3. guide/templates/*.template.*  를 <project>/aibrain/ 에 확장자 떼고 복사 후 작성
   (CHARTER = 목표·범위·금지 / PROFILE = test명령·source root / CHECKS = 검증매트릭스 / AUTHORITY = 권위파일 bridge)
4. cp -R ~/aibrain/guide/templates/state <project>/aibrain/state
5. 기존 권위 파일이 있으면 새로 만들지 말고 AUTHORITY.md에서 가리킬 것
```
engine 갱신(master→project 반영)은 자동이 아니라 명시적 절차 — `engine/SYNC.md` 참조(dry-run→drift검사→승인→복사→검증→기록).

## 5. 핵심 불변식 (절대 위반 금지)
1. **거버넌스 하의 자기발전.** 뇌는 자라되 self-editing이 아니라 self-proposing·evidence-bound·owner-ratified. 자율은 T2 fast lane만, 가드 의미 변경(T1/T0)은 증거+승인.
2. **APPROVAL 경계에 닿으면 멈춘다.** 외부 API/시크릿/보안/파괴적 작업/cron 활성화/deps = 사람 승인.
3. **검증 없는 완료 선언 없음.** CHECKS.md의 해당 impact 검증 통과가 "완료" 조건.
4. **single change = rollback plan.** 모든 변경은 되돌릴 방법을 함께 기록.
5. **동시 write 세션 금지.** project lock 없이는 쓰기 작업 진입 불가.
6. **완화는 보강보다 어렵게.** fail-open 비대칭. 모호하면 safety-affecting으로 간주.
7. **engine/은 불변 코어.** 가드 의미 변경(완화)은 증거+승인 필요.
8. **환류는 일반화 후에만.** 프로젝트 경로·심볼·키 박힌 자산은 등재 금지.
9. **새 폴더·새 인덱스 남발 금지.** 탐색은 guide/INDEX 하나로 수렴.
10. **대량 변경 전 백업.** git(원격 = `github.com/ddolmange00/aibrain`) + tar 병행. 정합성은 `tools/aibrain_doctor.py`로 점검, `tools/install_hooks.sh` 실행 시 pre-commit 훅으로 하드 위반을 자동 차단.

현재 엔진 버전: `VERSION` 파일 참조. 자율 cron 미가동, 수동 검증 단계.
