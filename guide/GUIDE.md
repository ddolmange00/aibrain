---
type: instruction
status: active
updated: 2026-08-31
tags: [aibrain, guide, category, contribution, flow, intake]
title: GUIDE — aibrain 운영 규칙 (카테고리 생성·환류·산출물·자료수집)
summary: 서재 운영규칙(how to) — 카테고리 생성·환류·산출물·자료수집.
---
# GUIDE — aibrain 운영 규칙 (카테고리 생성·환류·산출물·자료수집)

> 📖 이 파일 = **운영규칙(how to)**. aibrain **표지·수동 정본 색인 = [../README.md](../README.md)**(§1.5). 이건 표지가 아니다.
> aibrain을 **쓰고 관리하는 방법** 전부를 담은 한 파일. Obsidian 동적 허브 = [INDEX.md](INDEX.md), 자산 원장 = [LEDGER.md](LEDGER.md), 작업 지시 치트시트(대표님용) = [COMMANDING.md](COMMANDING.md).

## 1. 새 카테고리 만들기 (CATEGORY_STANDARD)

**0. 먼저: 이게 어느 축인가**(새 폴더 만들기 전 반드시 판정)
| 성격 | 축 | 위치 | 이름 규칙 | 예 |
|---|---|---|---|---|
| 주제 지식·아이디어 | 도메인=재료 | `domains/` | 명사 | invest, ai |
| 재사용 실행법(명령어·프롬프트) | 크래프트=기계 | `main/skills/` | 동사 | analyze, write |
| 원천 자료(수집→최종) | 원천 파이프 | `sources/` | 2단계 | inbox → 최종(지식형=domains 직행·실행형=final/) |
> 헷갈리면: "산출물을 만드나(craft)? 산출물의 대상 지식인가(domain)? 그냥 읽을 것인가(source)?" 도구(CLI·MCP)는 카테고리가 아니라 `main/installed.yaml` 장비.

**1. 부모로 묶는 기준**: 같은 상위주제를 공유하는 잎이 2개 이상이면 부모 폴더로 묶는다(예: stocks+crypto→`invest/`). 공통 지식은 부모 `COMMON.md`, 고유 지식은 잎.

**2. 표준 슬롯**(양식 = `domains/_TEMPLATE/`): `README.md`(필수 — 장 소개·큰 정리·생성 목차) + 항목 문서 `NN-이름.md`(백과사전 본문, [ITEM 양식](../domains/_TEMPLATE/ITEM.md)) + 내용 생길 때만 `ideas/`(미적용 아이디어)·`projects/`(적용사례)·`material/`(참고 카드). **확장 슬롯(2026-08-16 실물 인정 — 남발 금지, 신설 전 이 목록에 등재)**: `references/`·`research/`(대형 환류 지식 묶음 — 예: invest/crypto) · `auto-trading/`(프로젝트 코드-근거 문서 — 예: invest/stocks) · `atlas/`(두 실전봇 닫힌 뼈대 HTML 지도 — 예: invest/atlas, 명령·검수 진입) · `skills/`(도메인 스킬 클러스터 SSOT — 예: create/web, 아래 3 참조) · 부모 `COMMON.md`. 신규 원천 유입은 [sources/](../sources/README.md)(§4). **빈 폴더 금지**.

**3. 스킬 단일 집**: 작업형 스킬은 `main/skills/<c>/SKILL.md`로 수렴. 도메인 `skills/`는 **주제 고유 앱 + 도메인 특화 스킬 클러스터**(해당 도메인이 SSOT이고 전역엔 링크만 두는 세트 — 예: create/web 디자인 9종, 2026-07-19 vetting)만. 범용 작업형을 도메인에 두지 않는다.

**4. 등록**: ①도메인 폴더+README 생성 ②원천 자료면 [sources/](../sources/README.md) 파이프(§4)로 유입 → 지식형 최종은 이 도메인의 항목 문서로 졸업.

## 2. 환류 루프 (CONTRIBUTION_LOOP — 프로젝트 → aibrain → 타프로젝트)

양방향 공유뇌의 outbound 절반. 흡수(INGEST: 외부→프로젝트)의 거울상 — 흡수 루프는 [LEDGER.md](LEDGER.md) §3.

**트리거**: 프로젝트에서 스킬·hook·도리·방법론·재사용 패턴을 만들거나 정착시켰을 때 1회 자문 — "이게 다른 프로젝트에서도 유용한가?"
- YES 신호: ①프로젝트 도메인에 논리적으로 안 묶임 ②같은 문제를 다른 레포도 겪음 ③일반화하면 특수 경로/심볼만 떼면 됨.
- NO: 프로젝트 고유 비즈니스 로직·도메인 수식·특정 데이터 스키마 → 프로젝트에 둔다.

**4단계**:
1. **일반화** — 하드코딩 경로·심볼·키·도메인 용어를 placeholder/일반어로. 원본은 프로젝트에 남긴다(SSOT 분리).
2. **배치** — 도메인 무관 → `main/skills/`(스킬)·`main/installed.yaml`(도구)·`domains/ai/`(방법론 지식). **지침 파일(`main/instructions/`·`main/agents/AGENTS.md`·`guide/`)은 환류 대상이 아니다 — 대표님 명시 지시로만 수정**(PRINCIPLES §7). 도메인 특화하나 재사용 → `domains/<domain>/`. frontmatter 필수: `type·status·updated·tags·origin: project:<name>·maturity`.
3. **등재** — [LEDGER.md](LEDGER.md) §1-c에 행 추가(origin=project:X, adopted_by=[원본프로젝트]).
4. **허브 반영** — INDEX.md의 Dataview 뷰가 frontmatter origin 키 기반으로 자동 표시.

**타프로젝트 채택(ADOPT)**: 다른 프로젝트가 꺼내 쓰면 그 프로젝트로 복사/참조 + LEDGER §1-c 해당 행 `adopted_by`에 프로젝트명 추가.

**가드**: 강제 아님(게이트 아님, 자산 완성 시 자문이 도리) · 일반화 안 된 채 올리지 말 것(프로젝트 경로/심볼 박힌 자산=죽은 자산) · sprawl 억제(새 폴더 남발 금지, `main/instructions/`+기존 카테고리 재사용) · maturity 정직하게(1프로젝트만 검증=B, 2+채택=A).

## 3. flow/ 산출물 규약 (FLOW_STANDARD — 계획파일 남발 방지)

프로젝트가 작업 산출물을 **엔진 단위 단일 트리**로 수렴시키는 규약. [PRINCIPLES.md](../main/instructions/PRINCIPLES.md) §2 작업 흐름과 잇는다.

```
<project>/flow/
├ 00_OVERVIEW.md                    전체 흐름 지도(엔진 목록·의존)
└ <engine 또는 NN_layer>/           엔진(레이어) 단위
    ├ research.md      [조사]
    ├ plan.md           [설계·승인, placeholder/TBD 금지]
    └ impl-complete.md  [구현·검수·완료 증거]
```
대규모 엔진은 `research/`·`plan/` 폴더로 확장 가능, 소규모는 파일. 규칙: ①새 분산 계획파일 생성 금지(스펙·조사·완료 기록은 이 트리에만) ②단계=파일 채우기 ③plan.md는 승인/스펙 SSOT(placeholder 금지) ④impl-complete=완료 증거(구현 요지+검수 결과+잔여위험, "선언 아닌 증거") ⑤엔진 경계=하나의 목적(비대하면 분해). 프로젝트 CLAUDE.md/AGENTS에서 이 규약 링크. aibrain 자체 작업 산출은 별도 설계노트 폴더를 만들지 않는다. 지침 파일(GUIDE.md·PRINCIPLES.md)에 넣는 것은 대표님 명시 지시가 있을 때만(PRINCIPLES §7).

## 4. 자료 유입 파이프 (INTAKE — sources/ 2단계, 2026-07-04 단순화)

자료조사·트위터 수집 → 선별·머지. 실체 = [../sources/](../sources/README.md).
수동 조사 자료는 세션에서 넣고, X 좋아요·파일형 조사 자료는 자동 intake가
`sources/inbox/items/<source>/<stable-id>.md`에 멱등 적재한다. 구 3단계
(1-raw/2-selected/3-final)의 중간 선별단은 사본 병존만 만들어 폐지 상태를 유지한다.

X 자동 수집 backend는 `twitter-cli`가 기본이다. 명시 제공한 본인 계정 쿠키 두
값만 DPAPI로 보관하고 12시간 쿨다운·최대 200건·읽기 전용으로 실행한다.
private GraphQL 실패를 정상 빈 결과로 숨기거나 공식 유료 API로 자동 fallback하지
않는다. 공식 API는 `aibrain sync --backend api` 명시 실행만 허용한다.

| 단계 | 위치 | 무엇 |
|---|---|---|
| 1. 수집 | `sources/inbox/<날짜-주제>.md` | 날것 덤프. **선별은 이 파일 안에서 지우며**(인용·티저·미검증 수익주장 버림) |
| 2. 최종 | 지식형 → `domains/<주제>/` 장의 항목 문서 **직행 졸업** · 실행형 → `sources/final/<주제>.md`(구현 계획) | 지식은 백과사전이 유일한 집 |

**큰 갈래**: **실행형**(뭘 어떻게 만들지 → 구현 계획, final에서 종결) · **지식형**(꺼내 쓰는 지식 → domains 머지).

**머지 게이트(지식형 → domains 졸업)**: 항목 추가 **전** ①`llms.txt`·해당 장 목차 + `rg` grep ②**중복이면 기존 항목을 in-place 업그레이드**(본문 개선 + 근거 @핸들 접붙이기 — 새 항목·새 파일 금지) ③구식을 대체하면 구본 삭제 + `superseded` 1줄 ④새 주제만 [ITEM 양식](../domains/_TEMPLATE/ITEM.md)으로 새 항목 문서(대표님 "중복되지 않게 하나로 합치") ⑤`python scripts/build_shelf_index.py`로 목차 갱신. 원문 보존·status 검수 계약·한국어 번역 원칙 = [main/instructions/KNOWLEDGE_FORMAT.md](../main/instructions/KNOWLEDGE_FORMAT.md)(ITEM 양식 = 항목 문서의 골격, KNOWLEDGE_FORMAT = 서재 구조·수집물·번역·상태 계약).

**전단계 은퇴(사본 병존 금지)**: 자료가 하류로 넘어가는(졸업·종결) 커밋에서 상류 사본을 **같은 커밋에** 삭제하거나 `> 졸업완료 <date> → <위치>` stub 1줄로 대체(원본은 git이 보존). **한 자료는 파이프에서 항상 정확히 한 곳** — 사본 병존 = 미완료 작업. 실행형도 적용 완료되면 final 파일을 stub으로 은퇴.

**색인 동기**: domains 파일 추가/삭제 커밋은 [README §1.5](../README.md) 표를 같은 커밋에서 갱신(생성 스크립트 없음 — 수동).

**placeholder 금지**: 기준·내용 미확정이면 파일을 만들지 않는다(TBD 골격 금지). 빈 폴더 안 만듦(주제=파일 하나).

**카테고리 거버넌스**: 기존 강제끼워맞추기 금지. 한 테마 반복 누적 → 새 카테고리 후보(근거와 함께 제안→승인, §1 양식).

**자동 intake 카테고리 예외**: 자동 원천의 frontmatter `category`/`tags`는 탐색용
분류이며 domain 카테고리 생성 승인이 아니다. 기존 taxonomy 불일치 항목은 로컬
모델이 후보를 제안하고, 신뢰도 0.8 이상으로 3회 반복될 때 탐색 태그만 자동
활성화한다. `domains/` 폴더·README 신설은 위 카테고리 거버넌스를 그대로 따른다.

**수집 브리핑 양식** (⚠️ **자료수집(sources 파이프)을 했을 때만** 이 표 — 일반 작업 보고엔 안 씀): **| 카테고리 | 세부카테고리 | 자료 설명 | 차용 |**. **세부카테고리 = 실제 적용 루트**(지식형→`domains/<주제>`, 실행형→적용 파일·§). 차용 = ✅ 차용/졸업/설치 · **보류**(조건부 — 대상 생기면 적용, 등급 아님) · ✗ 안 함(이유).

## 5. idea→case 전이 (IDEA_LIFECYCLE — 적용사례 압축)

아이디어(`ideas/`)는 **미적용만** 사는 곳. 프로젝트에 실제 적용되면 본문을 `projects/`(case축)로 **이동**하고 `ideas/`엔 stub 1줄만 남긴다 — "적용 후 백과사전이 얇아지는" 압축. idea와 case가 중복 병존하지 않는다.

| stage (frontmatter) | 위치 | 파일 상태 | 전이 트리거 | 전이 동작 |
|---|---|---|---|---|
| `idea` | `ideas/<name>.md` | 전문(설계·근거) | — | 신규 아이디어 진입 |
| `applied` | `projects/<PROJ>/<name>.md` | 전문 + '적용사항' 절 | **실구현 커밋/파일 근거** 확인 | ①본문 `git mv` ideas→projects ②ideas 원본 = stub 1줄 ③LEDGER case 등재 |
| `rejected` | `ideas/<name>.md` | stub 1줄(사유) | 폐기 확정 | 본문 삭제, `rejected: <사유·세션>` 1줄 |
| `superseded` | stub 1줄 | 상위 항목 링크 | 후속이 대체 | `superseded by <name>` 1줄 |

**전이 트리거 = 증거주의**(PRINCIPLES §1-6 표기≠상태와 동일). "실구현 커밋/파일 근거" 인용 없이 `applied` 전이 금지 — 추측 채택 방지(원칙 A). 채택 확정을 외부 프로젝트로 미루지 말고 근거를 aibrain 안에 남긴다.

**idea stub 형식**(적용 완료 후 `ideas/`에 남는 전부):
```markdown
# <name>
> applied → domains/<d>/projects/<PROJ>/<name>.md (<날짜>, commit <hash>)
```
**case(`projects/`) 항목 양식**: 적용처(파일:라인/커밋) · 핵심사항(이 프로젝트에서 무엇을 어떻게) · 원 아이디어 요지(압축) · 잔여/후속. 전문 SSOT는 `projects/` 유일.

수명주기는 frontmatter `stage`에 적는다(`status`는 문서 상태 active·stale·draft·archived 전용 — [KNOWLEDGE_FORMAT §3](../main/instructions/KNOWLEDGE_FORMAT.md)).

**가드**: `ideas/`에 `stage: applied` 전문이 남으면 병존(idea/case 중복) — `projects/`로 옮긴다. 지금은 수동 확인, 확정 없이 파일 삭제 금지.

## 6. 문서 위생 게이트 (수명주기·중복·링크·색인·은퇴)

> §1은 "어디에 넣나", §4·§5는 "어떻게 들어오고 전이하나", 이 절은 **넣은 뒤 무엇을 지키나**. 대상 = 정본 문서(`domains/`·`guide/`·`main/`). 수집물 `status` 계약은 §4·[KNOWLEDGE_FORMAT](../main/instructions/KNOWLEDGE_FORMAT.md).

**6-1. 문서 종류 판정(쓰기 전 1회)** — 4종: 절차 학습(tutorial) · 과업 수행(how-to) · 사실 조회(reference) · 이해(explanation). **한 문서가 2종 이상을 섞으면 분리 대상**. aibrain 대응: how-to → `main/skills/<c>/SKILL.md` · reference/explanation → `domains/<주제>/` 항목 문서 · 운영규칙 → `guide/`. **빈 4분할 골격을 먼저 만들지 않는다**(§4 placeholder 금지와 동일). 근거: diataxis.fr(2026-09-15 확인) — "It certainly does not mean that you should create empty structures for tutorials/howto guides/reference/explanation with nothing in them."

**6-2. 수명주기 5상태**

| 상태 | 조건 | 위치 | 다음 |
|---|---|---|---|
| 후보 | 근거 1개, 1차출처 대조 전 | `sources/inbox` | 검증 / rejected |
| 검증 | 1차출처 대조 완료 | — | 정본 병합(§4 머지 게이트) |
| 정본 | 병합 완료 | `domains` 항목 문서·`guide/`·`main/` | 재검증 / 은퇴 |
| stale | 재검증 기한 경과 | 같은 위치 + 항목 아래 `stale: <날짜·사유>` 1줄 | 재검증 |
| 은퇴 | 대체물 가동 확인 | stub 1줄 | — |

재검증 기한(운영 기본값, 외부 근거 없음 — 내부 규약): 설치 도구·버전·CLI 플래그 90일 · 외부 모델·가격·API 30일 · 방법론·원리 365일. 기한 경과 항목은 지우지 않고 `stale` 표기만 한다(표기 없는 구식 = §4 "표기 ≠ 상태" 오염원).

**6-3. 중복 병합 판정** — 아래 3조건 중 **2개 이상**이면 중복 → 기존 항목 in-place 업그레이드(새 항목·새 파일 금지, §4 머지 게이트): ①같은 대상(도구·개념·repo)을 다룬다 ②주장이 같은 결정을 바꾼다 ③근거 출처가 겹친다. 2개 미만이면 신규 항목. 판정 **전** 필수: `rg -i "<핵심어>" domains guide main -l` + 해당 장의 항목 문서 정독.

**6-4. 링크 무결성** — 내부 참조는 **상대경로만**(절대경로·`file://`·GitHub URL 금지 — 이동 시 전수 갱신이 불가능하다). 파일 이동·구조 변경 커밋에서 아래를 실행해 `BROKEN` 0을 확인한다.

```bash
find guide main domains -name '*.md' -not -path '*_vendor*' -print0 |
while IFS= read -r -d '' f; do d=$(dirname "$f")
  grep -o '](\.\{0,2\}/[^)#]*)' "$f" | sed 's/^..//;s/.$//' |
  while read -r l; do [ -e "$d/$l" ] || echo "BROKEN $f -> $l"; done
done
```
실측 2026-09-15: 파일 231개·상대링크 237건 검사, BROKEN 0건.

첫 치환을 앞 두 글자 제거(`s/^..//`)로 쓴 이유: 링크 여는 기호를 sed 문자열 안에 그대로 넣으면 **이 검사기가 자기 문서를 깨진 링크로 신고**한다(2026-09-15 실측 1건). 자기 신고하는 게이트는 출력을 무시하게 만든다. 같은 이유로 **문서 본문에 링크 여는 기호 + 상대경로 문자열을 예시로 쓰지 않는다**.

**외부 URL은 URL만 남기지 않는다** — 인용 시 **수집 시각 + 인용 원문 1줄**을 함께 적는다. 근거: Klein et al. 2014 PLOS ONE — STM 논문의 20%가 reference rot, 웹 참조를 포함한 논문만 보면 70%; 1997년 발표분의 rotten 비율 72~77%(arXiv·Elsevier·PMC).

**6-5. 크기 상한 운용** — 지침 파일 상한은 [PRINCIPLES §7-3](../main/instructions/PRINCIPLES.md). 나머지: 항목 문서 1개는 주제 1개 — 30KB를 넘으면 하위 장(폴더 + README)으로 쪼갠다. 장 README에는 항목 본문을 쓰지 않는다([KNOWLEDGE_FORMAT §1](../main/instructions/KNOWLEDGE_FORMAT.md)). 상한을 넘기려면 **먼저 같은 양을 지운다**(PRINCIPLES §7-3 동일 규칙).

**6-6. 색인 갱신 시점(같은 커밋에서)**

| 변경 | 갱신 대상 |
|---|---|
| `domains/` 파일 추가·삭제·이동 | 루트 [README §1.5](../README.md) 표 |
| 자산 신규 등재·타프로젝트 채택 | [LEDGER](LEDGER.md) §1 / §1-c `adopted_by` |
| 스킬 추가·이름 변경 | [main/skills/README.md](../main/skills/README.md) + `skills.index.json` |

[INDEX.md](INDEX.md)는 Dataview 자동 — 수동 갱신 대상이 아니다.

**6-7. 은퇴 판정 — 무엇을 지우고 무엇을 남기나**
- **지운다**: ①하류로 졸업한 상류 사본(§4 전단계 은퇴) ②대체물 **가동 확인**된 구본 ③placeholder·TBD 골격.
- **stub 1줄로 남긴다**: ①idea→case 전이 흔적(§5) ②은퇴한 시스템 — **은퇴일·아카이브 위치(또는 "git 복구 가능")·대체물 3개**를 적는다. 셋 중 하나라도 없으면 몇 달 뒤 같은 것을 다시 만든다(양식 = [repo-file-organization §G](../main/instructions/repo-file-organization.md)).
- 판정이 안 서면 지우지 않는다. 삭제는 존재 확인 출력을 읽은 뒤 **별도 호출**로(PRINCIPLES §5).

## 원칙 (모든 절 공통)
빈 폴더·중복 카탈로그 금지. 탐색은 [INDEX.md](INDEX.md)로 수렴(sprawl 억제). 구조 변경은 전 카테고리 일괄(반쪽짜리 금지 — 사례·규칙 = [main/instructions/PRINCIPLES.md](../main/instructions/PRINCIPLES.md) §6).
