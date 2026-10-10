---
type: instruction
status: active
updated: 2026-10-10
tags: [aibrain, knowledge, format, shelf]
title: aibrain 지식 문서 저장 형식
summary: 서재(책·장·항목 문서) 구조, 항목 문서 양식, 정본 하나 + 링크 원칙, 수집물 원문 보존과 승격 규칙.
skills: [investigate]
---

# aibrain 지식 문서 저장 형식

## 목적

database는 대표님의 지식 서재다. 사람이 책을 고르듯 찾아 읽고, AI가 같은 길로 정확히 찾아갈 수 있어야 한다. 원문 추적은 잃지 않는다.

## 1. 서재 구조 — 책 · 장 · 항목 문서

1. **책·장의 정본 = [SHELF.md](../../SHELF.md).** 책은 최상위 묶음(지침·스킬·MCP·에이전트 팀·교훈·AI·창작·투자·작업원장), 장은 책 안의 폴더다. 한 `.md`는 정확히 한 장에만 속한다. 책·장을 새로 만들거나 옮길 때는 SHELF.md만 고친다.
2. **장 = 폴더 + `README.md`.** README에는 장 소개, 손으로 쓰는 **큰 정리**(그 장이 무엇을 아는지 2~4문장), 생성기가 채우는 **목차 블록**만 둔다. 지식 항목을 README 본문에 쓰지 않는다.
3. **항목 = 문서 1개 = 주제 1개.** 파일명은 `NN-짧은-이름.md`(같은 장 안 순서). 양식 = [ITEM.md](../../domains/_TEMPLATE/ITEM.md).
4. **목차 블록**: 장 README의 `<!-- toc:start -->` ~ `<!-- toc:end -->` 사이는 생성기가 채운다(문서 링크 + `summary` 1줄). 손으로 고치지 않는다. 목차를 바꾸려면 항목 문서의 `title`·`summary`를 고친다.
5. **스킬·에이전트·MCP도 책이다.** `SKILL.md`가 있는 폴더는 스킬 책에만 속하고 폴더는 옮기지 않는다(하네스가 junction으로 로드). 에이전트별로 보는 지침과 쓰는 스킬은 에이전트 팀 책의 안내 페이지가 링크로 가진다. 작업원장(기록 책)은 지식 수치와 합산하지 않는다.

## 2. 정본 하나 + 링크 (중복 금지)

1. 같은 내용은 **한 문서(정본)에만** 쓴다. 다른 문서·스킬·에이전트 정의가 그 내용을 필요로 하면 붙여넣지 말고 링크한다.
2. 같은 주제의 새 정보는 새 문서를 만들지 말고 **기존 항목 문서에 누적**한다. 내용이 바뀌면 최신으로 고치고, 옛 주장은 지우지 말고 `stale` 표시나 변경 이력으로 남긴다.
3. 두 문서가 겹치면 더 정확하고 최신인 쪽을 정본으로 합치고, 나머지 자리는 정본 링크 1줄로 바꾼다. 어느 쪽이 맞는지 판단이 안 되면 합치지 말고 보고한다.
4. **링크 문법 = 상대 경로 마크다운 링크** `[표시명](../path/file.md)`. 위키링크 `[[...]]`는 쓰지 않는다. 서가는 이 링크를 눌러 이동하고, 역링크(이 문서를 가리키는 문서)를 보여준다.

## 3. frontmatter

사람이 읽는 문서는 아래를 가진다. 목록은 `[a, b]` 한 줄 형식.

| 필드 | 필수 | 뜻 |
|---|---|---|
| `title` | 예 | 목차와 서가에 보이는 이름 |
| `summary` | 예 | 1줄 요약 — 목차·검색·AI 진입 목록(`llms.txt`)에 쓰인다 |
| `tags` | 예 | 주제 태그 |
| `status` | 예 | 문서 상태 `active` · `stale` · `draft` · `archived` |
| `updated` | 예 | 마지막 내용 수정일 `YYYY-MM-DD` |
| `skills` | 선택 | 관련 스킬 id(스킬 폴더 이름). 서가에서 누르면 스킬 문서로 간다 |
| `related` | 선택 | 관련 문서 상대경로 목록 |
| `aliases` | 선택 | 검색용 다른 이름 |
| `stage` | 선택 | 아이디어 수명주기 `idea` · `applied` · `rejected` · `superseded`([GUIDE §5](../../guide/GUIDE.md)) |

기존 필드(`type` `parent` `origin` `maturity` …)는 그대로 둔다. **면제**: `SKILL.md`, 에이전트 정의(`main/agents/*.md`, `domains/invest/agents/*.md`), `material/**` 원본, `PRINCIPLES.md`, `CODEX.md` — 하네스가 그대로 읽거나 배포하는 파일이라 형식을 바꾸지 않는다.

## 4. 수집물과 승격

1. **자동 수집물의 정본 = `sources/inbox/items/<source>/<id>.md`** (`schema: aibrain-source/v1`, intake가 멱등 생성). 원문은 `## 원문` 절에 수정 없이 보존한다. 외국어·오탈자도 고치지 않는다.
2. 수집물 frontmatter는 intake 스키마(`source_key`·`source_url`·`author`·`captured_at`·`content_sha256`·`category`·`classification_confidence`·`status`)를 따른다. 수집물의 `status`는 검수 상태 `inbox` → `promoted` / `hold` / `rejected`이고, 사람이 정한 값은 재수집이 덮어쓰지 않는다.
3. **승격 = 지식의 증류.** 검증된 내용만 해당 장의 항목 문서에 병합한다(같은 주제 문서가 있으면 그 문서에 누적, 없으면 새 항목 문서). 근거에 원 수집물(계정·일자)을 남기고, 생성기를 돌려 목차를 갱신한다.

```text
inbox(수집·자동분류) → 검수 → promoted(장의 항목 문서에 병합) | hold(원문 확보 후 재판정) | rejected
```

대기열 등록은 승격이 아니다. 번역·원문 대조·검증이 끝난 지식만 domains 정본이 된다.

## 5. 쓰기 원칙

1. 설명은 **한국어 기본**. 고유명사·제품명·API·코드 식별자는 원어 병기.
2. 외국어 문장을 본문에 나열하지 않는다. 자연스러운 한국어로 옮기고 꼭 필요한 원어만 괄호 병기. 번역이 불확실하면 `번역 불확실` 표기.
3. 요약만 저장하지 않는다. 핵심 주장·근거·적용 조건·한계를 함께 쓰고 **미검증 주장은 "미검증"으로** 남긴다.
4. **근거에는 출처·수집 시각·등급** — `<출처 링크 또는 @핸들>(수집 YYYY-MM-DD, P1~P4)`. 등급 정의·주장 강도 상한 = [investigate procedure.md §6-1](../skills/investigate/references/procedure.md). 등급보다 강한 동사를 쓰지 않는다. URL만 적고 인용 원문을 남기지 않으면 나중에 검증할 수 없다.
5. **재검증 기한이 지난 항목은 지우지 않고** `status: stale`과 본문 `stale: <날짜·사유>` 1줄을 붙인다(기한 = [GUIDE §6-2](../../guide/GUIDE.md): 도구·버전 90일 · 모델·가격 30일 · 방법론 365일).
6. 문서가 30KB를 넘으면 장으로 쪼갤 신호다. 주제 하나가 길어지면 하위 장(폴더 + README)으로 만든다.

## 6. 도구

- `python scripts/build_shelf_index.py` — 목차 블록·`llms.txt`·`skills` 블록 갱신(멱등). `--check` — 깨진 링크·없는 경로·중복 소속·고아·frontmatter 누락·중복 후보 보고.
- `python scripts/build_agent_book.py` — `main/teams/role-links.v1.json`에서 에이전트 팀 책 생성.
- AI가 서재를 처음 읽을 때 진입점 = `llms.txt`(책 → 장 → 문서 + 요약). 생성물이므로 손으로 고치지 않는다.

<!-- skills:start -->
관련 스킬: [investigate](../skills/investigate/SKILL.md)
<!-- skills:end -->
