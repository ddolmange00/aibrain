---
type: instruction
status: active
updated: 2026-08-16
tags: [aibrain, knowledge, format, translation]
---

# aibrain 지식 문서 저장 형식

> 2026-08-16 정합 정정: 구판이 정의한 `sources/raw/` 3단계 파이프·독자 frontmatter 는 실물과
> 불일치(준수 파일 0건)라 폐기. 이 문서는 **실제 파이프(GUIDE §4 2단계)** 위에서 ①수집물의
> 원문 보존 계약 ②읽기용(승격) 문서의 한국어·백과사전 구조만 규정한다.

## 목적

aibrain의 자료는 원문 추적 가능성을 잃지 않으면서, 사람이 백과사전처럼 읽고 로컬 LLM(데스크톱 앱 RAG)이 안정적으로 검색할 수 있어야 합니다.

## 저장 원칙

1. **자동 수집물의 정본 = `sources/inbox/items/<source>/<id>.md`** (`schema: aibrain-source/v1`, intake가 멱등 생성). 원문은 각 파일의 `## 원문` 절에 수정 없이 보존합니다 — 외국어·오탈자도 임의로 고치지 않습니다.
2. 수집물 frontmatter 는 intake 스키마를 따릅니다(`source_key`·`source_url`·`author`·`captured_at`·`content_sha256`·`category`·`classification_confidence`·`status`). 별도 스키마를 만들지 않습니다.
3. **검수 상태 = frontmatter `status`**: `inbox`(미검수) → `promoted`(domains 승격) / `hold`(원문 추가 확인 필요) / `rejected`(폐기). 사람이 부여한 status 는 재수집이 덮어쓰지 않습니다(intake 보존 계약).
4. 승격은 파일 이동이 아니라 **지식의 증류**입니다 — 검증된 내용만 `domains/<주제>/README.md` `⭐핵심`에 항목(양식 = `domains/_TEMPLATE/ITEM.md`)으로 병합하고, 근거에 원 수집물(계정·일자)을 남깁니다.
5. 읽기용 문서의 설명은 **한국어 기본**. 고유명사·제품명·API·코드 식별자는 원어 병기.
6. 중국어·일본어 등 외국어 문장을 본문에 그대로 나열하지 않습니다. 자연스러운 한국어로 번역하고 꼭 필요한 원어만 괄호 병기. 번역이 불확실하면 추측하지 않고 `번역 불확실` 표기.
7. 요약만 저장하지 않습니다. 핵심 주장·근거·적용 조건·한계와 함께, **미검증 주장은 반드시 "미검증"으로** 남깁니다(§3-N).
8. 한 항목에는 하나의 중심 주제만. 유사 주제는 기존 항목에 병합(신규 항목 남발 금지 — GUIDE 문서 위생).

## 승격 항목 구조 (domains ⭐핵심 — ITEM 양식 요약)

```markdown
### <항목명>
- **정의**: 무엇인지 1~2문장.
- **핵심**: 주장·수치·절차 불릿(미검증 주장 명시).
- **근거**: 출처(계정·repo·논문)와 수집 일자.
- **적용**: 어느 프로젝트/작업에 쓰나(`미적용`이면 명시).
```

## 처리 상태 흐름

```text
inbox(수집·자동분류) → 검수 세션 → promoted(domains ⭐ 병합) | hold(원문 확보 후 재판정) | rejected
```

대기열/수집 등록 자체는 승격이 아닙니다. 번역·원문 대조·검증이 끝난 지식만 domains 정본이 됩니다.
