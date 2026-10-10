---
title: Spec-driven 오픈소스 — OpenSpec·spec-kit A급, BMAD는 패턴만 (2026-08 실측)
summary: 스펙을 SSOT로 두고 AI 에이전트를 구동하는 오픈소스 생태계. 전 후보 gh API 실측(스타·push·라이선스).
tags: [create, product, spec, prd, mvp, growth, metrics, pricing]
status: active
updated: 2026-09-15
related: [README.md]
---

# Spec-driven 오픈소스 — OpenSpec·spec-kit A급, BMAD는 패턴만 (2026-08 실측)

> 장: [create/product — 제품 기획·기능명세·MVP](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 스펙을 SSOT로 두고 AI 에이전트를 구동하는 오픈소스 생태계. 전 후보 gh API 실측(스타·push·라이선스).
- **핵심**:
  - **OpenSpec**(Fission-AI, MIT, ★66k, 현행) = **1순위**. brownfield 명시 설계 · `openspec init`이 **Claude Code 스킬을 직접 생성**(우리 데크와 아키텍처 정합) · 구조 = `openspec/specs/`(현행 진실)+`changes/<id>/{proposal,specs,design,tasks}.md`(델타)→archive 시 specs 자동 갱신(**문서 drift 구조적 차단**) · 스펙 문법 = `### Requirement:` + `#### Scenario: WHEN/THEN` 순수 마크다운 · 워크플로 `/opsx:explore→propose→apply→archive`(선형 단계 강제 없음).
  - **spec-kit**(GitHub 공식, MIT, ★131k, v1.0.0) = 템플릿 수확 1순위. `spec.md` 골격 = User Story P1~P3(각 **Independent Test** 필수)+Edge Cases+FR-NNN+**Success Criteria(측정 가능) 분리**+**`[NEEDS CLARIFICATION]` 인라인 마커 최대 3개**(우선순위 scope>security>UX>tech). 풀 워크플로(`/speckit-specify→plan→tasks→implement→converge`)는 greenfield 편향·무겁다는 실사용 평 — `presets/lean` 또는 템플릿만 채택.
  - **BMAD-METHOD**(MIT, ★52k): 도구 채택은 오버헤드 과다(모듈 6개·이중 런타임·상표 제약). **A급 수확 = 패턴 2개**: ①`.memlog.md` append-only 정본 → `SPEC.md`는 매번 재파생(제자리 편집 대신 로그 파생 = 여러 단계가 임의 순서로 기여해도 merge drift 없음) ②도메인 함의 누락 자동 `open_questions[]` 승격(헬스케어인데 PHI 언급 없음 등 — "플래그만 하고 절대 답을 지어내지 않는다"). SPEC 5필드 커널 = Why/Capabilities/Constraints/**Non-goals**/Success signal.
  - **배제·주의**: AWS Kiro=비공개 IDE(단 `requirements/design/tasks` 3분할+steering 3파일은 업계 표준화 — PRINCIPLES 전역주입으로 이미 보유한 패턴) · task-master=Commons Clause(비OSI)+정체 · Pimzino/claude-code-spec-workflow=1년 방치 · Agent OS=아이디어만(코드→표준 역추출·선택적 표준 주입).
  - 색인: **Engineering4AI/awesome-spec-driven-development**(현행 큐레이션) · **cameronsjo/spec-compare**(도구별 비교 분석, 솔로 권고 verbatim "Start with OpenSpec or Spec-Kit" — 단 BMad 서술 stale 주의).
- **근거**: 전 repo gh API 실측 2026-08-25~26 + 템플릿 파일 직접 디코드(조사 에이전트) — CONFIRMED. **실행 품질은 미측정**(설치 없이 문서 검증만).
- **적용**: 미설치(등록만 — create 도메인 원칙 "설치는 승인 후"). 채택 시 [specify 스킬]이 흡수한 골격(spec-kit 섹션+NEEDS CLARIFICATION 마커)부터 사용, 도구 자체는 프로젝트에서 `openspec init` 승인 후.
