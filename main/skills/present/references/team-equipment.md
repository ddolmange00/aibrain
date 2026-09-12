# present — 서브에이전트·장비 (§5~§6)

> [`../SKILL.md`](../SKILL.md) 의 참조 파일 — 2026-09-13 루트 라우터화로 **원문 그대로 이동**(내용 삭제 0). 새 팁은 이 파일의 해당 절에 머지(중복이면 기존 절 업그레이드·출처 접붙이기). 루트는 판정·절차 골격·포인터만.

## 5. 서브에이전트 — 누구를 부르고, 그 에이전트는 어떻게 움직이나
- **소환**: writer·QA 검수자는 코드화 에이전트가 아니다 — **`general-purpose` 소환에 역할 + `main/agents/AGENTS.md §1 규율·§2 역할` 임베드로 즉석 편성**(§7-1). 흐름: writer(산문 초안) → present 구조화(§0~§3) → pptx 산출(§4) → **시각 QA는 fresh-context 서브에이전트**(생성자는 자기 코드에 눈이 멀어 렌더 이미지를 기대대로 봄 — 렌더 이미지만 주고 결함 열거시키기) → lead 승인.
- **지침**(규율 SSOT = [../../../agents/AGENTS.md](../../../agents/AGENTS.md)): 내용은 검증된 실자료에서만(원칙 A). 외부 공유·발행은 lead 승인 후만.

## 6. 장비 (4분류)
| 분류 | 무엇 | 비고 |
|---|---|---|
| **명령어** | (전용 없음 — 자연어 "PPT/덱/발표자료 만들어줘") · `/dataviz`(내장, 차트 설계 선참조) | |
| **스킬** | **`anthropic-skills:pptx`**(.pptx 생성·검증·시각QA — §4 기본 경로) · [writing-plans](../../writing-plans/SKILL.md)(덱 아웃라인 — 승격판) · `cc-thinking`(first-principles·map-territory) | cc-thinking은 필요분만 `_vendor`에서 복사(구 mattpocock 팩은 로컬 소실 — 2026-08-16) |
| **MCP** | Figma(디자인·슬라이드 목업) · Canva(디자인) · Goodnotes(다이어그램·mermaid) | installed.yaml `mcp:` 절 |
| **CLI** | **Marp**(마크다운→PPTX/PDF·재현·버전관리) · **python-pptx**(데이터→PPTX 프로그램 생성, dataviz 페어링) · **Slidev**(개발자 기술 덱) · AI 초안=**Presenton**(셀프호스트·소유) / Gamma(⚠️export lock) | 도구 갭 SSOT = [domains/create/slides](../../../../domains/create/slides/README.md) |
| **후보(미검증 · 2026-07-22 큐레이션)** | **OfficeDex/VibeOfficing**(자연어→.docx·.pptx·.xlsx를 OOXML로 직접 생성, HTML 중간단계·복붙 없음 — §4 pptx 루프의 대안 후보) · **Eraser AI**(자연어→아키텍처/구조 다이어그램, 텍스트 수정→구현순서까지 · eraser.io) | ⚠️ 좋아요 큐레이션 = 미검증. load-bearing 사용 전 §5.4 Vetting Gate·실물 확인(설치 silent 금지) |
