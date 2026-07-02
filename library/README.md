# library — 카테고리형 아카이브 (양방향)

새 프로젝트를 시작할 때 알맞은 지침·skill·MCP·CLI·자료를 꺼내 쓰고(흡수), 프로젝트가 만든 재사용 자산을 되돌려 놓는(환류) **양방향 공유뇌**.
진입 지도 = [../START_HERE.md](../START_HERE.md) · 살아있는 허브 = [INDEX.md](INDEX.md) · 환류 도리 = [guides/operating/CONTRIBUTION_LOOP.md](guides/operating/CONTRIBUTION_LOOP.md).
설계 배경 = [메모/아카이브_개선_계획.md](../메모/아카이브_개선_계획.md)(INGEST) + [메모/양방향_지식교환_설계.md](../메모/양방향_지식교환_설계.md)(CONTRIBUTE).

## 구조

```
library/
├── INDEX.md             ← 살아있는 허브(MOC + Dataview, 양방향) — 항상 먼저
├── ABSORPTION_LEDGER.md ← 단일 양방향 원장 (origin: external|project:X · adopted_by)
├── _registry/           ← 기계 판독 색인
│   ├── taxonomy.json    ← 분류 카테고리 + keyword 규칙 (classify.py가 사용)
│   ├── skill_routing.json  ← 2축 스킬 라우팅 (domains + crafts, v2)
│   ├── installed.yaml   ← 설치·검증·승격 기록
│   ├── domains.yaml     ← 도메인 목록 · crafts.yaml ← 크래프트 목록
│   └── sources.yaml     ← 원천(트위터 등) 등록
├── domains/             ← 【재료】 주제 지식·아이디어 (명사)
│   ├── _TEMPLATE/       ← 새 도메인 복사 골격 (= 카테고리 생성 양식)
│   ├── invest/          ← stocks · crypto (+ 미래 options·prediction)
│   └── ai/              ← coding · models
├── crafts/             ← 【기계】 재사용 실행법 (동사) · 작업형 스킬 단일 집
│   └── analyze · investigate · write · present
├── shared/              ← 도메인 무관 범용 자산
│   └── skills/          ← 큐레이트 표면(INDEX·skills.index.json) + _vendor/(raw, 인덱스 제외)
└── sources/             ← 흡수 원천 (읽을거리·미소화 자료 + 수집 파이프라인)
    ├── reference/       ← 블로그·장문 자료(구 도메인)
    └── twitter/         ← 좋아요 → 분류 (fetch_likes.sh · classify.py · raw/ · classified/)
```

> **운영 지침·공유 패턴은 library 밖:** `../guides/operating/`(aibrain 운영 규칙) · `../guides/patterns/`(프로젝트 간 공유 방법론). library = 꺼내쓰는 자산, guides = 시스템 운영 규칙.

## 좋아요 분류 흐름

1. `sources/twitter/fetch_likes.sh` 로 좋아요를 `raw/likes-<날짜>.json` 에 저장
2. `classify.py` 가 `_registry/taxonomy.json` 규칙(+ 사람 검수 manual_map)으로 분류
3. 결과: `classified/likes-<날짜>.md`(그룹) + `.index.json`(기계). 각 항목에 도메인 key 부여
4. 큐레이션할 자산은 해당 `domains/<key>/` 로 승격

## 자산 성숙도(권장)

`A 검증됨 / B 사용가능 / C 초안 / D 아이디어` — 새 프로젝트는 A·B부터 사용.
