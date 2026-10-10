---
title: LLM 출력 계약 (LLM=advisor, 결정권자 아님 — 라이브 검증됨)
summary: LLM이 실세계 행동(주문·배포·삭제 등)에 관여하는 시스템에서, 모델 출력을 제안(advice)으로만 받고 실행권은 결정론적 코드가 쥐는 계약. 프롬프트가 아니라 파서·enum·게이트가 강제한다.
tags: [ai-agents]
status: active
updated: 2026-09-15
related: [README.md]
---

# LLM 출력 계약 (LLM=advisor, 결정권자 아님 — 라이브 검증됨)

> 장: [ai/agents — AI 에이전트·루프·오케스트레이션](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: LLM이 실세계 행동(주문·배포·삭제 등)에 관여하는 시스템에서, 모델 출력을 **제안(advice)으로만 받고 실행권은 결정론적 코드가 쥐는** 계약. 프롬프트가 아니라 파서·enum·게이트가 강제한다.
- **핵심**:
  - **명시 스키마 파싱** — 자유 텍스트를 읽지 않는다. 출력은 선언된 스키마로만 파싱한다.
  - **허용 action은 enum으로 고정** — 모델이 고를 수 있는 행동은 기존 열거형 안에서만(예: `HOLD`·`TIGHTEN`·`PARTIAL_EXIT`·`FULL_EXIT` 류). **새 action 이름·새 임계값·새 티어 규칙을 모델이 발명하지 못한다.**
  - **거부 조건 6종 → 결정론적 fallback** — 미등록 action · malformed JSON · confidence 누락 · **stale context** · 범위 밖 파라미터 · 스키마 위반이면 **거부하고 규칙 기반 기본 동작으로 전환**(모델 실패 = `None` → deterministic rules). 조용히 통과시키거나 재시도로 때우지 않는다.
  - **임계값·정책값은 설정에서** — confidence floor·티어 정책을 코드 하드코딩 추측값이 아니라 활성 정책/설정 파일에서 읽는다.
  - **안전 파이프라인 불변** — 어떤 provider(로컬·클라우드·모델 교체)든 제안은 `파싱 → sanitize → 실행기 → 리스크 게이트 → kill switch → dry-run`을 **전부** 통과. provider 교체가 파이프라인 우회 사유가 되지 않는다.
  - **로깅 경계** — 프롬프트·응답은 리뷰용으로 남기되 **시크릿·API 키·계정 식별자·private token은 절대 로깅 금지**. 외부 provider로 전송도 금지(키는 env에서 읽기만).
  - **출력 형식은 프롬프트가 아니라 강제 Function Call로 받는다** — 프롬프트로 JSON을 요구하면 모델이 일반 문장을 돌려주고 파서가 실패한다(실측: HCX-005 최종 응답이 JSON 키 0개의 93자 문장, 같은 모델 조합에서 `response_format=json_schema`는 HTTP 400). 해법 = 출력 전용 private tool(예: `submit_grounded_answer(answer, citation_ids)`) 1개를 `tool_choice`로 강제하고 `citation_ids`의 enum을 **이번 요청의 근거 ID로 제한** → 존재하지 않는 인용이 schema 단계에서 불가능해진다. 문서번호 같은 식별자는 모델이 쓰지 않고 backend가 ID와 결합해 렌더링하며, 모델이 본문에 식별자를 직접 쓰면 결과를 폐기한다.
  - **실패 로그는 content-free + 단계 분리** — provider·검증 실패 시 `error_stage`·`error_type`·`error_code`·`http_status`만 남기고 질문·도구 결과·원문 응답은 넣지 않는다. 요청·파싱·검증을 한 try/except로 뭉치면 어느 단계가 실패했는지 보이지 않아 오진한다(실사고: 출력 형식 실패가 "근거 유실"처럼 보였다).
- **근거**: A급 — origin=project:crypto 운영 규율 SSOT(LLM 포지션관리 계약 + provider 무관 안전 파이프라인 명세, 검증 매트릭스에 5케이스 테스트 의무). 규율 문서로 확인했고 **코드 배선 실물 대조는 이 세션 범위 밖**. 원리 정합 = 자가치유 5원칙 ②"kill switch는 프롬프트가 아니라 코드에"(위 트레이딩 항목). 강제 Function Call transport·content-free 로그 = project:미래에셋AI공모전 HCX Function Calling v1.1 장애 분석(2026-08-25, 로컬 재현 실측 — 설계 문서 `docs/superpowers/specs/2026-08-23-hcx-function-calling-design.md`).
- **적용**: LLM이 부작용 있는 행동을 제안하는 모든 시스템. 검증 매트릭스에 **malformed / unknown action / low confidence / stale context / 범위 밖 값** 5케이스 테스트를 상시 포함(회귀 감지 지점이 여기다).
