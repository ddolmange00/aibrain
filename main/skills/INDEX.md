# main/skills — 승격된 스킬팩 (2026-06-26 설치·검증)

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

(주식 전용 UZI-Skill은 카드 `domains/invest/stocks/material/UZI-Skill.md`·원본 `sources/archive/UZI-Skill.tar.gz`)

## 사용법
- 프로젝트에서 필요한 스킬만 골라 `<project>/.claude/skills/`로 복사하거나 심볼릭. 전역 설치 비권장(컨텍스트 절약 — 좋아요 #19 원칙).
- maturity: 설치·구조검증 완료 = **B(사용가능)**. 실제 프로젝트에서 1회 돌려보면 A로 승급.

## 프로젝트 배포 매핑 (2026-07-02 — 어느 스킬이 어디 배포됐나)

> 대표님 우려: **"CRYPTO에선 쓰는데 타 프로젝트선 못 쓰는 스킬"이 없게 하라.** 이 표가 그 가시성이다.
> 배포 2층: **전역 `~/.claude/skills/`**(모든 프로젝트 자동 로드=포터블) vs **프로젝트 `<proj>/.claude/skills/`**(그 프로젝트만).
> aibrain = **소스 SSOT**. 새 프로젝트는 이 표 보고 aibrain(`main/skills/` 또는 `_vendor/<팩>`)에서 꺼내 배포한다.

### A. 전역 배포됨 = 이미 포터블 (모든 프로젝트 자동)
`~/.claude/skills/` 상주 → 어느 프로젝트서든 소환 가능. 대표적:
`root-cause-trace`·`safe-probe`(crypto 발원)·`thinking-models`(라우터)·`investigate`·`agent-reach`·`goal-lock`·`scope`·`pre-push`·`session-checkpoint`·`writing-plans`·`test-driven-development`·`systematic-debugging`·`verification-before-completion`·`subagent-driven-development`·`dispatching-parallel-agents` 등 28종.

### B. 프로젝트-국소 = 아직 그 프로젝트만 (⚠️ 포터빌리티 갭)
| 스킬 | aibrain 소스 | crypto | stockbot_v3 | 조치 |
|---|---|---|---|---|
| `thinking-bayesian`·`probabilistic`·`margin-of-safety`·`via-negativa`·`reversibility`·`opportunity-cost`·`debiasing`·`systems`·`feedback-loops`·`second-order`·`ooda`·`model-router` (12 원자) | `_vendor/cc-thinking-skills` | ✅ `.claude/skills/` | ❌ | **전역 `thinking-models` 라우터로 커버되나, 원자 12개는 crypto 국소.** 타 프로젝트는 라우터(전역)만으로 충분 or 필요 원자만 pull |
| `observability-and-instrumentation` | `_vendor/agent-skills` | ✅ | ❌ | 프로덕션 있는 프로젝트면 pull 권장 |
| `security-and-hardening` | `_vendor/agent-skills` | ✅ | ❌ | 외부입력·시크릿 다루면 pull 권장 |
| `doubt-driven-development` | `_vendor/agent-skills` | ✅ | ❌ | 고위험 검수 필요 프로젝트 pull 권장 |
| `brainstorming` | `main/skills/brainstorming`(설계단계) | ❌ | ✅ | crypto도 설계단계 pull 여지 |
| `v3-quant-design` | (stockbot 도메인특화) | ❌ | ✅ | 도메인 고유 — 환류 대상 아님 |

### C. 배포 방법 (pull)
```
# 전역(모든 프로젝트): 재사용 잦은 범용 스킬만 (컨텍스트 절약)
cp -R ~/aibrain/main/skills/<skill>  ~/.claude/skills/<skill>
# 프로젝트 국소: 그 프로젝트만 필요
cp -R ~/aibrain/main/skills/_vendor/<팩>/skills/<skill>  <proj>/.claude/skills/<skill>
```
> 원칙(좋아요 #19): 전역 상주는 **재사용 잦은 것만**(컨텍스트 절약). 나머지는 프로젝트 국소 pull.

## 다음
- superpowers / yao-meta-skill을 aibrain 엔진(LOOP·EVOLUTION)과 비교해 중복/보완 정리.
- (검토) crypto 국소 thinking 원자 12개 중 범용성 높은 것 전역 승격 여부.
