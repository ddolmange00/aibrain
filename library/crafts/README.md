# crafts — 작업형(산출물) 축

> **크래프트 = "기계".** 재사용되는 실행법(명령어·프롬프트·서브에이전트 작업방식·전용 팀)을 담는다. **주제 무관.**
> 도메인(`../domains/` = "재료": 주제 지식·아이디어)과 **직교**한다. 작업 = **크래프트(기계) × 도메인(재료)**.
> 예: `crypto × analyze`(코인 종목 스캔) · `stocks × analyze × write/blog`(주식분석 블로그) · `ai-models × present`(AI 트렌드 PPT).

## 왜 도메인과 분리하나
실행법을 도메인마다 복붙하면 파일이 비대해지고 중복이 쌓인다(점수화→등급화가 stocks·crypto에 각자 있었던 문제). 실행법은 **여기 한 번**, 도메인은 그 기계에 먹일 **재료(입력·판단기준)**만 얇게 유지.

## 크래프트 목록 (동사형)
| 크래프트 | 무엇 | 산출물 |
|---|---|---|
| **[analyze](analyze/README.md)** | 스캔→점수화→등급화→등급별 접근 | 등급표·판단 |
| **[write](write/README.md)** | 글쓰기 공통 위 포맷별(blog/report) | 블로그·보고서 |
| **[present](present/README.md)** | 스토리라인→슬라이드→비주얼 | PPT/덱 |

## 각 크래프트 구성 (도메인 팩과 대칭)
- `README.md` — 정의·범위
- `PIPELINE.md` — 이 작업형 고유 처리 흐름(있으면 SSOT)
- `instructions/` — 지침(프롬프트·서브에이전트 작업방식)
- `skills/ROUTING.md` — **이 작업형 실행 스킬의 단일 집**(작업형 스킬은 도메인이 아니라 여기로 수렴)
- `playbooks/` — 상황별 레시피
- `resources/` — 자료·템플릿

## 스킬 단일 집 원칙 (sprawl 억제)
작업형(글쓰기·분석·발표) 스킬은 **crafts/<c>/skills/ROUTING.md 로 수렴**한다. 도메인 `skills/ROUTING.md`는
그 주제 **고유 앱·스킬**(예: `invest/stocks`의 UZI-Skill)만 남기고, 작업형 스킬은 여기 참조.
탐색은 여전히 `../INDEX.md` + `../_registry/`(큐레이트)로. "있다 ≠ 보인다."
