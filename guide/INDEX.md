---
type: board
status: active
updated: 2026-08-16
tags: [aibrain, index, home, bidirectional]
title: INDEX — aibrain 공유뇌 허브 (Obsidian 동적 뷰)
summary: Obsidian Dataview 동적 허브 — 앱 안에서만 목록이 렌더된다.
---

# INDEX — aibrain 공유뇌 허브 (Obsidian 동적 뷰)

> ⚠️ **정본 색인 = [../README.md](../README.md) §1.5** (수동 갱신·GitHub/텍스트 렌더). 이 파일은 Obsidian Dataview 동적 허브(앱 안에서만 목록 렌더) — **정적 사본을 두지 않는다**(구식 사본 절은 2026-08-16 제거).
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

> X 좋아요·조사 파일은 stable ID별 Markdown으로 멱등 적재됩니다(`aibrain sync`). 검수 판정은
> frontmatter `status`(inbox/promoted/hold/rejected)에 기록되고, 검증된 지식만 GUIDE §4에 따라
> domains로 승격합니다. ⚠️ `sources/inbox/items/`는 개인 로컬 자료라 `.gitignore` 대상 —
> **새 머신 클론 직후엔 이 뷰가 비어 있는 게 정상**입니다(`aibrain sync`로 채움).

## 🧩 도메인별 자산 수 (Dataview 자동)
```dataview
TABLE length(rows) AS 파일수 FROM "domains" GROUP BY file.folder SORT file.folder
```

## 2축 구조 (도메인 × 크래프트)

> **도메인 = 재료**(주제 지식·아이디어 — 정본 색인 = [루트 README §1.5](../README.md)) · **크래프트 = 기계**(재사용 실행법 — 정본 데크 = [main/skills/README.md](../main/skills/README.md)). 작업 = 크래프트 × 도메인. 카테고리 생성 규칙 = [GUIDE.md §1](GUIDE.md).

## 원천(sources) · 도구 · 로컬 LLM

- 원천 유입 = [sources/](../sources/README.md) 2단계 파이프(inbox→최종, [GUIDE §4](GUIDE.md)). 지식형은 각 도메인 장의 항목 문서로 직행 졸업.
- 설치 도구·스킬·MCP·로컬 LLM 실측 = [main/installed.yaml](../main/installed.yaml) (`env`가 머신별 현행).
