---
type: source
status: archived
updated: 2026-08-09
tags: [aibrain, harness, historical]
---

# 실행형 — Fable/Opus 정밀도 하네스 업그레이드 (역사 기록)

> ⚠️ 현행 정책이 아니다. 당시 적용 내역의 감사 기록이며, 현재 행동·모델·에이전트 계약은 `main/instructions/PRINCIPLES.md`, `main/instructions/PIPELINE.md`, `main/agents/AGENTS.md`만 따른다.

> Fable/Opus에서 이 Claude가 더 정교·정확하게 일하게 하는 업그레이드. 근거 검증(§7-2) 후 적용 완료. (원자료 inbox는 수집 후 은퇴, 지식형 짝은 domains/ai/coding ⭐핵심으로 졸업 — git이 원본 보존.)

## ✅ 2026-07-07 — Fable 종료 대비 기본탑재 (모델중립화, 대표님 지시)

> Fable 서비스 종료(2026-07-07)에 맞춰, Fable급 추론·설계·지휘 품질을 특정 모델이 아닌 **하네스 기본값**으로 이전. "품질은 모델이 아니라 하네스에서"의 집행부 완성.

| 보완/추가 | 내용 | 반영 위치 |
|---|---|---|
| **티어 역할 정의** (보완) | "Fable(최상위)" 모델명 하드코딩 → "최상위 가용 모델"(T1/T2/T3 역할 정의 — 신규 상위 모델 등장 시 지침 수정 없이 자동 승계) | PRINCIPLES §7-0 |
| **티어 공백 절차 보정** (신설) | T1 고난도 × 최상위 모델 부재 시 필수 5보정: ①effort 상향(opus 코딩=xhigh) ②게이트 무생략 ③슬라이스 세분 ④fresh-context 검증 체크포인트 ⑤uncertain 실측 probe | PRINCIPLES §7-0-b |
| **운용블록 상시화** (보완) | anti-overengineering·assessment-not-action·memory 위생(verbatim 3종) — 구 "Fable 사용 시만" 게이트 해제, 전 모델 기본 탑재. progress-audit는 원문 미수록이라 요지만(검수 지적 반영 — 근거 정직화) | PRINCIPLES §7-7③ |
| **reasoning-echo 금지 상시화** (보완) | 내부 추론 재현 요구 금지를 전 모델 상시로(근거=Fable 실측 CONFIRMED, 비용 0·위험 제거) | PRINCIPLES §7-7② |
| **effort-T1 연동** (보완) | T1 판정=§7-7① "복잡 관측"으로 인정 → 고난도만 상향, 비용 우선 원칙 유지 | PRINCIPLES §7-7① |
| **라우팅 지점 전수 동기** (보완) | 설계 티어·검수 상향 문구 모델중립화 + 검수자 주석 갱신 후 전역 재배포 | PIPELINE 2·4단계 · AGENTS §3 · main/agents/{code-reviewer,test-auditor}.md → `~/.claude/agents/` |
| **죽은 명령 정정** (보완) | COMMANDING이 안내하던 `/scope`·`/freeze`(은퇴한 sovereign 잔재, 실존 안 함) → goal-lock SCOPE 필드로 정정 | guide/COMMANDING.md §2 |
| **백과사전 정합** (보완) | Fable 정밀 운용·리터럴 운용블록 항목에 종료 후속 상태 기재 | domains/ai/coding ⭐핵심 |

**검증(§7-2 적대검수 + §7-5 완료게이트)**: 3기 서브에이전트 — Opus 2렌즈 REFUTE(①정합성·미래결합·참조무결 ②과설계·via-negativa·리터럴 부작용) + Sonnet 기계 스윕(잔존 참조·링크 resolve·배포 동기). 결과: **차단급(CRITICAL/S0) 0** · 지적 5건 반영(§7-0-b 라벨 정식 승격[앵커-참조 일치]·effort 어휘 §7-7①과 통일·신규 모델 승계 시 비용 게이트 1줄·progress-audit 근거 정직화·COMMANDING 표현 정밀화) · 기각 2건(비용 폭주·게이트 충돌 가설 — T1 이중 게이팅으로 구조적 억제 확인) · 잔존 Fable 라우팅 지시문 0(역사 기록·근거 인용만 잔존) · SSOT↔`~/.claude/agents` 배포 사본 SHA-256 동일. **잔여 위험**: §7-0-b와 §7-8(둘 다 미커밋 신설)은 반드시 한 커밋으로(부분 커밋 시 dangling 참조) · 라우팅 요지가 5곳에 미러링됨(재변경 시 전수 동기 필요 — §6 일괄 규칙 적용 대상).

## ✅ 적용 완료
| 업그레이드 | 반영 위치 |
|---|---|
| reasoning-echo 금지(재현 요구=Fable silent 강등) | PRINCIPLES §7-7② |
| effort 티어(모델별·비강제·비용 우선) | PRINCIPLES §7-7① |
| 검증된 운용블록 편입(Fable 사용 시) | PRINCIPLES §7-7③ |
| fresh-context 우선 + reviewer-bias + 근거 검증 | PRINCIPLES §7-2 |
| 성공기준 열거 명시 | PRINCIPLES §4.2 |
| fan-out 캡 + lead 컨텍스트 짧게 | AGENTS §3 |
| cross-model 독립성 정직화 + ToB 렌즈 3종(fp_check·variant_analysis·differential) | deep-review.js |
| superpowers v6.1.1 · trailofbits 5 · anthropics 2 | _vendor 설치 |

## 조건부 규칙 (도구·MCP 만들 때 적용, 지금 대상 없음)
- tool 응답 = semantic identifier(`name`, not `uuid`) + actionable error message(올바른 호출형식 제시).
- 커스텀 MCP tool = `outputSchema`/`structuredContent`(prose 아닌 검증된 JSON).

## 검증 로그 (§7-2 근거 검증 — WebFetch 1차출처 대조)
- **CONFIRMED**: reasoning-echo→Opus4.8 강등 · 운용블록 4종 · fresh-context>self-critique · reviewer-bias · max=overthinking. repo: ToB 3종 실존 · superpowers v6.1.1(~245k★) · anthropics/skills(~158k★).
- **정정**: effort 'xhigh 기본'=Opus4.7/4.8 한정, **Fable5=high**. 'N→N체크' 정량=3rd-party 미검증.
