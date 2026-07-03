# 3-final · 실행형 — aibrain 정밀도 하네스 업그레이드 (구현 계획)

> 최종 산출물(sources에서 종결). Fable/Opus에서 이 Claude가 더 정교·정확하게 일하게 하는 **적용 대상·방법·효과**. 레버리지 순. 근거 = [1-raw](../../1-raw/2026-07-03_fable-precision-upgrades.md).

## Tier 1 — 지금 바로 (소유자산·공식측정, 고레버리지)

| # | 업그레이드 | 대상 파일 | 무엇을 어떻게 | 효과 |
|---|---|---|---|---|
| 1 | **reasoning-echo 위험 감사** | `PRINCIPLES.md §7-1`, `AGENTS.md` 게이트 프롬프트 | "추론을 텍스트로 재현/설명하라"류 문구 grep → "구조화 증거·thinking-block로 제시"로 교정 | Fable서 reasoning_extraction 거부→Opus4.8 **silent 강등** 방지. **최우선(조용한 회귀)** |
| 2 | **Fable/Opus 운용 블록** | `PRINCIPLES.md §7`(신설 소절) | Anthropic 측정 리터럴 4종 편입: ①진척=tool-result 대조 ②anti-overengineering 가드 ③assessment-not-action(패턴매치≠근본원인) ④reviewer-bias 캐비엇 | 원칙(§7-5·5·6·7-2)의 **실행 텍스트화** — 측정상 verbatim이 작동 |
| 3 | **effort-티어 라우팅** | `PRINCIPLES.md §7`(신규 정책) | **모델별**: Opus4.7/4.8→코딩 xhigh 기본 · **Fable5→high 기본**(xhigh 최고난도) · 구조화출력→max 회피 · shallow→effort↑ · 큰 max_tokens | 모델 티어 동작을 config 노브에 매핑 |
| 4 | **유휴 ollama → `<indep-model>` 배선** | `main/agents/deep-review.js` | 고위험 변경 시 REFUTE 렌즈 1개를 `ollama run qwen2.5-coder:7b`로 라우팅 | 검수계약 "no cross-model" **정직성 갭 해소**. 소유자산, 7B=추론다양성(권위 아님) |
| 5 | **reviewer-bias 캘리브레이션** | `AGENTS.md §4` 검수 프롬프트 | 리뷰어에 "correctness·명시요구 영향만 flag, 나머지 optional" 추가 | S0-S3가 놓친 **over-engineering 유발 방지** |

## Tier 2 — 스킬/렌즈 도입 (Vetting §4 통과 후, 개별 pin)

| # | 업그레이드 | 대상 | 무엇 | 효과 |
|---|---|---|---|---|
| 6 | **Trail of Bits 렌즈 3종** | `deep-review.js` 렌즈 | fp-check(주장 전 필수게이트)·variant-analysis(같은버그류 전수)·differential-review(diff+git-history) | UNPROVEN cap 강화·원칙11 전수·원칙4 정합. 개별 pin(wholesale 금지) |
| 7 | **superpowers 6.x 재풀** | `main/skills/_vendor/superpowers` | stale(Jun-26)→6.1.1, 2단계 리뷰(스펙→품질) | 리뷰 ~2× 빠름/-50% 토큰 |
| 8 | **anthropics/skills skill-creator** | 벤더 추가 | SKILL.md 정본 생성기 | self-improve §5.2 스킬자작 표준화 |
| 9 | **성공기준 명시** | `PRINCIPLES.md §4` 목표계약 | 완료조건→결과+성공기준 명시(리터럴 지시이행) | 최상위모델이 기준대로 이행 ('N→N체크' 정량은 3rd-party·미검증) |

## Tier 3 — 선택 delta (필요 시)
- context 길이 임계: §7에 "정밀단계 전 working context <50%"(길이 자체 실패축).
- AGENTS §3에 effort-scaling 콜예산 표(멀티는 tightly-coupled 코딩서 해로움 명시).
- 자작 tool 규칙: semantic identifier + actionable error message.
- Prompt-tier hook 중간단 · MCP outputSchema · De-Hallucinator 심볼인덱스.
- Claude Code 기능(plan mode 기본화·path-scoped rules): **매트릭스 버전주장 실문서 재확인 후**.

## 경계
- 이 파일은 **계획**. 실제 `PRINCIPLES/AGENTS/deep-review.js` 수정은 대표님 승인·별 세션(§7 게이트·백업 후). 스킬 도입은 8범주 Vetting.

## 검증 로그 (2026-07-03 · PRINCIPLES §7-2 근거 검증)
- **1차출처 verbatim CONFIRMED**: reasoning-echo→Opus4.8 강등 · anti-overengineering·assessment-not-action·progress-audit·memory-hygiene 리터럴 블록 · fresh-context verifier>self-critique · reviewer-bias 캐비엇 · max=overthinking·shallow→effort↑ (Anthropic prompting-claude-fable-5·effort·best-practices, WebFetch 대조). repo: ToB fp-check·variant-analysis·differential-review **실존** · superpowers v6.1.1(~245k★) · anthropics/skills(~158k★).
- **정정(검증이 잡음)**: ①effort 'xhigh 기본'은 Opus4.7/4.8 한정 — **Fable5 기본=high**(이 세션 대상 모델!). ②'12 criteria→12체크' 정량은 3rd-party 블로그(1차 미기재) → 강한 지시이행·성공기준 명시까지만 확정.
- **미검증(가산 실패)**: 모델-독립 ollama 채널 2회 타임아웃 → #4(ollama 배선)의 '설계됨·미가동' 전제 재확인, 실배선은 실작업 필요.
- **적용됨(2026-07-03)**: 〔지침〕#1→§7-7② · #2→§7-7③ · #3 effort→§7-7① · #5 reviewer-bias→§7-2 · #9 성공기준→§4.2 · B1 context길이·B2 fan-out캡→AGENTS §3. 〔하네스〕#4 cross-model 정직성→deep-review.js. 〔설치〕superpowers v6.1.1·trailofbits 5·anthropics 2 벤더. **대기**: ToB 렌즈 deep-review 실배선(코드) · B3~B8 툴/인프라(hooks·MCP outputSchema·symbol-index·CC설정 — 별건). B1·B2 구체수치는 미검증→질적만 적용.
