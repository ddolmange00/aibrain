---
type: instruction
status: active
updated: 2026-07-03
tags: [aibrain, guide, category, contribution, flow, intake]
---
# GUIDE — aibrain 운영 규칙 (카테고리 생성·환류·산출물·자료수집)

> 📖 이 파일 = **운영규칙(how to)**. aibrain **표지·정본 색인 = [../README.md](../README.md)**(§1.5 자동 색인). 이건 표지가 아니다.
> aibrain을 **쓰고 관리하는 방법** 전부를 담은 한 파일. Obsidian 동적 허브 = [INDEX.md](INDEX.md), 자산 원장 = [LEDGER.md](LEDGER.md).

## 1. 새 카테고리 만들기 (CATEGORY_STANDARD)

**0. 먼저: 이게 어느 축인가**(새 폴더 만들기 전 반드시 판정)
| 성격 | 축 | 위치 | 이름 규칙 | 예 |
|---|---|---|---|---|
| 주제 지식·아이디어 | 도메인=재료 | `domains/` | 명사 | invest, ai |
| 재사용 실행법(명령어·프롬프트) | 크래프트=기계 | `main/skills/` | 동사 | analyze, write |
| 원천 자료(수집→선별→최종) | 원천 파이프 | `sources/` | 3단계 | 1-raw · 2-selected · 3-final |
> 헷갈리면: "산출물을 만드나(craft)? 산출물의 대상 지식인가(domain)? 그냥 읽을 것인가(source)?" 도구(CLI·MCP)는 카테고리가 아니라 `main/installed.yaml` 장비.

**1. 부모로 묶는 기준**: 같은 상위주제를 공유하는 잎이 2개 이상이면 부모 폴더로 묶는다(예: stocks+crypto→`invest/`). 공통 지식은 부모 `COMMON.md`, 고유 지식은 잎.

**2. 표준 슬롯**(양식 = `domains/_TEMPLATE/`): `README.md ⭐핵심`(필수·백과사전) + 내용 생길 때만 `ideas/`(미적용 아이디어)·`projects/`(적용사례)·`material/`(참고 카드). 신규 원천 유입은 [sources/](../sources/README.md)(§4). **빈 폴더 금지**.

**3. 스킬 단일 집**: 작업형 스킬은 `main/skills/<c>/ROUTING.md`로 수렴. 도메인 `skills/`는 주제 고유 앱만.

**4. 등록**: ①도메인 폴더+README 생성 ②원천 자료면 [sources/](../sources/README.md) 파이프(§4)로 유입 → 지식형 최종은 이 도메인 `⭐핵심`으로 졸업.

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

## 4. 자료 유입 파이프 (INTAKE — sources/ 3단계)

자료조사·트위터 수집 → 선별 → 최종. 실체 = [../sources/](../sources/README.md) (스크립트 없음, 세션에서 손으로). 단순 유지.

| 단계 | 위치 | 무엇 |
|---|---|---|
| 1. 수집 | `sources/1-raw/` | 자료조사·트위터 날것 덤프(구분 전) |
| 2. 선별 | `sources/2-selected/<실행형\|지식형>/<주제>.md` | **쓸 것만** 골라 카테고리별(인용·티저·미검증 수익주장 버림) |
| 3. 최종 | `sources/3-final/<실행형\|지식형>/<주제>.md` | 실행형=**구현 계획**(종결) · 지식형=**종합 정리** |

**큰 갈래**: **실행형**(뭘 어떻게 만들지 → 구현 계획, sources에서 종결) · **지식형**(꺼내 쓰는 지식 → 종합 정리).

**지식형 → domains 졸업**: `3-final/지식형/<주제>`의 종합본은 해당 `domains/<주제>/README.md ⭐핵심`(백과사전, 양식 = [ITEM](../domains/_TEMPLATE/ITEM.md))으로 올린다 — 기존 항목과 대조해 **중복이면 근거(@핸들)만 접붙이고, 새 주제만 신규 항목**(대표님 "중복되지 않게 하나로 합치"). **domains = 지식형 최종의 영구 home.** 실행형(구현 계획)은 sources에서 종결(도메인 지식 아님).

**쓸 것만 보존**: 도구·데이터·방법론은 남기고, 인용·티저·미검증 수익주장은 버림(수익 주장은 검증 전 버림 — 생존편향 가정). 빈 폴더 안 만듦(주제=파일 하나).

**카테고리 거버넌스**: 기존 강제끼워맞추기 금지. 한 테마 반복 누적 → 새 카테고리 후보(근거와 함께 제안→승인, §1 양식).

**경량 규칙(2026-07-03 실사이클 교훈)**: ①**소량 유입은 `2-selected` 건너뛰고 `1-raw → 3-final` 직행** — 2-selected(선별 중간단)는 대량 배치를 걸러낼 때만 값어치가 있다. ②**졸업 끝난 `1-raw`는 은퇴** — 지식형이 domains ⭐핵심으로, 실행형이 3-final로 종결되면 raw는 삭제하거나 `> 졸업완료 <date> → domains/<주제>` 로그 1줄로 대체(원본은 git이 보존). live 1-raw에 죽은 원천 적재 금지.

**수집 브리핑 양식** (⚠️ **자료수집(sources 파이프)을 했을 때만** 이 표 — 일반 작업 보고엔 안 씀): **| 카테고리 | 세부카테고리 | 자료 설명 | 차용 |**. **세부카테고리 = 실제 적용 루트**(지식형→`domains/<주제>`, 실행형→적용 파일·§). 차용 = ✅ 차용/졸업/설치 · **보류**(조건부 — 대상 생기면 적용, 등급 아님) · ✗ 안 함(이유).

## 5. idea→case 전이 (IDEA_LIFECYCLE — 적용사례 압축)

아이디어(`ideas/`)는 **미적용만** 사는 곳. 프로젝트에 실제 적용되면 본문을 `projects/`(case축)로 **이동**하고 `ideas/`엔 stub 1줄만 남긴다 — "적용 후 백과사전이 얇아지는" 압축. idea와 case가 중복 병존하지 않는다.

| status | 위치 | 파일 상태 | 전이 트리거 | 전이 동작 |
|---|---|---|---|---|
| `idea` | `ideas/<name>.md` | 전문(설계·근거) | — | 신규 아이디어 진입 |
| `applied` | `projects/<PROJ>/<name>.md` | 전문 + '적용사항' 절 | **실구현 커밋/파일 근거** 확인 | ①본문 `git mv` ideas→projects ②ideas 원본 = stub 1줄 ③LEDGER case 등재 |
| `rejected` | `ideas/<name>.md` | stub 1줄(사유) | 폐기 확정 | 본문 삭제, `rejected: <사유·세션>` 1줄 |
| `superseded` | stub 1줄 | 상위 항목 링크 | 후속이 대체 | `superseded by <name>` 1줄 |

**전이 트리거 = 증거주의**(PRINCIPLES §7-5 완료 게이트와 동일). "실구현 커밋/파일 근거" 인용 없이 `applied` 전이 금지 — 추측 채택 방지(원칙 A). 채택 확정을 외부 프로젝트로 미루지 말고 근거를 aibrain 안에 남긴다.

**idea stub 형식**(적용 완료 후 `ideas/`에 남는 전부):
```markdown
# <name>
> applied → domains/<d>/projects/<PROJ>/<name>.md (<날짜>, commit <hash>)
```
**case(`projects/`) 항목 양식**: 적용처(파일:라인/커밋) · 핵심사항(이 프로젝트에서 무엇을 어떻게) · 원 아이디어 요지(압축) · 잔여/후속. 전문 SSOT는 `projects/` 유일.

**가드**: `ideas/`에 `status: applied` 전문이 남으면 병존(idea/case 중복) — `projects/`로 옮긴다. 지금은 수동 확인, 확정 없이 파일 삭제 금지.

## 원칙 (모든 절 공통)
빈 폴더·중복 카탈로그 금지. 탐색은 [INDEX.md](INDEX.md)로 수렴(sprawl 억제). 구조 변경은 전 카테고리 일괄(반쪽짜리 금지 — 사례·규칙 = [main/instructions/PRINCIPLES.md](../main/instructions/PRINCIPLES.md) §6).
