# main/skills — 공용 스킬 (표면 색인)

> 재사용 실행법. **핵심 작업방식은 여기 first-class로 보인다**(벤더 raw는 `_vendor/`에 격리, 인덱스 제외 — "있다≠보인다").
> 작업 = 스킬(기계) × `../../domains`(재료). 도구=`../cli`, 에이전트=`../agents`.

## 🎯 핵심 작업 스킬 (작업 사이클)
| 스킬 | 무엇 | 언제 |
|---|---|---|
| **[brainstorming](brainstorming/SKILL.md)** | 발상: 겹치지 않는 렌즈로 발산 → 충돌·교배 → 2~3안+추천 → 등급화 → 스펙 | 비자명한 설계/기능 착수 전 |
| **[investigate](investigate/SKILL.md)** (리서치) | 조사: 다출처 fan-out → 정독 → 적대 교차검증 → 인용 종합 | 리서치·자료조사·팩트체크·경쟁조사 |
| **[analyze](analyze/README.md)** | 분석: 스캔→점수화→등급화→등급별 접근 | 종목/후보 점수화·판단 |
| **[write](write/README.md)** | 글쓰기(blog/report) | 블로그·보고서 |
| **[present](present/README.md)** | 발표/덱(PPT) | 슬라이드 |
| **검수(review)** → `../agents/REVIEW.md` + [deep-review.js](../agents/deep-review.js) | 적대 검증 하니스(Attack→Refute→Completeness) | 의미있는 코드/설계 변경 후 |

## 🔧 커스텀 엔지니어링 스킬 (프로젝트서 도출)
| 스킬 | 무엇 |
|---|---|
| **[root-cause-trace](root-cause-trace/SKILL.md)** | 증상 아닌 근본까지 추적하는 디버깅(데이터흐름 역추적+런타임 probe) |
| **[safe-probe](safe-probe/SKILL.md)** | 라이브 상태 오염 없이 진단 probe 실행 |

## 🗄️ 벤더 스킬 (`_vendor/`, 인덱스 제외)
superpowers · agent-skills · cc-thinking-skills(thinking-models) · mattpocock · sovereign · nvidia 등. 큐레이트 표면 = [INDEX.md](INDEX.md). raw는 직접 뒤지지 말 것.

## 원칙
- **작업방식은 표면에** — 자주 쓰는 스킬은 벤더에 묻지 말고 여기 first-class(brainstorm/research/review처럼).
- 작업형 스킬은 여기로 수렴(도메인 `skills/`는 주제 고유 앱만). 도입은 8범주 Vetting(../agents/REVIEW §8).
