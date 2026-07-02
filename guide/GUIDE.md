---
type: instruction
status: active
updated: 2026-07-03
tags: [aibrain, guide, category, contribution, flow, intake]
---
# GUIDE — aibrain 운영 규칙 (카테고리 생성·환류·산출물·자료수집)

> aibrain을 **쓰고 관리하는 방법** 전부를 담은 한 파일. 살아있는 허브(Dataview) = [INDEX.md](INDEX.md), 자산 원장 = [LEDGER.md](LEDGER.md), 새 프로젝트 골격 = `templates/`.

## 1. 새 카테고리 만들기 (CATEGORY_STANDARD)

**0. 먼저: 이게 어느 축인가**(새 폴더 만들기 전 반드시 판정)
| 성격 | 축 | 위치 | 이름 규칙 | 예 |
|---|---|---|---|---|
| 주제 지식·아이디어 | 도메인=재료 | `domains/` | 명사 | invest, ai |
| 재사용 실행법(명령어·프롬프트) | 크래프트=기계 | `main/skills/` | 동사 | analyze, write |
| 읽을거리·흡수 대기 | 원천 | `sources/` | 명사 | reference, twitter |
> 헷갈리면: "산출물을 만드나(craft)? 산출물의 대상 지식인가(domain)? 그냥 읽을 것인가(source)?" 도구(CLI·MCP)는 카테고리가 아니라 `main/installed.yaml` 장비.

**1. 부모로 묶는 기준**: 같은 상위주제를 공유하는 잎이 2개 이상이면 부모 폴더로 묶는다(예: stocks+crypto→`invest/`). 공통 지식은 부모 `COMMON.md`, 고유 지식은 잎.

**2. 표준 슬롯**(양식 = `domains/_TEMPLATE/`): `README.md`(필수) + 내용이 생길 때만 생성 — `material/`(1차 자료) · `ideas/`(프로젝트 적용 아이디어) · `projects/`(정리된 프로젝트 정보). **빈 폴더 금지** — 슬롯은 채울 때 만든다.

**3. 스킬 단일 집**: 작업형 스킬은 `main/skills/<c>/ROUTING.md`로 수렴. 도메인 `skills/`는 주제 고유 앱만.

**4. 등록**: ①도메인 폴더+README 생성 ②분류기 대상이면 `sources/taxonomy.json` 키 확인(불변 — 새 키는 별도 판단).

## 2. 환류 루프 (CONTRIBUTION_LOOP — 프로젝트 → aibrain → 타프로젝트)

양방향 공유뇌의 outbound 절반. 흡수(INGEST: 외부→프로젝트)의 거울상 — 흡수 루프는 [LEDGER.md](LEDGER.md) §3.

**트리거**: 프로젝트에서 스킬·hook·도리·방법론·재사용 패턴을 만들거나 정착시켰을 때 1회 자문 — "이게 다른 프로젝트에서도 유용한가?"
- YES 신호: ①프로젝트 도메인에 논리적으로 안 묶임 ②같은 문제를 다른 레포도 겪음 ③일반화하면 특수 경로/심볼만 떼면 됨.
- NO: 프로젝트 고유 비즈니스 로직·도메인 수식·특정 데이터 스키마 → 프로젝트에 둔다.

**4단계**:
1. **일반화** — 하드코딩 경로·심볼·키·도메인 용어를 placeholder/일반어로. 원본은 프로젝트에 남긴다(SSOT 분리).
2. **배치** — 도메인 무관 → `main/instructions/`(방법론)·`guide/`(운영규칙)·`main/skills/`(스킬)·`main/installed.yaml`(도구). 도메인 특화하나 재사용 → `domains/<domain>/`. frontmatter 필수: `type·status·updated·tags·origin: project:<name>·maturity`.
3. **등재** — [LEDGER.md](LEDGER.md) §1-c에 행 추가(origin=project:X, adopted_by=[원본프로젝트]).
4. **허브 반영** — INDEX.md의 Dataview 뷰가 frontmatter origin 키 기반으로 자동 표시.

**타프로젝트 채택(ADOPT)**: 다른 프로젝트가 꺼내 쓰면 그 프로젝트로 복사/참조 + LEDGER §1-c 해당 행 `adopted_by`에 프로젝트명 추가.

**가드**: 강제 아님(게이트 아님, 자산 완성 시 자문이 도리) · 일반화 안 된 채 올리지 말 것(프로젝트 경로/심볼 박힌 자산=죽은 자산) · sprawl 억제(새 폴더 남발 금지, `main/instructions/`+기존 카테고리 재사용) · maturity 정직하게(1프로젝트만 검증=B, 2+채택=A).

## 3. flow/ 산출물 규약 (FLOW_STANDARD — 계획파일 남발 방지)

프로젝트가 작업 산출물을 **엔진 단위 단일 트리**로 수렴시키는 규약. [main/instructions/PIPELINE.md](../main/instructions/PIPELINE.md) 5단계와 1:1로 잇는다.

```
<project>/flow/
├ 00_OVERVIEW.md                    전체 흐름 지도(엔진 목록·의존)
└ <engine 또는 NN_layer>/           엔진(레이어) 단위
    ├ research.md      [1 자료조사]
    ├ plan.md           [2 설계, placeholder/TBD 금지]
    └ impl-complete.md  [3~5 구현·검수·보완]
```
대규모 엔진은 `research/`·`plan/` 폴더로 확장 가능, 소규모는 파일. 규칙: ①새 분산 계획파일 생성 금지(스펙·조사·완료 기록은 이 트리에만) ②단계=파일 채우기 ③plan.md는 승인/스펙 SSOT(placeholder 금지) ④impl-complete=완료 증거(구현 요지+검수 결과+잔여위험, "선언 아닌 증거") ⑤엔진 경계=하나의 목적(비대하면 분해). 프로젝트 CLAUDE.md/AGENTS에서 이 규약 링크. **aibrain 자체 작업 산출은 `메모/`가 아니라 이 GUIDE.md/PRINCIPLES.md에 직접 fold**(2026-07-03부터 — 별도 설계노트 폴더 폐지).

## 4. 자료 분배 파이프라인 (INTAKE_STANDARD — 원천 수집→분류→분배)

트위터 좋아요 등 외부 원천을 수집→분류→카테고리별 material로 분배하는 aibrain 전용 프로세스. 도구: `sources/twitter/{fetch_likes.sh,classify.py}` · 분류규칙 `sources/taxonomy.json`.

| 단계 | 명령/작업 | 산출 |
|---|---|---|
| 1. 수집 | `sources/twitter/fetch_likes.sh ddolmange00 <N>` | `sources/twitter/raw/likes-<date>.json` |
| 2. 1차 분류 | `classify.py raw/... --out classified/likes-<date>` | `classified/likes-<date>.{md,index.json}` |
| 3. 2차 큐레이션 | manual_map 작성 → `classify.py ... --map manual_map-<date>.json` + A/B/C 등급화 | 정확도↑ index |
| 4. 분배 | classifier_key → 3버킷 위치로 라우팅, `material/from-likes.md`에 배치 섹션 추가(날짜별 새 파일 생성 금지) | 도메인 material 갱신 |
| 5. 압축 보관 | 분배 완료된 raw JSON → `sources/archive/twitter-raw-likes.tar.gz`에 편입 후 `raw/`에서 제거 | live 표면 = 큐레이트 산출물만 |

**classifier_key → 위치**: stocks·crypto → `domains/invest/{stocks,crypto}/material/` · ai-coding·ai-models·ai-agents → `domains/ai/{coding,models,agents}/material/` · research·webtools → `main/skills/investigate/resources/` · reference → `sources/reference/` · misc → 미분배.

**A~B급만 보존**: material에는 A(즉시 사용 도구/데이터)·B(가이드·방법론)만 기재. C급(인용·티저·미검증 수익주장)은 분배 생략(raw가 archive에 있으므로 무손실). 판정: 직접 산출물이 있는가? 없으면 C. 수익 주장은 검증 전 항상 C(생존편향 가정).

**카테고리 거버넌스**: 기존 강제끼워맞추기 금지. 한 테마로 ≥10건 반복되면 새 카테고리 후보 — 근거와 함께 제안→승인 후 `taxonomy.json` 키 추가(§1 양식).

**자동 루프**: 주간 cron(월 09:00) `sources/twitter/intake_loop.sh` — 수집→dedup→1차분류→`classified/PENDING_CURATION.md` 마커. 세션 시작 시 이 마커가 있으면 3~5단계를 제안·수행 후 마커 삭제(AI 큐레이션은 세션 내에서만, 무인 실행 안 함).

**수명주기**: 원천 raw는 분류·흡수 완료 후 live 표면에 두지 않는다 → `sources/archive/<이름>.tar.gz` 압축 + live에는 요약 카드만. 상태 SSOT = LEDGER.

## 원칙 (모든 절 공통)
빈 폴더·중복 카탈로그 금지. 탐색은 [INDEX.md](INDEX.md)로 수렴(sprawl 억제). 구조 변경은 전 카테고리 일괄(반쪽짜리 금지 — 사례·규칙 = [main/instructions/PRINCIPLES.md](../main/instructions/PRINCIPLES.md) §6).
