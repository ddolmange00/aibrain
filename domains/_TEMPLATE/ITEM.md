---
type: reference
status: active
updated: 2026-07-03
tags: [aibrain, template, item, encyclopedia]
---
# 백과사전 항목 표준 양식 (ITEM)

> domains/ 안 모든 "항목"(리프 README의 핵심 목록, material에서 승격한 지식 1단위)이 따르는 **단일 양식**.
> 목적: 도메인마다 성숙도 편차 없이 같은 형태로 읽히게 — 대표님이 원한 "가독성 좋은 하나의 백과사전".
> 이 양식을 못 채우면(정의·근거 없음) 그건 아직 백과사전 항목이 아니라 material 원천(raw)이다.

## 항목 1개 = 아래 4줄 (빈칸 방치 금지 — 없으면 "미확인")

```markdown
### <항목명>
- **정의**: 한 문장 — 이게 무엇인가.
- **핵심**: 2~4 bullet — 왜 중요 / 어떻게 씀 / 함정·base-rate.
- **근거**: 출처 링크 or @핸들 + **수집 일자 + 등급 `P1~P4`**(등급 정의 = [investigate procedure.md §6-1](../../main/skills/investigate/references/procedure.md)). 인용·티저·미검증 수익주장은 백과사전에 안 남긴다(raw는 원천 archive). 재검증 기한 경과분은 삭제 말고 `stale: <날짜·사유>` 1줄([guide/GUIDE.md](../../guide/GUIDE.md) §6-2).
- **적용**: `[프로젝트:파일]` 실적용 위치 or `미적용`. 적용되면 → projects/ 케이스로 압축 이동(idea축엔 stub 1줄).
```

## 승격 기준
도구·데이터·레포·방법론은 항목화. 인용·티저·미검증 수익주장은 안 함(raw archive만).

## 상태값 (idea→case 전이 — guide/GUIDE.md §5 규칙표)
`idea`(ideas/ 전문·미적용) · `applied`(projects/ 전문+적용사항, ideas엔 stub 1줄) · `rejected`(stub+사유) · `superseded`(상위 항목 링크).
