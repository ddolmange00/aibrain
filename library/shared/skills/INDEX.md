# shared/skills — 승격된 스킬팩 (2026-06-26 설치·검증)

> 출처: 트위터 좋아요 A등급. `git clone --depth 1` 후 `.git` 제거하고 배치. 전부 SKILL.md 구조 확인됨.
> 기계 색인: [skills.index.json](skills.index.json)

| 팩 | 스킬 수 | 출처 | 비고 |
|---|---:|---|---|
| superpowers | 14 | obra/superpowers (238k★) | 요건→계획→TDD→서브에이전트 자가검토. aibrain 루프와 직접 호환 |
| mattpocock-skills | 35 | mattpocock/skills (146k★) | 현역 엔지니어 .claude 디렉터리 |
| agent-skills | 24 | addyosmani/agent-skills (66k★) | 시니어 작업순서·품질게이트 |
| cc-thinking-skills | 39 | tjboudreaux/cc-thinking-skills | 비판적사고/멘탈모델 프레임워크 |
| nvidia-skills | 237 | nvidia/skills | cuda-x 등 NVIDIA 공식(대부분 GPU/플랫폼 특화) |
| yao-meta-skill | 11 | yaojingang/yao-meta-skill | skill 작성용 메타 스킬 |
| sovereign-skills | 12 | AlexZio00/sovereign-skills | goal-lock 등 라이프사이클 스킬 |
| most-capable-agent-system-prompt | 0 | fainir/... | 스킬 아님 — 시스템 프롬프트 1개 + 아키텍처 SVG |

(주식 전용 UZI-Skill은 `domains/invest/stocks/skills/UZI-Skill`로 별도 배치)

## 사용법
- 프로젝트에서 필요한 스킬만 골라 `<project>/.claude/skills/`로 복사하거나 심볼릭. 전역 설치 비권장(컨텍스트 절약 — 좋아요 #19 원칙).
- maturity: 설치·구조검증 완료 = **B(사용가능)**. 실제 프로젝트에서 1회 돌려보면 A로 승급.

## 다음
- superpowers / yao-meta-skill을 aibrain 엔진(LOOP·EVOLUTION)과 비교해 중복/보완 정리.
