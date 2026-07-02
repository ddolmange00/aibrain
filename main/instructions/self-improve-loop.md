---
type: instruction
status: active
updated: 2026-07-02
tags: [aibrain, method, self-improve, capability-upgrade]
---

# 자가발전 루프 (/self-improve — 실수·갭을 스스로 메움)

> 지시 없이도 내 실수·갭을 메우고, 전용 스킬·에이전트·도구를 자작·획득해 세션마다 더 유능해진다.
> 한 사이클 **1~3건 전진(폭주 금지) + 검증 + 기록.** (aibrain harvest — CRYPTO `/self-improve` 일반화)

## 0. Bootstrap
자가발전 charter·권한경계 → 미해결 LESSONS(open) → 역량 위시리스트(wanted). 불가침(되돌릴수없는행위/시크릿/파괴적) 숙지.

## 1. Reflect (진단 — 증거와 함께, 추측 금지)
transcript/journal/memory/git log 근거로:
- **실수**: 부작용·오염·회귀·잘못된 단정(오늘 세션 신규 우선)
- **마찰**: 반복 수동작업·우회·재확인(자동화 가능한 것)
- **역량 갭**: 못 했거나 어렵게 우회한 것(도구·스킬·지식 부재)
각 1~3개로 좁힘(재발위험·고가치).

## 2. Triage (분류 → 산출물)
- 규칙/가드 → LESSONS append + 항구적이면 memory/지침 fold
- 반복 워크플로 → **전용 스킬 자작** `main/skills/<name>/SKILL.md` (또는 단발이면 command)
- 역할 갭 → **에이전트 자작** (main/agents 표준 양식: DOCTRINE 참조 + 기준 SSOT 링크)
- 도구 부재 → §4

## 3. Act (자작·검증)
- 산출물을 **실제로 생성**(추상 설명 금지). **즉시 검증**: 스킬/명령=구조 유효+호출 테스트, 코드=pytest/compile/import. 검증 못 하면 "추가됨" 선언 금지(verification-before-completion).

## 4. 도구 획득 (CLI/MCP/커넥터/플러그인)
검색스택(Exa/insane-search/deep-research)·mcp-registry로 후보 발굴 → 위시리스트 등록 → **8범주 Vetting Gate**(REVIEW.md §8).
- 저위험 + Vetting 통과 → 설치 + 통보(standing 승인).
- 보안민감(외부코드 실행·시크릿·광범위 권한) → surface 후 승인 대기(silent 설치 금지). "referenced ≠ installed" 명확히.

## 5. Record (기록·fold)
사이클 결과를 LESSONS(open→folded/done) + 위시리스트에 갱신. 항구 규칙은 지침/memory로 fold(다음 세션 default). 1줄 통보. 막힌 항목은 open 유지(다음 사이클 이어받기).

## 가드
한 사이클 1~3건. 검증 없이 완료선언 금지. 외부코드 설치는 Vetting+승인. 자작물은 git 추적(가역). 가드 약화는 증거+검증 비대칭 원칙.
