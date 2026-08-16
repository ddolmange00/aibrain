---
type: board
status: active
updated: 2026-06-27
tags: [aibrain, index, home, bidirectional]
---

# INDEX — aibrain 공유뇌 허브 (Obsidian 동적 뷰)

> ⚠️ **정본 색인 = [../README.md](../README.md)** (§1.5 자동 생성·GitHub/텍스트 렌더). 이 파일은 Obsidian Dataview 동적 허브(앱 안에서만 목록 렌더).
> **양방향 공유뇌:** 외부가 들어오고(INGEST) 프로젝트가 내놓는다(CONTRIBUTE). `main/skills/_vendor/`(raw clone)는 인덱스/그래프 제외(sprawl 억제). 운영규칙 = [GUIDE.md](GUIDE.md).

## 🔀 양방향 한 장 요약

| 방향 | 무엇 | 어디 본다 |
|---|---|---|
| 📥 **INGEST** 외부→library→프로젝트 | 좋아요·repo·논문 흡수 | [[LEDGER]] §1·§1-b |
| 📤 **CONTRIBUTE** 프로젝트→library→타프로젝트 | 프로젝트가 만든 재사용 자산 환류 | [[LEDGER]] §1-c + 아래 Dataview |
| 🔄 **ADOPT** 누가 무엇을 쓰는가 | adopted_by 채택맵 | [[LEDGER]] (adopted_by 열) |

## ⭐ 단일 자산 원장 (양방향 — 필요 정보 꺼내쓰는 곳)

**[[LEDGER]]** — origin(external/project:X)·자산·maturity·adopted_by·status 단일추적. §4 = "필요 정보 싹 가져오기" RAG 쿼리.

## 📤 프로젝트 환류 자산 (CONTRIBUTE — Dataview 자동)
```dataview
TABLE origin, maturity, status FROM "main/instructions" OR "domains" WHERE origin AND contains(string(origin), "project") SORT maturity
```
> 비면 아직 환류 자산 없음. 등재법 = [guide/GUIDE.md](GUIDE.md) §2.

## 📥 최근 추가된 자산 (Dataview 자동 — _vendor 제외)
```dataview
TABLE file.folder AS 위치, file.mtime AS 추가 FROM ("main" OR "domains" OR "guide") AND !"main/skills/_vendor" WHERE file.name != "INDEX" SORT file.mtime DESC LIMIT 15
```

## 📥 자동 수집 검토함

![[INBOX.base]]

> X 좋아요·조사 파일은 stable ID별 Markdown으로 멱등 적재됩니다. 미분류·신규
> 후보 뷰를 먼저 검토하고, 검증된 지식만 GUIDE §4에 따라 domains로 승격합니다.

## 🧩 도메인별 자산 수 (Dataview 자동)
```dataview
TABLE length(rows) AS 파일수 FROM "domains" GROUP BY file.folder SORT file.folder
```

## 2축 구조 (도메인 × 크래프트)

> **도메인 = 재료**(주제 지식·아이디어) · **크래프트 = 기계**(재사용 실행법). 작업 = 크래프트 × 도메인.
> 카테고리 생성 규칙 = [GUIDE.md §1](GUIDE.md).

## 도메인 (재료 — 주제별 지식·아이디어)

도메인 목록·상태·자산 수의 수동 정본은 [루트 README §1.5](../README.md#15-도메인-백과사전-색인)다. 이 Obsidian 허브는 정적 사본을 유지하지 않고 정본으로 연결한다.

## 크래프트 (기계 — 재사용 실행법)

| 크래프트 | 무엇 | 상태 |
|---|---|---|
| [analyze](../main/skills/analyze/SKILL.md) | 스캔→점수화→등급화 (정석 단일파일) | 활성 |
| [investigate](../main/skills/investigate/SKILL.md) | 다출처 조사·수집 (정석 단일파일 — 도구 스택 §4 포함) | 활성 |
| [write](../main/skills/write/SKILL.md) | 글쓰기 (blog/report/기획서 — 팁 누적 앵커) | 활성 |
| [present](../main/skills/present/SKILL.md) | 발표/덱 (PPT — 양식 팁 누적 앵커) | 활성 |

## 범용 패턴(main/instructions) — 프로젝트 환류 SSOT

[main/instructions/](../main/instructions/) — 도메인 무관 재사용 도리·방법론(프로젝트가 환류). 예: repo-file-organization(레포 파일조직·문서 거버넌스, project:crypto). 등재 도리 = [GUIDE.md](GUIDE.md) §2.

## 원천(sources)

| 원천 | 수집 도구 | 최신 스냅샷 | 결과 |
|---|---|---|---|
> 원천 유입 = [sources/](../sources/README.md) 2단계 파이프(inbox→최종, [GUIDE §4](GUIDE.md)). 지식형은 각 도메인 README ⭐핵심으로 직행 졸업.

> 규약 = [GUIDE.md §4](GUIDE.md).

## A등급 설치·검증·승격 (2026-06-26)

전체 기록: [main/installed.yaml](../main/installed.yaml)

- **실설치·검증(5)**: no-mistakes, container(apple), knowledge-storm, autohedge(venv), yt-dlp
- **아카이브 승격**: 스킬 8팩 → [main/skills](../main/skills/README.md)(raw=`_vendor/`, 큐레이트 인덱스만 노출), awesome-freellm-apis → ai/models material 카드(생존). 그 외 stocks 벤더 카드·5min-btc-polymarket은 2026-07-03 domains 정리 때 제거.
- **등록만(8, 환경 제약)**: vllm(GPU), Horizon·hindsight(docker), firecrawl·lightweight-charts(프로젝트별 npm), loop-engineering, devspace(⚠️ToS), Recordly(앱)
- **제외(1)**: free-claude-code (약관 위반)

PATH 메모: `no-mistakes`·`yt-dlp`는 `~/.local/bin`, `autohedge`는 venv `~/.aibrain-tools/bin` — 셸 PATH에 없으면 추가 필요.

## 스킬 라우팅 (2026-06-26)

공통스킬을 도메인별로 라우팅. raw clone = `main/skills/_vendor/`(인덱스 제외), 큐레이트 = [main/skills/README.md](../main/skills/README.md).
- **작업형 스킬 = main/skills/<무브>/SKILL.md 정석 단일파일**(벤더 라우팅도 각 정석 파일 안 절로 통합, 2026-07-04). 도메인 스킬은 주제 고유 앱만.
- 예: invest/stocks 라우팅(주제 앱 UZI 등)·ai/coding(공통스킬 본진) — 실행 스킬 정본은 `main/skills/<name>/SKILL.md`, 도메인 `skills/`는 주제 고유 앱만 둔다.

## 로컬 LLM

Ollama 세팅과 모델 목록은 머신별로 다르다. 현행 실측은 [installed.yaml](../main/installed.yaml)의 `env`와 `local_llm`을 본다.

## 재실행

> 원천 유입 = [sources/](../sources/README.md) 2단계(GUIDE §4). 수동 조사 자료는
> 세션에서, X 좋아요·파일형 조사 자료는 `aibrain` 명령으로 멱등 적재합니다.
