---
type: research
status: open
owner_id: orca-20261010-shelf-reorg
date: 2026-10-10
note: 조사·설계안. 이동·이름 변경·삭제·shelf.rs 수정은 하나도 하지 않았다. 대표님 결정 대기 항목은 §9.
---

# 서재(database) 정리안 — 서가 탭·옵시디언 원리·AI 접근성

> 목적(대표님): 서가에서 정보를 보고 AI에게 더 전문적·직접적·정확하게 지시한다. AI도 서재에 쉽게 접근한다.
> 읽기 범위: `shelf.rs` 전문, `shelf.js` 검색·집계 줄, `domains/**` 130개 `.md` 전수 스크립트 감사, `control/tasks/*.jsonl`, `main/teams/*.jsonl`, `README.md`·`guide/INDEX.md`·`.obsidian/`. 미확인은 §10.

## 1. 서가가 실제로 하는 일 (근거: `control/web-rs/src/shelf.rs`, `control/web/static/shelf.js`)

| 항목 | 규칙 |
|---|---|
| 지식 칸 | `domains/<주제>/<분야>/**/*.md` 전부. `knowledge()` 가 주제×분야마다 파일집 1개를 만든다. `_`·`.` 로 시작하는 폴더와 `node_modules .git target dist _vendor __pycache__` 는 건너뛴다 (shelf.rs `sorted_dirs`·`SKIP_DIRS`·`walk_md`) |
| 항목 수 | **항목 = .md 파일 1개.** 파일집 책등 두께·"항목 N건"·주제 합계가 전부 파일 수다 (shelf.js 126·141·253). `### ` 항목(ITEM 양식)을 세지 않는다 |
| 보이지 않는 것 | 주제 폴더 바로 아래 파일(`domains/ai/README.md`·`domains/create/README.md`·`domains/invest/README.md`·`domains/invest/COMMON.md`), `guide/`(GUIDE·LEDGER·INDEX), `sources/`(331파일), `docs/`, 루트 `README.md`. 분야 폴더 밖이라 훑지 않는다 |
| 운영 칸 | 전역지침=`main/instructions/*.md`+`~/.claude/CLAUDE.md`, 스킬=`main/skills`·`domains/*/*/skills`·`~/.claude/skills`, 에이전트=`main/agents`, 교훈=`lessons.v1.jsonl`+`feedback.v1.jsonl`, 작업원장=`control/tasks/*.jsonl`(database 밖), 플러그인=설정 파일 |
| 제목·날짜 | 제목 = frontmatter `title` → 첫 `# ` → 파일명. 날짜 = frontmatter `updated`(YYYY-MM-DD) → 파일 mtime. 머리말 파서는 `title updated name description` 4개만 읽는다 (`meta()`) |
| 최근 수정 | `recent_since` = 오늘 포함 3일. 파일집 중 최신 날짜가 그 안이면 리본 |
| 검색 | 클라이언트에서 **제목+경로(+`x`)** 부분일치. 지식 문서에는 `x`(설명)가 없다 — 스킬·에이전트·교훈만 설명/본문 일부가 검색된다 (shelf.js 38, 61~71). **지식 문서 본문 검색 없음** |
| 원문 보기 | `/api/shelf/doc?p=` — database 안 `.md`만, 2MB 상한 |
| 갱신 | 요청 때 디스크 직독. 탭 진입·↻ 에만 읽는다 |

## 2. 실물 감사 — 발견한 문제 (모두 경로 근거)

**P1. "웹디자인UI 77 vs 나머지 1"은 파일 수 착시다.** `domains/create/web` 77개 .md 중 70개가 `skills/` 아래 스킬 파일(impeccable `reference/` 35 + `reference/encyclopedia/` 10, premium-design 15, improve-animations 4, 기타), 3개가 `material/rewamp-ui/`, 사람이 읽는 지식 문서는 4개(`README.md`·`design-grammar.md`·`design-sites.md`·`design-feedback.md`)뿐이다. 반대로 `### ` 항목 수는 `ai/agents` 20·`ai/coding` 24·`create/web` 21·`create/product` 15·`invest/stocks` 20으로 비슷하다 — 그런데 서가는 이들을 **1~14건**으로 보여준다. 항목이 한 README 안에 쌓여 있어서 서가에 안 잡힌다.
- 같은 스킬 파일이 지식 칸(70건)과 운영 칸 "스킬"(도메인 스킬)에 **이중 집계**된다 (shelf.rs `knowledge`·`skills`).

**P2. README가 비대하다 — 사람도 AI도 한 번에 못 읽는다.** 30KB 초과 README 7개: `invest/stocks` 38.8KB·`ai/agents` 34.4KB·`create/web` 33.7KB·`ai/ml` 31.5KB·`create/product` 30.8KB·`ai/coding` 25.8KB(근접)·`ai/models` 12.4KB. 30KB 초과 .md 전체는 26개, 최대 `invest/atlas/DESK_DATA_IMPLEMENTATION_PLAN.md` 100KB, `ai/ml/projects/drone-multispectral-algae/01~06` 각 58~96KB(합 약 440KB), `invest/stocks/research/2026-09-16-kr-market-research.md` 63KB. 2KB 미만 .md는 12개(스텁).

**P3. frontmatter가 층마다 다르다.** 주제·분야 README는 `type status updated tags` 가 거의 100%이지만 `parent`(없는 곳: ai/README·create/README·invest/README·ai/ml 외 일부)·`origin`·`maturity`는 일부만 있다. `create/web` 77개 중 머리말이 있는 파일은 11개(스킬은 `name description` 형식, 다른 규격). `invest/COMMON.md`·`invest/atlas` 1건·`invest/stocks` 2건은 머리말이 없다. `tags` 어휘는 `aibrain, domain, create` 같은 구조 태그뿐이라 주제 검색에 못 쓴다. `domains/ai/models`의 한 파일은 `updated`·`tags` 없음.

**P4. 진입 지도가 낡았다.** 루트 `README.md` §1.5 색인은 `create/web` "142 파일"로 적혀 있으나 실물은 .md 77·전체 파일 434. §0 "마지막 대정리 2026-09-01". 수동 갱신 표라 추가·삭제 커밋마다 틀어진다. `domains/invest/stocks` 표 13 vs 실물 14.

**P5. 옵시디언 장치가 이미 반쯤 있는데 서가와 연결이 없다.** `.obsidian/`(community-plugins: `dataview`·`homepage`, graph.json)과 `guide/INDEX.md`(Dataview 쿼리)·`guide/INBOX.base`(Bases)가 있다. 그러나 Dataview 쿼리가 거는 필드(`origin` 등)는 일부 파일에만 있고, 실제 `[[위키링크]]` 는 `guide/INDEX.md`·`guide/LEDGER` 계열에만 있다. `domains` 안의 `[[` 2건(`drone…/01_sfm-orthomosaic.md`·`02_…`)은 코드 `g[[0,1,3,2]]` 라 링크가 아니다. 문서 간 연결은 전부 마크다운 상대링크다.

**P6. 링크 상태는 양호하다.** domains 안 상대링크 깨짐 1건(`drone…/06_false-positive-scum.md` 의 `수면` — 링크 문법 오검출로 보이며 개별 확인 필요). 어느 문서도 링크하지 않는 비스킬 문서 5건: `ai/models/material/awesome-freellm-apis.md`·`create/web/material/rewamp-ui/SOURCE.md`·`…/src/Agent.md`·`invest/atlas/DESK_DATA_IMPLEMENTATION_PLAN.md`·`invest/stocks/research/2026-09-16-kr-market-research.md`. 스킬 파일 70개 중 51개는 다른 문서가 링크한다(나머지 19는 SKILL.md 가 라우팅하는 것으로 추정 — 미확인).

**P7. 성격이 다른 것이 같은 책장에 있다.**
- **작업원장 127**: `control/tasks/*.jsonl` 15파일의 행 합이다(`crypto` 47·`coupangwings-ai` 34·`control` 10…). 지식이 아니라 **진행 기록**이고 database 밖(`orca/control/tasks`)이다. `crypto` 47건 중 41건이 `in_progress`, 상태 값이 `doing`/`in_progress`로 갈린다(`coupangwings-ai`). 빈 파일 3개(`aibrain`·`evdesign`·`sosanggongin`).
- **교훈 83**: `lessons.v1.jsonl`(42행)+`feedback.v1.jsonl`(43행)에서 머리 행을 뺀 값으로 추정한다(정확 산식은 `shelf.rs lessons/feedback`). lessons 는 프로젝트 `aibrain` 18·`stockbot-v3` 11·`control` 5·`crypto` 5, 상태 `approved` 37·미표시 4, `id` 없는 구 형식 4행. 지침 개선용 **학습 로그**이지 도메인 지식이 아니다.
- `domains/invest/agents/` 4개 중 3개는 에이전트 템플릿(`name description tools model` 머리말)이다. 지식과 역할 파일이 섞였다.
- `domains/invest/atlas/`는 "두 봇 구조 HTML" + 구현 계획 100KB로, `PROJECT_LAYOUT.md` 기준 계획 문서는 프로젝트 `PLAN.md`/`plan/`, 조사는 `docs/research/`에 둔다. 지식 칸에 있으면 외부 지식(전역)과 프로젝트 고유 사실이 섞인다 (`PROJECT_LAYOUT §4`).
- `sources/inbox/`(331 파일)는 날것 수집물이며 서가에 없다. 승격 전 상태와 승격 후 지식이 서가에서 구분되지 않는다는 문제는 오히려 없다 — 안 보이므로.

**P8. 사람이 찾기 어려운 지점.** ① 파일집을 열어도 목록이 제목+날짜뿐이라 "이게 뭔지·믿을 만한지(등급)·낡았는지"를 못 본다 ② 책등 두께가 항목 수가 아니라 파일 수라 지식량 대신 스킬 참조 파일 수를 보여준다 ③ 한 문서 안 `###` 항목이 서가의 항목이 아니다 ④ 지식 본문 검색 불가 ⑤ 낡은 문서 표시(`stale`)·미검증 표시가 목록에 안 나온다 ⑥ 문서 간 연결(백링크)이 없다 ⑦ 새 지식(오늘의 `scrollytelling-and-web3d.md`)이 어느 파일집에 들어갔는지 README 안에 묻힌 항목으로만 표지된다.

**P9. AI가 찾기 어려운 지점.** ① 진입점이 `README.md` 한 장(11KB, 낡은 수치)과 분야 README 33KB급뿐이다 — 전체를 읽어야 한 항목을 찾는다 ② 검색 키가 될 `description`·`aliases`·주제 태그가 없다 ③ `tags` 가 구조 태그라 필터가 안 된다 ④ 항목 수준 메타(등급 P1~P4·`stale`·재검증일)가 본문 문장에만 있고 기계가 읽는 필드가 아니다 ⑤ 단일 파일이 58~100KB라 한 번에 컨텍스트에 못 싣는다 ⑥ 로컬 RAG(`apps/aibrain-desktop`)가 있으나 이 정리안에서는 검증 범위 밖이다.

## 3. 옵시디언 원리와 이식 방안 (공식 문서 확인 2026-10-10, P1)

출처: obsidian.md/help — links·properties·tags·backlinks plugin·graph plugin·bases, Dataview 공식 문서(blacksmithgu.github.io/obsidian-dataview). 요약 도구를 거쳐 읽었다.

| 원리 | 옵시디언의 실제 동작 | 서재에 옮기는 법 | 서가 탭에 옮기는 법 |
|---|---|---|---|
| 위키링크 | `[[노트]]` 기본, `[[노트#제목]]`, 블록 `[[노트#^id]]`(옵시디언 전용). 이름 변경 시 링크 자동 갱신 | **마크다운 상대링크를 정본으로 유지** (GitHub·서가·에디터 모두 읽음). `[[ ]]` 는 `guide/` 허브에만 | 서가 뷰어가 본문의 상대링크를 이미 내부 이동으로 처리하는지 미확인 → 링크 추출은 `[text](x.md)` 와 `[[x]]` 둘 다 파싱 |
| 백링크 / 언급되지 않은 링크 | Linked mentions = 링크한 노트. Unlinked mentions = 이름이 평문으로 나온 노트 | 별도 파일 불필요 — 읽을 때 계산 | `/api/shelf` 에 문서별 `links_out`·`backlinks` 계산(링크 역색인). 문서 하단에 "이 문서를 링크한 문서". 언급 후보(이름 평문 출현)는 2단계 |
| Properties(frontmatter) | YAML 머리말, 형식 고정: Text·List·Number·Checkbox·Date·Tags. **같은 이름은 볼트 전체에서 같은 타입** | §4 스키마로 필드를 고정, 이름마다 타입 고정 | `meta()` 가 읽는 키를 `title updated name description` 에서 `type status tags aliases maturity grade review_by summary` 로 확장 |
| 태그 | `#a/b` 중첩, 검색 `tag:a` 가 하위까지 포함. 머리말은 `tags:` 리스트 | `tags:` 는 **주제 태그**(중첩 `ai/rag`)만. 구조 태그(`aibrain, domain`)는 `type` 이 대신한다 | 파일집 안 태그 필터 칩, 중첩 태그는 접두 일치 |
| 별칭 aliases | 노트의 대체 이름을 볼트 전체에서 링크·검색에 사용. `[[노트\|표시]]` 의 표시 텍스트와 다름 | `aliases: [GSAP, ScrollTrigger, 스크롤 연출]` — 한영·약어·"사람들이 부르는 이름" | 검색 `hay` 에 aliases 합류 → "스크롤리텔링"으로 못 찾던 문서가 "scroll"·"연출"로 걸림 |
| MOC(Map of Content) | 옵시디언 공식 기능이 **아니라 커뮤니티 관행**: 주제별 손으로 쓴 허브 노트 | `domains/<주제>/MOC.md`(§6) | 파일집 표지에 MOC 우선 표시 |
| Dataview류 질의 | 커뮤니티 플러그인, 머리말·파일 메타를 `TABLE/LIST … FROM … WHERE` 로 질의. (공식 코어 대안 = **Bases**: `.base` 파일, 표·카드 뷰, 필터·수식) | 이미 `guide/INDEX.md` 가 Dataview 사용. 필드가 정리되면 그대로 동작 | 서가가 질의 UI를 흉내 내지 말고 **필터 3개**(type·status·tag)와 정렬(최근·등급·낡음)만 제공 |
| 그래프 뷰 | 필터·그룹(색)·고립 노드 표시·로컬 그래프(깊이 조절) | 옵시디언 앱에서 보면 충분(`graph.json` 있음) | 1단계는 **고립 문서 목록**과 문서별 연결 수 표시. 그래프 그림은 후순위 |
| 정본 + 인덱스 | (옵시디언 문서 아님) 파일이 정본, 폴더·링크·머리말이 인덱스 | 정본 = 항목 파일, 색인 = 생성물(§6) | 서가의 모든 목록은 디스크에서 읽은 파생값(현재 설계가 이미 그렇다) |

옵시디언이 서재에 **주는 것**은 앱 설치가 아니라 규약이다: 머리말 필드 이름·타입의 일관성, 링크로 만드는 연결, 허브 노트. `.obsidian/`·Dataview·Bases는 대표님이 앱으로 볼 때 덤으로 쓴다.

## 4. 목표 frontmatter 스키마 (모든 `domains/**` 사람이 읽는 문서)

기존 필드 이름을 그대로 쓴다(`type status updated tags parent origin maturity` 는 이미 실물). 추가는 `summary aliases grade review_by supersedes`.

```yaml
---
title: 스크롤리텔링 연출 어휘·설계 원칙·웹 3D 도구     # 없으면 첫 # 제목. 서가가 이미 읽음
type: reference          # domain(표지) | reference | research | project | item-set | moc | idea
status: active           # active | draft | stale | superseded | rejected
updated: 2026-10-10      # 서가가 이미 읽음 (YYYY-MM-DD)
summary: 한 줄(120자 이내) — 이 문서가 무엇이고 언제 읽는지   # 서가 목록·검색·AI 색인용. 스킬의 description 과 같은 역할
tags: [web/scrollytelling, web/3d, portfolio]           # 주제 태그만, 중첩 허용
aliases: [scrollytelling, 시네마틱 쇼케이스, ScrollTrigger]
parent: create/web       # 소속 MOC/분야
maturity: C              # A 검증 · B 사용가능 · C 초안 · D 아이디어 (guide/LEDGER 와 동일)
grade: P3                # 문서 내 가장 약한 핵심 근거 등급 (procedure.md §6-1). 항목별은 본문 근거 줄
review_by: 2027-01-08    # 재검증 기한(도구·버전 90일·모델/가격 30일·방법론 365일). 지나면 서가가 stale 표시
supersedes: []           # 대체한 문서 경로
---
```

- 필수 5개: `type status updated summary tags`. 나머지는 해당될 때. 스킬 `SKILL.md` 는 기존 `name description` 규격을 유지(바꾸지 않음).
- `stale` 는 현재 `KNOWLEDGE_FORMAT` 원칙 10(본문에 `stale:` 1줄)과 겹친다 → 본문 줄은 유지하고 `status: stale` + `review_by` 를 기계가 읽는 사본으로 둔다. 지침(`main/instructions/*`)은 이번에 수정하지 않았다 — 반영하려면 대표님 지시 필요.
- 항목(`###`) 수준 메타는 파일이 아닌 본문 4줄 양식(ITEM.md)을 그대로 둔다. 항목을 독립 파일로 쪼개는 것은 §7 기준에 해당할 때만.

## 5. 목표 구조 (이동 없이 되는 것 먼저)

현재 `domains/<주제>/<분야>/README.md` 구조와 서가 칸 규칙(`주제×분야`)은 **유지**한다. 경로를 바꾸면 깨지는 것이 많다(§8). 바꾸는 것은 파일 위치가 아니라 **층**이다.

```
database/
  llms.txt                  ← AI 첫 진입점 (생성물, §6-1)
  README.md                 ← 사람 진입점. 수치는 생성값으로 대체
  domains/<주제>/<분야>/
    MOC.md                  ← 손으로 쓰는 허브(새로 추가, 기존 README 는 그대로)
    README.md               ← 표지. ⭐핵심 항목은 점진적으로 개별 파일로 분리(§7)
    <항목>.md               ← 분리된 항목 문서(1주제 1파일, summary 필수)
  guide/                    ← 운영 규칙·LEDGER·INDEX (서가 새 칸 "운영 규칙"으로 노출 제안)
```

## 6. 인덱스 / MOC 설계

**6-1. `llms.txt` (AI 진입 인덱스 — 생성물).** 생성 스크립트(`scripts/` 아래, Python — 기존 `scripts/*.py` 와 같은 자리) 가 `domains/**`·`guide/`·`main/instructions` 를 훑어 한 줄 1문서로 쓴다. 손으로 갱신하지 않는다(P4의 재발 방지).

```
# database llms.txt (generated 2026-10-10)  — 읽는 순서: 이 파일 → MOC → 문서
## create/web
- [스크롤리텔링…](domains/create/web/scrollytelling-and-web3d.md) | reference | C | P3 | 2026-10-10 | review 2027-01-08 | 연출 어휘·3D 도구 | 7KB
```
열 = 경로·`type`·`maturity`·`grade`·`updated`·`review_by`·`summary`·크기. AI 는 이 파일 하나로 후보를 고른 뒤 필요한 문서만 연다. 파일 크기를 같이 적어 컨텍스트 비용을 알게 한다. 목표 크기 ≤ 40KB (문서 약 400줄).

**6-2. 주제 MOC.** `domains/<주제>/<분야>/MOC.md` 한 장당 20줄 안팎: "무엇을 하려는가 → 먼저 읽을 문서" 의도별 목록(예: `create/web` — "연출 사이트를 지시하려면 → scrollytelling-and-web3d", "화면 수치 → design-grammar", "레퍼런스 사이트 → design-sites"). 의도 문장이 대표님이 AI에게 지시할 때 쓰는 말과 같아야 한다. 최상위 `domains/MOC.md` 는 주제 3개+분야 16개를 한 장에 둔다.

**6-3. 색인 정합.** 루트 README §1.5 표는 `llms.txt` 생성 시 같이 생성하거나(수치 칸만), 삭제하고 `llms.txt` 로 링크한다. 수동 표는 폐기 대상이다.

## 7. 항목 크기·분할 기준

- 사람이 읽는 문서: **≤ 12KB(약 3,000 토큰 한국어)** 권장, ≥ 30KB 는 분할 대상. 근거 = AI 가 한 문서를 통째로 읽는 것이 정확도·비용 면에서 유리하다는 경험칙이며 측정한 값이 아니다(`미검증`, 분할 후 검색 정확도 비교로 확인).
- 분할 우선순위(측정된 크기 기준): ① 분야 README 7개 — `###` 항목마다 별 문서로 빼고 README 는 목차+`summary` 줄로 축소 ② `drone-multispectral-algae/01~06`(이미 장별로 나뉘어 있고 각 58~96KB: 장 내부 절 단위 분할 또는 `summary`+절 목차 추가) ③ `DESK_DATA_IMPLEMENTATION_PLAN.md` 100KB·`kr-market-research.md` 63KB.
- **항목을 파일로 빼는 기준**: 독립적으로 찾고 싶은 주제이고(대표님이 "그 연출 어휘 문서" 처럼 부를 수 있고), 근거 등급·재검증일이 항목마다 다를 때. 한 문서에 둘 이상의 중심 주제가 있으면 분할(`KNOWLEDGE_FORMAT` 원칙 8과 같은 방향).
- 분할 시 원래 README 에서 새 파일로 링크를 남겨 기존 참조가 깨지지 않게 한다.

## 8. 서가 탭 개선안 (shelf.rs / shelf.js — 이번에는 수정하지 않음)

우선순위는 효과 대비 변경 크기 순.

| # | 개선 | 필요한 변경 | 효과 |
|---|---|---|---|
| S1 | **항목 수 = 문서 수 대신 "지식 문서(스킬 참조 제외)"** 와 "README `###` 항목 수" 병기 | `knowledge()` 에서 `/skills/`·`/material/` 하위를 `kind:"ref"` 로 표시하고 집계 분리. `doc_entry` 가 `###` 줄 수를 센다 | 편중 착시 해소(P1), 책등 두께가 지식량에 가까워짐 |
| S2 | 목록·검색 대상에 `summary`·`aliases`·`tags` 포함 | `Meta` 에 필드 추가 → `doc_entry` JSON 에 `x`(요약)·`tags`·`aliases` | 지식 문서도 설명이 검색됨(현재는 스킬만, P8-④) |
| S3 | **상태·등급·낡음 배지**와 필터(status·maturity·tag·stale) | `status`·`maturity`·`grade`·`review_by` 를 `doc_entry` 에 실음, `review_by < today` 면 stale 계산 | 낡은 문서 구별(P8-⑤) |
| S4 | **백링크**: 문서 하단 "이 문서를 링크한 문서", 고립 문서 목록 | `build` 에서 `domains`·`guide` 전체의 상대링크 역색인을 한 번 계산(16KB 머리 읽기 대신 본문 필요 → 문서 수 130 규모에서 가능, 측정 필요) | 연결 탐색, 고아(P6) 발견 |
| S5 | **본문 검색** | 서버에 `GET /api/shelf/search?q=` 추가(디스크 전문 grep, 130+문서·약 5MB 규모라 요청 시 계산 가능 — 크기는 실측 필요) 또는 빌드 때 본문 인덱스. 결과에 문서와 앞뒤 한 줄 | P8-④ 해소. "scroll" 로 `scrollytelling-and-web3d` 가 본문에서 걸림 |
| S6 | 보이지 않는 층 노출 | 주제 README·`COMMON.md`·`guide/*`·`MOC.md` 를 `domains/<주제>` 직속 파일집("개요")과 운영 칸 "운영 규칙"으로 추가. 현재 `sorted_dirs` 는 분야 폴더만 본다 | P4·P1의 진입 지도 부재 |
| S7 | 운영 칸 정리: 작업원장 127 은 "지식 서가"가 아니라 "진행" 성격 — 칸 이름·배지로 분리 표시. `in_progress` 41 처럼 상태 이상 값은 서가에서 경고 | `tasks()` 상태 집계 | P7 |
| S8 | 스킬 이중 집계 해소 | S1 과 함께 | P1 |
| S9 | 새 문서 리본: 3일 안 최신 `updated` 문서를 목록 상단 | 이미 `recent` 계산 있음, 문서 단위 표시 추가 | P8 |

회귀 위험: `meta()` 는 현재 한 줄 `key: value` 와 블록 스칼라만 읽는다. `tags: [a, b]` 와 YAML 리스트(`- a`)를 모두 읽도록 파서를 넓혀야 하며(들여쓴 줄을 건너뛰는 지금 동작과 충돌), `shelf.rs` 단위 테스트(`meta_*`)를 같이 갱신한다.

## 9. 단계별 이행 계획과 위험

**단계 0 — 지금 (이동 없음, 추가만).** 이 문서. 오늘 지식 추가(`create/web/scrollytelling-and-web3d.md`)가 §4 스키마를 시험 적용한 첫 사례.

**단계 1 — 스키마·인덱스 (경로 불변, 위험 낮음).**
1. `description`/`summary`·`tags`·`aliases` 를 분야 README 16개 + `design-*.md` 등 사람 문서에 추가(약 30파일). 기존 필드는 유지.
2. `llms.txt` 생성 스크립트 + 루트 README §1.5 수치 칸 생성값으로 교체.
3. 분야별 `MOC.md` 추가(분야 16 + 최상위 1).

**단계 2 — 서가 코드 (대표님 승인 후, `control/web-rs`).** S1·S2·S3·S6 → S4·S5 순. 각 단계마다 `shelf.rs` 테스트 추가, 탭 진입 시간 측정(현재 직독).

**단계 3 — 비대 문서 분할 (점진, 문서 단위).** §7 순서. 분할할 때마다 원본에 링크를 남기고 `llms.txt` 재생성.

**단계 4 — 경로 변경이 꼭 필요하다고 판단될 때만.** 아래 깨짐 목록을 전부 같은 커밋에서 고친다. 이번 정리안은 **경로 변경을 권하지 않는다.**

**경로를 바꾸면 깨지는 것 (실측):**
- `~/.claude/CLAUDE.md` 의 `@~/database/main/instructions/PRINCIPLES.md` import (모든 프로젝트 지침 주입). `~/database` 는 `/c/Users/ddolm/orca/database` 로 가는 **심볼릭 링크**(2026-09-26 생성) — `main/instructions/` 이동·이름 변경 금지.
- `shelf.rs` 뿌리: `Roots::from_orca` = `orca/database`, `orca/control/tasks`; 지식 칸 `domains/<주제>/<분야>`, 지침 `main/instructions`, 스킬 `main/skills`, 에이전트 `main/agents`, 교훈 `main/teams/*.v1.jsonl`. 폴더를 옮기면 서가가 `errors` 로 사유를 띄우고 칸이 빈다.
- `control/registry/projects.json` 의 database 항목: `README.md`·`PLAN.md`·`CLAUDE.md`·`CHANGELOG.md`·`guide/{LEDGER,INDEX,GUIDE}.md`·`docs/aibrainplan.html`·`main/agents/AGENTS.md`·`main/instructions/PRINCIPLES.md`·`main/teams/*.jsonl`·`aibrain/state/STATUS.md`·`apps/aibrain-desktop/README.md` (doctor WARN 대상, `PROJECT_LAYOUT §3`).
- `~/.claude/settings.json` 훅 경로 `database/main/agents/hooks/pre-write-existence.py`, `~/.codex/agents/aibrain_*.toml`, 스킬 junction(`~/.claude/skills/<이름>` → 도메인·main 스킬 원본).
- 다른 프로젝트 `AGENTS.md`/`CLAUDE.md` 의 `database/...` 참조 — 전수는 이번에 하지 않았다(`미확인`). 이동 전에 `grep -r "database/"` 로 `orca/*` 와 `~/.claude`·`~/.codex` 를 전수한다.
- 문서 내부 상대링크(`../../main/skills/investigate/...`) 다수 — `domains` 안 상대링크는 위 감사 스크립트로 이동 후 재검증 가능(깨짐 1건 기준선).

**위험과 완화.**
- 분류 체계를 먼저 바꾸고 내용을 나중에 채우면 빈 책장이 늘어난다 → 스키마와 인덱스를 먼저, 이동은 필요가 입증된 뒤.
- `summary`·`grade` 를 일괄 채우다 근거 없는 등급을 붙일 위험 → 등급은 근거 줄이 있는 문서만, 나머지는 `grade` 생략(`미확인` 취급).
- 생성물(`llms.txt`)이 낡는 위험 → 생성 스크립트를 `git` 훅 또는 서가 ↻ 연동으로 두되, 수동 편집 금지 표시.
- 서가 파서 확장이 기존 문서 제목·날짜 표시를 바꾸는 위험 → `meta()` 테스트 선행.
- 다른 세션의 미커밋 변경이 다수(`domains/create/web/**`, `main/instructions/PRINCIPLES.md` 등) — 이행 때 `git status` 로 소유 확인 후 해당 파일만 건드린다.

## 10. 대표님 결정이 필요한 항목

1. **서가의 "항목"의 정의**: 파일 수(현재) vs 지식 문서 수 vs README `###` 항목 수. 권장 = 지식 문서 수를 책등에 쓰고 `###` 수를 보조 표시(S1).
2. **작업원장 127과 교훈 83을 서가에 둘지**: 둔다면 "진행/학습 기록" 으로 칸을 분리할지.
3. **`domains/invest/atlas/DESK_DATA_IMPLEMENTATION_PLAN.md`(100KB)·`invest/agents` 템플릿의 자리**: 프로젝트 `docs/research/`·역할 파일로 옮길지(이동이 필요한 유일한 후보. 이동은 이번에 하지 않음).
4. **스키마 확정**(§4)과 `KNOWLEDGE_FORMAT.md`(지침) 개정 허용 여부 — 지침 파일이라 본 작업에서 수정하지 않았다.
5. **서가 코드 수정 승인**(§8 S1~S9 중 범위) — `control/web-rs` 수정은 이번 작업 범위 밖.
6. **분할 대상 우선순위**(분야 README 7개 중 어디부터).

## 11. 확인하지 못한 것

- 서가 뷰어가 본문 상대링크를 내부 이동으로 처리하는지(shelf.js 렌더 부분 미정독).
- `guide/INDEX.md` Dataview 쿼리가 현재 옵시디언에서 실제로 결과를 내는지(앱 실행 안 함).
- 다른 프로젝트·`~/.codex`·훅의 database 경로 참조 전수.
- `apps/aibrain-desktop`(로컬 RAG)의 현재 인덱싱 방식과 §7 분할 기준의 검색 정확도 효과.
- "교훈 83" 정확 산식, 스킬 파일 19개의 라우팅 연결, `06_false-positive-scum.md` 깨짐 1건의 실체.
- 옵시디언 문서는 요약 도구를 거쳐 읽었다(원문 대조 아님). MOC 가 공식 기능이 아니라는 서술은 위 공식 문서들에 MOC 항목이 없다는 확인에 근거한다.
