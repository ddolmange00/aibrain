# library — 카테고리형 아카이브 (양방향)

새 프로젝트를 시작할 때 알맞은 지침·skill·MCP·CLI·자료를 꺼내 쓰고(흡수), 프로젝트가 만든 재사용 자산을 되돌려 놓는(환류) **양방향 공유뇌**.
진입 지도 = [../START_HERE.md](../START_HERE.md) · 살아있는 허브 = [INDEX.md](INDEX.md) · 환류 도리 = [shared/instructions/CONTRIBUTION_LOOP.md](shared/instructions/CONTRIBUTION_LOOP.md).
설계 배경 = [메모/아카이브_개선_계획.md](../메모/아카이브_개선_계획.md)(INGEST) + [메모/양방향_지식교환_설계.md](../메모/양방향_지식교환_설계.md)(CONTRIBUTE).

## 구조

```
library/
├── INDEX.md             ← 살아있는 허브(MOC + Dataview, 양방향) — 항상 먼저
├── ABSORPTION_LEDGER.md ← 단일 양방향 원장 (origin: external|project:X · adopted_by)
├── _registry/           ← 기계 판독 색인
│   ├── taxonomy.json    ← 분류 카테고리 + keyword 규칙 (classify.py가 사용)
│   ├── skill_routing.json  ← 공통스킬 → 도메인 라우팅 (큐레이트)
│   ├── installed.yaml   ← 설치·검증·승격 기록
│   ├── domains.yaml     ← 도메인 목록
│   └── sources.yaml     ← 원천(트위터 등) 등록
├── shared/              ← 도메인 무관 범용 자산
│   ├── patterns/        ← 범용 도리·방법론 (프로젝트 환류 결과 SSOT)
│   ├── instructions/    ← 범용 지침 (CONTRIBUTION_LOOP 등)
│   ├── skills/          ← 큐레이트 표면(INDEX·skills.index.json)
│   │   └── _vendor/     ← raw clone 5천여 파일 (보존·인덱스 제외, 직접 뒤지지 말 것)
│   ├── mcp/ · cli/
├── domains/             ← 카테고리별. 각자 PIPELINE 다름
│   ├── _TEMPLATE/       ← 새 도메인 복사 골격
│   ├── stocks/ crypto/ ai-coding/ ai-models/ research/ webtools/ reference/
└── sources/             ← 원천 데이터 수집 + 분류 파이프라인
    └── twitter/         ← 좋아요/북마크 → 분류
        ├── fetch_likes.sh   ← 좋아요 수집 (twitter-cli)
        ├── classify.py      ← 분류 엔진 (taxonomy + 수동맵)
        ├── raw/             ← 원본 JSON 스냅샷 (날짜별)
        └── classified/      ← 분류 결과 (.md / .index.json / .curated.md / manual_map)
```

## 좋아요 분류 흐름

1. `sources/twitter/fetch_likes.sh` 로 좋아요를 `raw/likes-<날짜>.json` 에 저장
2. `classify.py` 가 `_registry/taxonomy.json` 규칙(+ 사람 검수 manual_map)으로 분류
3. 결과: `classified/likes-<날짜>.md`(그룹) + `.index.json`(기계). 각 항목에 도메인 key 부여
4. 큐레이션할 자산은 해당 `domains/<key>/` 로 승격

## 자산 성숙도(권장)

`A 검증됨 / B 사용가능 / C 초안 / D 아이디어` — 새 프로젝트는 A·B부터 사용.
