---
name: present
description: "발표자료/PPT/덱/슬라이드 산출의 정석 — 스토리라인(1슬라이드 1메시지·피라미드)→슬라이드 구조→비주얼. 'PPT 만들어줘/발표자료 짜줘/덱 준비해줘/브리핑 자료' 류 요청이면 이 스킬(산문 부분은 write 상속, 차트는 dataviz 선참조). (aibrain — PPT 양식·발표 팁의 누적 앵커: 새 팁은 이 파일에 절로 머지)"
---

# 발표의 정석 (present) — 이 한 파일이 전부 (누적 앵커)

> 주제 무관 기계 — 도메인이 내용을 공급. 예: `ai/models × present`(AI 트렌드 PPT) · `invest/stocks × analyze × present`(종목 브리핑 덱). 산문 부분은 [write](../write/SKILL.md) 상속.
> **누적 규칙**: "이런 PPT 양식이 좋다더라" 같은 팁이 생기면 **새 파일 만들지 말고 이 파일의 해당 절에 머지**(중복이면 기존 절 업그레이드, 출처 접붙이기).

## 1. 스토리라인 원칙
- **1슬라이드 1메시지** · 피라미드(결론 먼저 → 근거 전개).
- 청중 관점에서 역설계(map-territory): "듣고 나서 무엇을 결정/기억해야 하나"부터.

## 2. 슬라이드 구조·비주얼 (팁이 쌓이는 곳 — 절 단위 누적)
### 양식/템플릿
- (팁 누적 대기 — 좋은 양식 발견 시 이 절에 머지)
### 차트/데이터 표현
- 차트는 `/dataviz` 스킬 선참조(내장). (팁 누적 대기)

## 3. 서브에이전트 — 누구를 부르고, 그 에이전트는 어떻게 움직이나
- **소환**: `writer`(산문 초안) → present 구조화(스토리·비주얼) → lead 승인. 임시 spawn은 프롬프트에 `main/agents/AGENTS.md §1 규율 + §2 역할을 따른다` 임베드.
- **지침**(규율 SSOT = [../../agents/AGENTS.md](../../agents/AGENTS.md)): 내용은 검증된 실자료에서만(원칙 A). 외부 공유·발행은 lead 승인 후만.

## 4. 장비 (4분류)
| 분류 | 무엇 | 비고 |
|---|---|---|
| **명령어** | (전용 없음 — 자연어 "PPT/덱/발표자료 만들어줘") · `/dataviz`(내장, 차트 설계 선참조) | |
| **스킬** | `mattpocock-skills`(writing-beats·teach) · [writing-plans](../writing-plans/SKILL.md)(덱 아웃라인 — 승격판) · `cc-thinking`(first-principles·map-territory) | mattpocock·cc-thinking은 필요분만 `_vendor`에서 복사 |
| **MCP** | Figma(디자인·슬라이드 목업) · Canva(디자인) · Goodnotes(다이어그램·mermaid) | installed.yaml `mcp:` 절 |
| **CLI** | **Marp**(마크다운→PPTX/PDF·재현·버전관리) · **python-pptx**(데이터→PPTX 프로그램 생성, dataviz 페어링) · **Slidev**(개발자 기술 덱) · AI 초안=**Presenton**(셀프호스트·소유) / Gamma(⚠️export lock) | 도구 갭 SSOT = [domains/create/slides](../../../domains/create/slides/README.md) — 언제 뭘·라이선스 |

> **도구 선택**: 빠른 초안·디자인감각=AI(Presenton 우선), 정밀·재현·대량=코드(Marp=텍스트·python-pptx=데이터). AI 후 export/lock 확인. 상세 = [create/slides 큐레이트](../../../domains/create/slides/README.md).
