# 3-final · 실행형 — Fable/Opus 정밀도 하네스 업그레이드 (완료)

> Fable/Opus에서 이 Claude가 더 정교·정확하게 일하게 하는 업그레이드. 근거 검증(§7-2) 후 적용 완료. 원자료 = [1-raw](../../1-raw/2026-07-03_fable-precision-upgrades.md).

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

## A — 조건부 규칙 (도구·MCP 만들 때 적용, 지금 대상 없음)
- tool 응답 = semantic identifier(`name`, not `uuid`) + actionable error message(올바른 호출형식 제시).
- 커스텀 MCP tool = `outputSchema`/`structuredContent`(prose 아닌 검증된 JSON).

## 검증 로그 (§7-2 근거 검증 — WebFetch 1차출처 대조)
- **CONFIRMED**: reasoning-echo→Opus4.8 강등 · 운용블록 4종 · fresh-context>self-critique · reviewer-bias · max=overthinking. repo: ToB 3종 실존 · superpowers v6.1.1(~245k★) · anthropics/skills(~158k★).
- **정정**: effort 'xhigh 기본'=Opus4.7/4.8 한정, **Fable5=high**. 'N→N체크' 정량=3rd-party 미검증.
