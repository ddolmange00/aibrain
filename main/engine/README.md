# engine — 자율 루프 엔진 **master** (SYNC.md가 규정하는 단방향 상류)

이 폴더가 [SYNC.md](SYNC.md)가 말하는 **master**다. 개선은 여기서만 하고, 프로젝트로는 복사만 내려간다.
프로젝트 쪽 `<project>/aibrain/engine/`은 **read-only 사본** — 거기서 고치면 customization이 아니라 upstream divergence다.

## 현황 (2026-08-16 복원)

| 항목 | 값 |
|---|---|
| 복원 일자 | 2026-08-16 |
| 복원 기준 | git `8549ed8^`의 `engine/`(2026-07-03 삭제 직전 master, 이미 중립화된 상태) |
| 전방 이식 | crypto 사본(`crypto/project_brain/engine/`)의 master 삭제 **이후** 델타 — 가역성=git 독트린(대표님 2026-07-14) |
| 알려진 사본 | `crypto/project_brain/engine/`(v0.8.0) · `stockbot-v3/aibrain/engine/`(v0.8.0, 라이브 가동) |
| 버전 | 루트 `VERSION` = 0.8.0 (미변경) — 위 전방 이식분 반영한 릴리스 번호는 **대표님 비준 대기** |

> ⚠️ master `engine/`은 2026-07-03 커밋 `8549ed8`에서 **대표님 결정으로 삭제**됐다("필요 시 깨끗이 재구축").
> 본 복원은 그 재구축이며, 자율 루프를 다시 켜는 결정과는 별개다.

## 파일

| 파일 | tier | 역할 |
|---|---|---|
| [LOOP.md](LOOP.md) | T1 | OODA 사이클 기동 지침(부트→락→OODA→종료) |
| [POLICY.md](POLICY.md) | T1 | 범용 가드레일 P0~P10 |
| [APPROVAL.md](APPROVAL.md) | T0 | 인간 승인 경계·영구 금지 |
| [EVOLUTION.md](EVOLUTION.md) | T0 | 엔진 자기발전 거버넌스(3-tier·trial·drift) |
| [TIER_REGISTRY.md](TIER_REGISTRY.md) | T0 | 가드레일 tier 분류 SSOT |
| [STATE_SCHEMA.md](STATE_SCHEMA.md) | T1 | backlog/lock/journal/memory 규격 |
| [SYNC.md](SYNC.md) | T1 | master↔project 동기화·무결성 프로토콜 |
| [PROFILE.template.yaml](PROFILE.template.yaml) | — | 프로젝트가 채워 `<project>/aibrain/PROFILE.yaml`로 설치하는 템플릿 |
| [MANIFEST.sha256](MANIFEST.sha256) | — | 위 파일 해시(무결성 검사용) |

## 사본과의 차이 (복원 시점 실측)

- **crypto 사본**: master 직계 후손. `SYNC.md`·`TIER_REGISTRY.md`는 삭제 직전 master와 byte-identical.
  나머지는 CRYPTO 고유 용어(Thesis/RiskGate/Execution, StrategyOpinion, IMP, `CRYPTO_*`, codex)로 재특화됨 → 복원 시 중립화.
- **stockbot 사본**: 재작성 포크. `SYNC.md`에서 master 개념 자체를 제거하고 프로젝트 로컬 거버넌스로 바꿈
  (`LOOP.md` 205줄 차이). 경로·Phase 게이팅이 STOCKBOT 전용 → master로 역류시키지 않음.
  단 호칭 정규화(대표님)와 명시적 pathspec 스테이징 2건은 master에 채택.
