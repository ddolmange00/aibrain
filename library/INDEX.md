---
type: board
status: active
updated: 2026-06-27
tags: [aibrain, index, home, bidirectional]
---

# INDEX — aibrain 공유뇌 허브 (한눈에 / 양방향)

> Obsidian Homepage = 이 파일. **양방향 공유뇌:** 외부가 들어오고(INGEST) 프로젝트가 내놓는다(CONTRIBUTE).
> Dataview 동적(설치됨). **탐색 = 이 INDEX + `_registry`(큐레이트)뿐** — `shared/skills/_vendor/`(raw clone 5천여 파일)는 인덱스/그래프 제외(sprawl 억제). 설계 = [[양방향_지식교환_설계]].

## 🔀 양방향 한 장 요약

| 방향 | 무엇 | 어디 본다 |
|---|---|---|
| 📥 **INGEST** 외부→library→프로젝트 | 좋아요·repo·논문 흡수 | [[ABSORPTION_LEDGER]] §1·§1-b |
| 📤 **CONTRIBUTE** 프로젝트→library→타프로젝트 | 프로젝트가 만든 재사용 자산 환류 | [[ABSORPTION_LEDGER]] §1-c + 아래 Dataview |
| 🔄 **ADOPT** 누가 무엇을 쓰는가 | adopted_by 채택맵 | [[ABSORPTION_LEDGER]] (adopted_by 열) |

## ⭐ 단일 자산 원장 (양방향 — 필요 정보 꺼내쓰는 곳)

**[[ABSORPTION_LEDGER]]** — origin(external/project:X)·자산·maturity·adopted_by·status 단일추적. §4 = "필요 정보 싹 가져오기" RAG 쿼리.

## 📤 프로젝트 환류 자산 (CONTRIBUTE — Dataview 자동)
```dataview
TABLE origin, maturity, status FROM "library/shared/patterns" OR "library/domains" WHERE origin AND contains(string(origin), "project") SORT maturity
```
> 비면 아직 환류 자산 없음. 등재법 = [shared/instructions/CONTRIBUTION_LOOP.md](shared/instructions/CONTRIBUTION_LOOP.md).

## 📥 최근 추가된 자산 (Dataview 자동 — _vendor 제외)
```dataview
TABLE file.folder AS 위치, file.mtime AS 추가 FROM "library" AND !"library/shared/skills/_vendor" WHERE file.name != "INDEX" SORT file.mtime DESC LIMIT 15
```

## 🪙 crypto 흡수 자산 (ideas + architecture)
```dataview
LIST FROM "library/domains/invest/crypto/ideas" OR "library/domains/invest/crypto/architecture" SORT file.name
```

## 🧩 도메인별 자산 수 (Dataview 자동)
```dataview
TABLE length(rows) AS 파일수 FROM "library/domains" GROUP BY file.folder SORT file.folder
```

## 2축 구조 (도메인 × 크래프트)

> **도메인 = 재료**(주제 지식·아이디어) · **크래프트 = 기계**(재사용 실행법). 작업 = 크래프트 × 도메인.
> 설계 = [[도메인_크래프트_2축_설계]].

## 도메인 (재료 — 주제별 지식·아이디어)

| 도메인 | 설명 | 좋아요(2026-06-26) | 상태 |
|---|---|---:|---|
| [invest](domains/invest/README.md) | 투자 부모 (공통: 리스크·포지션·심리) | — | 활성 |
| ├ [stocks](domains/invest/stocks/README.md) | 주식·트레이딩 (재무·실적·공시) | 28 | 활성 |
| └ [crypto](domains/invest/crypto/README.md) | 코인·크립토 (온체인·펀딩·토크노믹스) | — | 활성 — 멀티소스 스윕 1차([intake](domains/invest/crypto/resources/CRYPTO_RESEARCH_INTAKE_2026-06-27.md)) |
| [ai](domains/ai/README.md) | AI 부모 (만들고·쓰고) | — | 활성 |
| ├ [coding](domains/ai/coding/README.md) | AI 코딩·에이전트 도구 | 46 | 활성 |
| └ [models](domains/ai/models/README.md) | AI 모델·API | 13 | 활성 |
| (misc) | 기타·미분류 | 2 | — |

> 개편(2026-07-02): `research`·`webtools` → `crafts/investigate`(조사=방법), `reference` → `sources/reference`(읽을거리=원천). 분류기 키는 유지.

## 크래프트 (기계 — 재사용 실행법)

| 크래프트 | 무엇 | 상태 |
|---|---|---|
| [analyze](crafts/analyze/README.md) | 스캔→점수화→등급화 ([PIPELINE](crafts/analyze/PIPELINE.md)) | 활성 |
| [investigate](crafts/investigate/README.md) | 다출처 조사·수집 ([web-research-stack](crafts/investigate/playbooks/web-research-stack.md)) | 활성 |
| [write](crafts/write/README.md) | 글쓰기 (blog/report) | 골격 |
| [present](crafts/present/README.md) | 발표/덱 (PPT) | 골격 |

## 범용 패턴(shared/patterns) — 프로젝트 환류 SSOT

[shared/patterns/](shared/patterns/) — 도메인 무관 재사용 도리·방법론(프로젝트가 환류). 예: repo-file-organization(레포 파일조직·문서 거버넌스, project:crypto). 등재 도리 = [CONTRIBUTION_LOOP](shared/instructions/CONTRIBUTION_LOOP.md).

## 원천(sources)

| 원천 | 수집 도구 | 최신 스냅샷 | 결과 |
|---|---|---|---|
| twitter @ddolmange00 likes | twitter-cli (agent-reach) | [raw/likes-2026-06-26.json](sources/twitter/raw/likes-2026-06-26.json) | [분류본](sources/twitter/classified/likes-2026-06-26.md) · [큐레이션](sources/twitter/classified/likes-2026-06-26.curated.md) |
| twitter bookmarks | — | (0건, 미사용) | — |

## A등급 설치·검증·승격 (2026-06-26)

전체 기록: [_registry/installed.yaml](_registry/installed.yaml)

- **실설치·검증(5)**: no-mistakes, container(apple), knowledge-storm, autohedge(venv), yt-dlp
- **아카이브 승격(13)**: 스킬 8팩 → [shared/skills](shared/skills/INDEX.md)(raw=`_vendor/`, 큐레이트 인덱스만 노출), UZI-Skill·daily_stock_analysis·(5min-btc-polymarket 검증만) → stocks/skills, Finance·awesome-freellm-apis → resources
- **등록만(8, 환경 제약)**: vllm(GPU), Horizon·hindsight(docker), firecrawl·lightweight-charts(프로젝트별 npm), loop-engineering, devspace(⚠️ToS), Recordly(앱)
- **제외(1)**: free-claude-code (약관 위반)

PATH 메모: `no-mistakes`·`yt-dlp`는 `~/.local/bin`, `autohedge`는 venv `~/.aibrain-tools/bin` — 셸 PATH에 없으면 추가 필요.

## 스킬 라우팅 (2026-06-26)

공통스킬을 도메인별로 라우팅. raw clone = `shared/skills/_vendor/`(인덱스 제외), 큐레이트 = [shared/skills/INDEX.md](shared/skills/INDEX.md) + [_registry/skill_routing.json](_registry/skill_routing.json).
- **작업형 스킬 = crafts/<c>/skills/ROUTING.md 단일 집**([analyze](crafts/analyze/skills/ROUTING.md)·[write](crafts/write/skills/ROUTING.md)·[present](crafts/present/skills/ROUTING.md)). 도메인 ROUTING은 주제 고유 앱만.
- 예: [invest/stocks 라우팅](domains/invest/stocks/skills/ROUTING.md)(주제 앱 UZI 등), [ai/coding](domains/ai/coding/skills/ROUTING.md)(공통스킬 본진)

## 로컬 LLM

Ollama 세팅 완료(오프라인·무료). 코딩용 `qwen2.5-coder:7b`. 상세: [installed.yaml](_registry/installed.yaml)의 `local_llm`.

## 재실행

```bash
library/sources/twitter/fetch_likes.sh ddolmange00 200      # 좋아요 갱신
python3 library/sources/twitter/classify.py \
  library/sources/twitter/raw/likes-<날짜>.json \
  --map library/sources/twitter/classified/manual_map-<날짜>.json \
  --out library/sources/twitter/classified/likes-<날짜>
```
