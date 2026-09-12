---
type: domain
status: active
updated: 2026-07-12
tags: [aibrain, domain, create, slides]
parent: create
---
# create/slides — PPT·슬라이드 생성 (도구 갭 채움)

> 스토리라인·구조·발표 원칙은 [present 스킬](../../../main/skills/present/SKILL.md)(SSOT) 상속 — 이 문서는 present §4 "장비" 칸의 **구체 도구 갭**을 채운다. 차트는 dataviz(전역), 디자인 다듬기는 Figma/Canva/Goodnotes 커넥터. 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 코드 기반 — Marp · python-pptx · Slidev (A·무료 MIT)
- **정의**: Marp(마크다운→PDF/PPTX/HTML) · python-pptx(데이터→PPTX 프로그램 생성) · Slidev(개발자 기술 덱, Vue).
- **핵심**: **재현·버전관리·대량 = 코드** · Marp=텍스트 위주 덱(CI·PR 리뷰, `marp deck.md --pptx`) · python-pptx=표·차트 자동 삽입(**dataviz와 페어링**) · Slidev=라이브 코드 워크스루(학습곡선↑) · reveal.js(B, 최대 커스텀·손 많이 감)·Quarto(B, 데이터/논문 덱).
- **근거**: marp.app · python-pptx.readthedocs.io · sli.dev — 현행(MIT).
- **적용**: present §4 CLI 칸에 Marp/python-pptx 등재.

### AI 생성 — Presenton(셀프호스트) vs Gamma (⚠️lock 확인)
- **정의**: 프롬프트→덱 AI. Presenton=셀프호스트(자체 API키 Claude/Ollama, PPTX 편집가능) · Gamma=빠른 웹 덱 SaaS.
- **핵심**: **Presenton 우선**(Apache 2.0·코드소유·export 자유·데이터 프라이빗·Docker) · **Gamma는 export lock 주의**(무료=워터마크·PPTX 유료 $9/mo) · Beautiful.ai(C, 영구무료 없음) · ~~Tome~~(2025-04 슬라이드 종료·제외).
- **근거**: github.com/presenton/presenton · gamma.app — 현행(가격 `변동가능`).
- **적용**: 빠른 예쁜 초안. 급하면 Gamma 초안→수동 정리, 소유 우선이면 Presenton.

### 언제 뭘 (present 스킬 라우팅)
- **정의**: 도구 선택 규칙.
- **핵심**: **빠른 초안·디자인 감각 = AI**(Presenton 우선) · **정밀·재현·버전관리·대량 = 코드**(Marp=텍스트, python-pptx=데이터, Slidev=개발자) · **AI 후 반드시 export/lock 확인** · 차트 많으면 dataviz→python-pptx.
- **근거**: 조사팀 검증(2026-07-12). Slidev 신기능·Gamma 가격은 `unverified`(공식 미대조).
- **적용**: present 스킬 §2·§4에 도구 매핑.

### Office 파일 에이전트 조작 — OfficeCLI (B·로컬 바이너리)
- **정의**: AI 에이전트가 자연어로 Word/Excel/PPT를 read/edit/automate하는 단일 바이너리(Apache-2.0·Office 설치 불요).
- **핵심**: PPT는 present/python-pptx가 이미 커버 → **신규 가치=Word·Excel 조작**(aibrain 미보유 갭). 로컬 파일 직접 편집이라 **실파일 전 백업 필수**(파괴적 동작·Vetting cat③).
- **근거**: github.com/iOfficeAI/OfficeCLI(★18k, 2026 현행 Apache-2.0) · installed.yaml: OfficeCLI(registered).
- **적용**: 등록만(미설치) — 승인 후 설치. present/write 스킬 §4(present/references/pptx-output.md · write/references/readability-visuals.md) 문서·표 장비 갭. (2026-07-17 좋아요 흡수)

## 기존 aibrain 매핑 (중복 회피)
- **present 스킬** = 스토리라인(§1)·구조(§2)·발표 SSOT → 이 도구들이 §4 "CLI(전용 없음)" 갭을 채움(present §4 갱신 완료) · **dataviz** = 차트 입력 공급 · **커넥터**(Figma/Canva/Goodnotes) = 디자인 다듬기 상보 · **artifact-design** = HTML 덱(reveal.js) 웹 배포 시.
