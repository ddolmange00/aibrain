---
type: reference
status: active
updated: 2026-10-10
tags: [aibrain, template, item, encyclopedia]
title: 항목 문서 표준 양식 (ITEM)
summary: domains/ 의 항목 문서 1개(= 주제 1개)가 따르는 단일 양식 — frontmatter와 정의·핵심·근거·적용 4절.
---
# 항목 문서 표준 양식 (ITEM)

> 항목 1개 = 문서 1개 = 주제 1개. 장 폴더 안에 `NN-짧은-이름.md`로 둔다. 장 README의 목차는 생성기가 이 문서의 `title`·`summary`로 만든다.
> 구조 규칙 정본 = [KNOWLEDGE_FORMAT](../../main/instructions/KNOWLEDGE_FORMAT.md). 이 양식을 못 채우면(정의·근거 없음) 아직 항목이 아니라 `sources/` 원천이다.

## 양식

```markdown
---
title: <항목명>
summary: <1줄 — 이게 무엇이고 왜 보는가>
tags: [<주제>, <세부>]
status: active
updated: YYYY-MM-DD
skills: [<관련 스킬 id>]      # 선택
related: [../다른장/NN-문서.md] # 선택
---
# <항목명>

- **정의**: 한 문장 — 이게 무엇인가.
- **핵심**: 2~4 bullet — 왜 중요 / 어떻게 씀 / 함정·base-rate. 미검증 주장은 "미검증".
- **근거**: 출처 링크 또는 @핸들 + 수집 일자 + 등급 `P1~P4`(등급 = [investigate procedure.md §6-1](../../main/skills/investigate/references/procedure.md)).
- **적용**: `[프로젝트:파일]` 실적용 위치 또는 `미적용`.
```

빈칸은 남기지 않는다. 모르면 "미확인". 같은 주제가 이미 있으면 새 문서를 만들지 말고 그 문서에 누적한다.

## 승격 기준

도구·데이터·레포·방법론은 항목으로 만든다. 인용·티저·미검증 수익 주장은 항목으로 만들지 않는다(원천 보관만).

## 아이디어 수명주기

아이디어의 진행은 frontmatter `stage`로 적는다(`status`는 문서 상태 전용). `idea`(ideas/ 전문·미적용) · `applied`(projects/ 전문 + 적용사항, ideas엔 stub 1줄) · `rejected`(stub + 사유) · `superseded`(상위 항목 링크). 전이 규칙 = [guide/GUIDE.md](../../guide/GUIDE.md) §5.
