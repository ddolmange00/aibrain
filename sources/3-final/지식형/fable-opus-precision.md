# 3-final · 지식형 — Fable/Opus 정밀 운용 (종합 정리본)

> 최종 종합. 최상위 Claude(Fable5/Opus4.7+)를 더 정교·정확하게 굴리는 **검증된 동작·원리**. 출처=Anthropic 1차문서·통제연구. → `domains/ai/coding ⭐핵심` 졸업 대상.

## 1. 검증(review)은 fresh-context 서브에이전트로
리뷰어가 diff+기준만 보고(추론과정 배제) 자기 기준으로 채점 → **자기비판보다 우수**(Anthropic 측정). 단 "gap 찾으라"는 리뷰어는 건전해도 findings를 만든다 → **correctness·명시요구 영향만 flag**(모두 쫓으면 over-engineering). 종료뿐 아니라 **중간에도** "[X]마다 스펙 대비 서브에이전트 검증".

## 2. effort는 정밀 레버 (프롬프트로 우회 말 것)
**effort는 모델별**: Opus4.7/4.8 = **코딩 xhigh 기본**, **Fable5 = high 기본**(xhigh는 최고난도 워크로드). 공통: max는 구조화출력서 overthinking(이득<비용) · shallow는 프롬프트 우회가 아니라 effort↑(Opus4.7+ 엄격 준수) · xhigh/high엔 큰 max_tokens.

## 3. 최상위모델은 리터럴 — acceptance-criteria가 정밀을 만든다
최상위모델은 지시를 리터럴 해석 → 짧은 브리프 지시로도 스티어된다. Fable5는 단계 아닌 **결과+성공기준**을 명시하면 자체 검증·이행. ("12 criteria→12체크"식 정량 주장은 3rd-party 블로그 출처 — 1차문서 미기재, 미검증. 1차는 '강한 지시이행·성공기준 명시'까지 확정.)

## 4. context는 길이 자체가 실패축 (rot)
완벽 검색·유리한 배치에도 **토큰 증가만으로** 추론 정확도 0.92→0.68(Chroma, 18모델·Claude4 포함). lost-in-middle U자는 context <50% 찰 때만. → "무관한 것 제거"보다 강한 규칙: **정밀단계 전 총길이 최소화**(compact·subagent offload).

## 5. 환각은 grounding으로 (측정된 기법)
- **진척 주장 = tool-result 대조**: 보고 전 각 주장을 세션 tool 결과에 대조, 증거 없으면 "미검증"이라 말한다 → 조작 상태보고 거의 제거(Anthropic 측정).
- **semantic identifier > UUID**: tool 응답에 의미있는 필드(name·file_type) → 검색 환각 유의미 감소.
- **De-Hallucinator**: 없는/변형 API는 유사이름 실심볼 검색→반복 재프롬프트로 방지(read-before-edit의 기계화).

## 6. Fable 특정 위험 — reasoning-echo silent 강등
"내부 추론을 응답 텍스트로 echo/전사/설명하라" 프롬프트는 **reasoning_extraction 거부 → Opus4.8로 조용히 fallback**(최상모델 상실을 모른 채). 구조화 thinking 블록을 읽되, 재현을 요구하지 않는다.

## 7. Anthropic 리터럴 운용 블록 (verbatim이 작동)
- **anti-overengineering**: task 넘는 기능/리팩터/추상 금지, 불가능 시나리오 에러핸들링 금지, 경계에서만 검증.
- **assessment-not-action**: 문제 서술/생각 중이면 산출물=평가(요청 전 수정 금지). state-변경 전 증거가 그 행동을 지지하는지 확인 — **패턴매치 신호 ≠ 근본원인**.
- **memory 위생**: 파일당 교훈1+1줄요약, 정정·확정 둘 다 이유와 함께, repo/history가 기록한 건 저장금지, 중복말고 갱신, 틀리면 삭제.

## 근거
Anthropic: prompting-claude-fable-5 · effort · writing-tools-for-agents · effective-context-engineering · code.claude.com/best-practices · multi-agent-research-system. 연구: Chroma context-rot · De-Hallucinator(arXiv 2401.01701). (등급 A 위주, context-rot·De-Hall=B. ★·aggregator 수치는 미감사.)
