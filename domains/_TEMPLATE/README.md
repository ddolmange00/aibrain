---
type: domain
status: active
updated: 2026-07-03
tags: [aibrain, domain, template]
parent: domains
---
# <카테고리명> — 핵심 정보·아이디어 (백과사전 표지)

> 한 줄 정의 + 이 카테고리의 핵심 항목 요약. 새 도메인 = 이 폴더(`_TEMPLATE/`)를 복사.
> README = 이 카테고리의 **백과사전 표지**(핵심 항목이 여기 모인다). 항목 양식 = [ITEM.md](ITEM.md).

## ⭐ 핵심 (백과사전 항목 — 양식 = [ITEM.md](ITEM.md))
> material에서 A~B급만 여기로 승격. 각 항목은 정의·핵심·근거·적용 4줄.

### <항목 예시>
- **정의**: …
- **핵심**: …
- **근거**: @핸들/링크 (A/B)
- **적용**: `미적용` or `[프로젝트:파일]`

## 3축 (내용 생길 때만 채움 — 빈 폴더 금지)
- `material/` — **원천 착지(raw staging) + 큐레이션 로그**: 좋아요 분류본·벤더 앱 등 1차 자료. 여기서 A~B만 위 핵심으로 승격.
- `ideas/` — **미적용 아이디어**: 이 지식을 프로젝트에 어떻게 쓸지(설계 노트). **적용되면 projects/로 압축 이동**(여기엔 stub 1줄).
- `projects/` — **적용사례(case)**: 실제 프로젝트에 적용된 아키텍처·결정·핵심사항. idea축이 아니라 "실제 적용" 축.
- `README.md`(이 파일) — 핵심 항목 표지.

> 부모로 묶기: 형제 카테고리 2개 이상이 상위주제 공유하면 부모 폴더로(예: invest/{stocks,crypto}).
> 실행법·스킬은 여기가 아니라 `main/`(통합 메인 키트). 생성 규칙 = `guide/GUIDE.md` §1. idea→case 전이 = `guide/GUIDE.md` §5.
