---
name: present
description: "PPT·발표자료·슬라이드 덱이나 제출용 기획서·제안서 문서를 만들 때('PPT 만들어줘/발표자료/덱/브리핑 자료/기획서·제안서 제작'). 덱 종 판정→고스트덱→슬라이드→.pptx 시각 QA. 산문 문체는 write, 차트는 dataviz, .pptx 생성은 anthropic-skills:pptx 연계."
---

# 발표의 정석 (present) — 루트는 라우터, 상세는 references/

> **완료 정의**: 덱 종(발표용/읽기용/기획서) 판정 명시 + 고스트덱 타이틀 테스트 통과 + (.pptx 요청 시) 렌더 시각 QA를 통과한 파일까지. 아웃라인만 요청이면 타이틀 테스트 통과가 완료.

> 주제 무관 기계 — 도메인이 내용을 공급. 예: `ai/models × present`(AI 트렌드 PPT) · `invest/stocks × analyze × present`(종목 브리핑 덱). 산문 부분은 [write](../write/SKILL.md) 상속.
> **누적 규칙(2026-09-13 개정)**: 새 팁은 [references/](references/) 해당 파일의 절에 머지(중복이면 기존 절 업그레이드, 출처 접붙이기). **루트는 판정·절차 골격·포인터만(6KB 상한)** — 관련 없는 절을 강제로 읽히지 않는다.
> **근거 기반**(2026-07-19 다출처 조사): assertion-evidence는 peer-reviewed 실험 계열(회상률 79% vs 69%, p<0.001 = Alley 2006 · 이해도 실험 등 PSU 3편+), 컨설팅 덱 규칙은 독립 출처 5+ 교차 일치. 벤더 블로그 수치는 단일출처 취급.

## 0. 덱 종 판정 (착수 게이트 — 혼합 금지)
슬라이드 만들기 전에 **반드시 먼저 판정**하고 명시한다:

| 종 | 목적 | 텍스트 | 규칙 |
|---|---|---|---|
| **발표용**(presenting) | 발표자가 말로 전달 | 슬라이드당 ~20단어, 키 프레이즈만 | 글랜스 테스트(3초 안에 이해) · 폰트 30pt↑(Kawasaki 10/20/30) |
| **읽기용**(reading deck) | 발표자 없이 standalone (컨설팅 덱·브리핑) | 완결 문장·문단 허용 | "회의실 뒤에서 읽히는" 크기 하한 · 제목만 읽어도 논증 성립 |

**최악의 실패 = 하이브리드**(발표자가 읽는 문단 덱 = slideument). 자료 요청엔 별도 핸드아웃을 만든다. 대표님 요청이 "브리핑 자료/보고 덱"이면 읽기용, "발표할 PPT"면 발표용이 기본.

> **기획서/제안서**(공모·심사·공공기관 제출) = 읽기용의 **근거집약 하위종** — 근거의 완전·정확성이 신뢰를 좌우한다. 인식 즉시 **§4b 기획서 제작 하네스**로 라우팅(1차 출처 전량·실물 자산·수치 적대검증·렌더 육안 QA).

## 절차 골격 — 단계별로 필요한 참조만 읽는다

| 단계 | 요지 | 상세 |
|---|---|---|
| **1 스토리라인** | 청중 역설계·Big Idea 1문장 → 의사결정형=SCQA/피라미드, 설득형=스파크라인 → **고스트덱**(액션타이틀만) + 타이틀 테스트 → 1슬라이드 1메시지 | [deck-craft §1](references/deck-craft.md) |
| **2 슬라이드 구조** | 제목=완결된 주장 문장 · 세로 논리(so-what) · 본문=시각 증거 · Executive Summary 규칙 · 권고=동사구+정량+기한 · 출처 줄 | [deck-craft §2](references/deck-craft.md) |
| **3 비주얼** | Signal-to-Noise · CRAP · 타입스케일/8pt 토큰 · 차트 1개=1메시지 · AI-티 금지 목록 · 디자인시스템 레퍼런스 · 양식 템플릿([assets/deck-template.js](assets/deck-template.js)) | [deck-craft §3](references/deck-craft.md) |
| **4 .pptx 산출** | `anthropic-skills:pptx` → validate → 렌더 → **시각 QA 루프(생략=미완료)** · 산출 경로 표 · 한글 폰트 함정 · 코드 가드 | [pptx-output](references/pptx-output.md) |
| **4b 기획서·제안서** | 정체 판정 → **인테이크 게이트(필요 자산을 대표님께 요청)** → 1차 출처 전량 → 기존 vs 제안 스토리라인 → 실물 자산만 → 코드 빌드 → 렌더 육안 → 수치 적대검증 → 피드백 클래스 전수. **⛔ 추측·축약·placeholder 금지** | [proposal-harness](references/proposal-harness.md) |
| **5·6 팀·장비** | writer → 구조화 → pptx → fresh-context 시각 QA → lead 승인 · 명령어/스킬/MCP/CLI 표 | [team-equipment](references/team-equipment.md) |

**읽기 규칙**: 발표용·읽기용 덱 = deck-craft + pptx-output. 기획서·제안서 = **proposal-harness를 먼저**, 그 위에 deck-craft. 아웃라인·고스트덱만 요청 = deck-craft §1만. 도구 상세·라이선스 = [domains/create/slides](../../../domains/create/slides/README.md).
