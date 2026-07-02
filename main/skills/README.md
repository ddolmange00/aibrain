# main/skills — 공용 스킬 (단일 카탈로그)

> 재사용 실행법. **핵심 작업방식은 여기 first-class로 보인다**(벤더 raw는 `_vendor/`에 격리, 인덱스 제외 — "있다≠보인다").
> 작업 = 스킬(기계) × `../../domains`(재료). 도구=`../cli`, 에이전트=`../agents`. 기계 색인 = [skills.index.json](skills.index.json).

## 🎯 핵심 작업 스킬 (작업 사이클)
| 스킬 | 무엇 | 언제 |
|---|---|---|
| **[brainstorming](brainstorming/SKILL.md)** | 발상: 겹치지 않는 렌즈로 발산 → 충돌·교배 → 2~3안+추천 → 등급화 → 스펙 | 비자명한 설계/기능 착수 전 |
| **[investigate](investigate/SKILL.md)** (리서치) | 조사: 다출처 fan-out → 정독 → 적대 교차검증 → 인용 종합 | 리서치·자료조사·팩트체크·경쟁조사 |
| **[analyze](analyze/README.md)** | 분석: 스캔→점수화→등급화→등급별 접근 | 종목/후보 점수화·판단 |
| **[write](write/README.md)** | 글쓰기(blog/report) | 블로그·보고서 |
| **[present](present/README.md)** | 발표/덱(PPT) | 슬라이드 |
| **검수(review)** → `../agents/AGENTS.md` §4 + [deep-review.js](../agents/deep-review.js) | 적대 검증 하니스(Attack→Refute→Completeness) | 의미있는 코드/설계 변경 후 |

## 🔧 커스텀 엔지니어링 스킬 (프로젝트서 도출)
| 스킬 | 무엇 |
|---|---|
| **[root-cause-trace](root-cause-trace/SKILL.md)** | 증상 아닌 근본까지 추적하는 디버깅(데이터흐름 역추적+런타임 probe) |
| **[safe-probe](safe-probe/SKILL.md)** | 라이브 상태 오염 없이 진단 probe 실행 |

## 🗄️ 벤더 스킬팩 (`_vendor/`, 인덱스 제외 — 2026-06-26 설치·검증)
> 출처: 트위터 좋아요 A등급. `git clone --depth 1` 후 `.git` 제거하고 배치. 전부 SKILL.md 구조 확인됨. raw는 직접 뒤지지 말 것.

| 팩 | 스킬 수 | 출처 | 비고 |
|---|---:|---|---|
| superpowers | 14 | obra/superpowers (238k★) | 요건→계획→TDD→서브에이전트 자가검토. aibrain 루프와 직접 호환 |
| mattpocock-skills | 35 | mattpocock/skills (146k★) | 현역 엔지니어 .claude 디렉터리 |
| agent-skills | 24 | addyosmani/agent-skills (66k★) | 시니어 작업순서·품질게이트 |
| cc-thinking-skills | 39 | tjboudreaux/cc-thinking-skills | 비판적사고/멘탈모델 프레임워크 |
| yao-meta-skill | 11 | yaojingang/yao-meta-skill | skill 작성용 메타 스킬 |
| sovereign-skills | 12 | AlexZio00/sovereign-skills | goal-lock 등 라이프사이클 스킬 |
| most-capable-agent-system-prompt | 0 | fainir/... | 스킬 아님 — 시스템 프롬프트 1개 + 아키텍처 SVG |

(주식 전용 UZI-Skill은 카드 `domains/invest/stocks/material/UZI-Skill.md`·원본 `sources/archive/UZI-Skill.tar.gz`)
maturity: 설치·구조검증 완료 = **B(사용가능)**. 실제 프로젝트에서 1회 돌려보면 A로 승급.

## 📦 배포 매핑 (어느 스킬이 어디 배포됐나 — 포터빌리티 가시성)
> 대표님 우려: **"CRYPTO에선 쓰는데 타 프로젝트선 못 쓰는 스킬"이 없게 하라.** aibrain = 소스 SSOT.
> 배포 2층: 전역 `~/.claude/skills/`(모든 프로젝트 자동 로드=포터블) vs 프로젝트 `<proj>/.claude/skills/`(그 프로젝트만).

**전역 배포됨(포터블, 28종):** `root-cause-trace`·`safe-probe`(crypto 발원)·`thinking-models`(라우터)·`investigate`·`agent-reach`·`goal-lock`·`scope`·`pre-push`·`session-checkpoint`·`writing-plans`·`test-driven-development`·`systematic-debugging`·`verification-before-completion`·`subagent-driven-development`·`dispatching-parallel-agents` 등.

**프로젝트-국소(⚠️ 포터빌리티 갭):** thinking 원자 12개(`_vendor/cc-thinking-skills`, crypto만 — 전역 `thinking-models` 라우터로 대개 커버) · `observability-and-instrumentation`·`security-and-hardening`·`doubt-driven-development`(`_vendor/agent-skills`, crypto만 — 필요 프로젝트 pull) · `v3-quant-design`(stockbot 도메인특화 — 환류 대상 아님).

**pull 방법:** 전역=`cp -R ~/aibrain/main/skills/<skill> ~/.claude/skills/<skill>`(재사용 잦은 범용만, 컨텍스트 절약) · 국소=`cp -R ~/aibrain/main/skills/_vendor/<팩>/skills/<skill> <proj>/.claude/skills/<skill>`.

## 원칙
- **작업방식은 표면에** — 자주 쓰는 스킬은 벤더에 묻지 말고 여기 first-class(brainstorm/research/review처럼).
- 작업형 스킬은 여기로 수렴(도메인 `skills/`는 주제 고유 앱만). 도입은 8범주 Vetting([../agents/AGENTS.md](../agents/AGENTS.md) §4).
