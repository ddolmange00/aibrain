# 2-selected · 실행형 — aibrain 하네스 업그레이드 (A/B 선별)

> [1-raw](../../1-raw/2026-07-03_fable-precision-upgrades.md)에서 aibrain에 **실제 적용 가능한 것**만. 실행형=구현 계획(3-final에서 종결). C·미검증 매트릭스 버전주장 제외.

## A급 (즉시 적용, 소유자산/공식근거)
- **A1. Fable/Opus 운용 블록(리터럴 스니펫)** — Anthropic이 측정한 프롬프트 텍스트 4종을 PRINCIPLES §7에 리터럴로 편입(패러프레이즈 말고): 진척 tool-result 대조(#진척) · anti-overengineering 가드 · assessment-not-action(패턴매치≠근본원인) · reviewer-bias 캐비엇.
- **A2. reasoning-echo 위험 감사** — §7-1 skeleton-first·show-work 게이트가 "추론을 텍스트로 재현"을 요구 → Fable서 reasoning_extraction 거부→Opus4.8 silent 강등. 게이트를 "구조화 증거/thinking-block 읽기"로 교정. **우선(조용한 회귀)**.
- **A3. effort-티어 라우팅** — §7에 정책 추가: 코딩/agentic→xhigh+큰 max_tokens · 구조화출력→max 회피(overthinking) · shallow는 effort↑(프롬프트 우회 금지).
- **A4. 유휴 ollama를 <indep-model>로 배선** — deep-review.js가 고위험 REFUTE 렌즈 1개를 로컬 ollama로. 검수계약 "no cross-model" 정직성갭 해소. **소유자산 최고레버리지**.
- **A5. Trail of Bits 렌즈** — deep-review.js에 fp-check(finding 주장 전 필수게이트=UNPROVEN cap 강화)·variant-analysis(같은버그류 전수=원칙11)·differential-review(diff+git-history=원칙4).
- **A6. superpowers 6.x 재풀** — 벤더본 stale, 6.x=리뷰 2× 빠름/-50% 토큰+2단계(스펙→품질).
- **A7. anthropics/skills skill-creator** — self-improve §5.2 스킬자작의 정본 생성기.
- **A8. acceptance-criteria 체크리스트** — goal-contract 완료조건 → 첫 턴에 번호매긴 acceptance criteria N개(최상위모델은 리터럴로 N개 체크).

## B급 (선택 적용, delta만)
- **B1. context 길이 임계** — §7에 "정밀단계 전 working context <50% 유지"(길이 자체가 실패축, Chroma). 현 "bloat 금지"보다 강한 규칙.
- **B2. effort-scaling 표** — AGENTS §3에 콜예산 명문화(simple=1/3-10, 비교=2-4/10-15, 복잡=10+; 멀티는 tightly-coupled 코딩서 해로움).
- **B3. Prompt-tier hook 중간단** — shell 게이트 ↔ full deep-review 사이 LLM 보안/시크릿 스캔 단(<100ms·fail-open).
- **B4. MCP outputSchema** — 커스텀 MCP/래퍼에 outputSchema 요구 → deep-review가 prose 아닌 JSON 기계검증.
- **B5. tool-design 규칙** — 자작 tool은 semantic identifier(name, not uuid) + actionable error message(올바른 호출형식 제시).
- **B6. memory 위생 규칙** — 파일당 교훈1·틀리면 삭제·repo가 기록한 건 저장금지·중복말고 갱신(현 append 루프 강화). (aibrain memory가 이미 대부분 준수 — 확인)
- **B7. De-Hallucinator 심볼인덱스** — 비stdlib 심볼은 쓰기 전 인덱스/grep 확인(원칙A의 tooling화). Claude Code code-intelligence plugin과 정합.
- **B8. Claude Code 기능(재확인 후)** — plan mode 기본화·path-scoped rules·subagent model override. 단 매트릭스 버전주장 실문서 확인 후.
