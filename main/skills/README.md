# main/skills — 핵심 명령어·스킬 데크 (단일 카탈로그)

> **aibrain = 창고.** 자동 로드는 규범([PRINCIPLES](../instructions/PRINCIPLES.md))뿐 — 나머지 스킬은 **전역 배포분은 `/트리거`로 바로**, 아닌 건 **복사해** 쓴다.
> 이 파일 하나가 "핵심 작업 무브가 뭐고, 지금 어떻게 부르며, 어디서 벼리나"의 전부. doctor가 이 파일을 스킬 카탈로그로 읽는다.

## 🎯 핵심 6 무브 — 지금 쓰는 법 (계속 벼리는 대상)
> **헷갈림의 정체:** 이 6개는 서로 다른 물건이다 — **스킬**(`/name`) · **내장명령**(Anthropic 제공) · **에이전트**(소환) · **지침 흐름**(항상 켜짐). 트리거만 외우면 된다. 발전은 새 스킬을 늘리는 게 아니라 이 6개를 깊게 만드는 것.

| 무브                | 지금 쓰는 트리거                                                                                           | 정체                      | 벼리는 곳(SSOT)                                             |
| ----------------- | --------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------- |
| **research** 조사   | `/investigate`                                                                                      | 스킬 · 전역 배포됨             | [investigate/SKILL.md](investigate/SKILL.md)            |
| **brainstorm** 발상 | `/brainstorming`                                                                                    | 스킬 · 전역 배포됨(2026-07-03) | [brainstorming/SKILL.md](brainstorming/SKILL.md)        |
| **coding** 구현     | PIPELINE 흐름 + `/test-driven-development` · `/systematic-debugging` · `/root-cause-trace`            | 지침 + 스킬 조합              | [instructions/PIPELINE.md](../instructions/PIPELINE.md) |
| **검수** review     | `/code-review`(내장) · 깊은 적대검수 = `code-reviewer` 에이전트 소환 / [deep-review.js](../agents/deep-review.js) | 내장명령 + 에이전트             | [agents/AGENTS.md](../agents/AGENTS.md) §4              |
| **goal** 목표고정     | `/goal-lock`                                                                                        | 스킬 · 전역 배포됨             | `~/.claude/skills/goal-lock`                            |
| **loop** 반복       | `/loop`                                                                                             | Anthropic 내장            | (Anthropic 소유 — 편입만)                                    |
|                   |                                                                                                     |                         |                                                         |

## 🧭 skill vs command vs agent — 한눈에 (혼란 제거)
- **스킬** = `/이름`으로 부르는 절차 팩. 전역 배포분(`~/.claude/skills`)은 어느 프로젝트서든, aibrain의 나머지는 **복사해** 쓴다.
- **내장명령** = Anthropic이 준 `/loop`·`/code-review`·`/verify` 등. aibrain가 못 바꾼다 — 데크에 **편입만** 하고 재구현하지 않는다.
- **에이전트** = `Agent`로 소환하는 독립 일꾼(`code-reviewer`·`researcher`·`test-auditor`, 전역). 검수·조사 하네스의 실체.
- **지침** = 자동 로드되는 규범(PRINCIPLES·PIPELINE). "무브"가 아니라 **항상 켜진 배경**.

## 2군 — 산출물 스킬 (도메인 작업용, 필요할 때 복사)
| 스킬 | 무엇 | 상태 |
|---|---|---|
| [analyze](analyze/README.md) | 스캔 → 점수화 → 등급화 → 등급별 접근 | 복사(전역 미배포) |
| [write](write/README.md) | 블로그/보고서 | 복사 |
| [present](present/README.md) | 슬라이드/덱 | 복사 |

## 커스텀 엔지니어링 (crypto 발원, 전역 배포됨)
- **[root-cause-trace](root-cause-trace/SKILL.md)** — 증상 아닌 근본까지 데이터흐름 역추적 · **[safe-probe](safe-probe/SKILL.md)** — 라이브 상태 오염 없이 진단 probe

## 🗄️ 참고 창고 `_vendor/` (인덱스 제외 — 뒤지지 말고 필요분만 복사)
> 스킬팩(2026-06-26 초기 설치·구조검증, 2026-07-03 3팩 추가). raw는 직접 안 뒤진다 — 위 6무브로 대개 커버되고, 없을 때만 해당 팩에서 스킬 하나를 복사한다.

| 팩 | 수 | 쓸모 |
|---|---:|---|
| `superpowers` | 14 | 요건→계획→TDD→서브에이전트 자가검토(v6.1.1, 2단계 리뷰[스펙→품질]) |
| `mattpocock-skills` | 35 | 현역 엔지니어 .claude 디렉터리 |
| `agent-skills` | 24 | 시니어 작업순서·품질게이트 |
| `cc-thinking-skills` | 39 | 사고 프레임워크 원자(전역 `thinking-models` 라우터가 대개 커버) |
| `trailofbits-skills` | 7 | 검수 렌즈(2026-07-03 선별): fp-check·variant-analysis·differential-review·audit-context-building·static-analysis(codeql/semgrep/sarif) — deep-review.js 후보 |
| `anthropics-skills` | 2 | Anthropic 공식(2026-07-03 선별): skill-creator(SKILL.md 정본 생성)·mcp-builder |
| `yao-meta-skill` | 11 | 스킬 작성용 메타 스킬 |
| `sovereign-skills` | 12 | goal-lock 등 라이프사이클 스킬 |
| `most-capable-agent-system-prompt` | 0 | 스킬 아님 — 시스템 프롬프트 1개 |

## 원칙
- **핵심 무브는 표면에 first-class** — `_vendor`에 묻지 않는다("있다≠보인다"). 새 스킬을 늘리기보다 6무브를 심화한다.
- **작업형 스킬은 여기로 수렴** — 도메인 `skills/`는 주제 고유 앱만. 도입은 8범주 Vetting([../agents/AGENTS.md](../agents/AGENTS.md) §4).
