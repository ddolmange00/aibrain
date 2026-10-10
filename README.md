# database — 이식 가능한 지식·작업방식 창고 (단일 진입 지도)

> **aibrain = 양방향 공유뇌.** 어느 프로젝트든 여기서 지식·작업방식을 꺼내 쓰고(흡수), 자기가 만든 재사용 자산을 되돌려 놓는다(환류). 마스터 위치 = `~/database/`(SSOT, 유일한 원본).
> 전역 레이어: `~/.claude/CLAUDE.md`가 [main/instructions/PRINCIPLES.md](main/instructions/PRINCIPLES.md)를 전 프로젝트에 자동 주입.
> 이 파일 하나가 구조·사용법·현재상태 전부다 — 여기서 시작한다.

## 0. 현재 상태 (이 블록만 갱신 — 설계파일 남발 금지)
- **마지막 대정리**: 2026-09-01 — **Frontend Atlas 경계 복구**: 잘못된 운영 홈·Trading UI Forge·자동 생성 디자인 표본을 제거하고 기본 지식 홈을 복원. Frontend Atlas 외부 10,726건은 보존하고 승인 컬렉션은 0건으로 초기화.
- 이전 대정리: 2026-08-16 — **전 컨텐츠 신선도 감사 + 자동수집 뇌 가동**: X 좋아요 자동 intake(`aibrain sync`, 154건 적재·전수 검수 체계 = inbox `status` 필드 promoted/hold/rejected) · **aibrain-desktop**(Tauri 앱, `apps/` — 대시보드·RAG 질문·지식지도·수집함 검토) + `aibrain-setup.exe` · Windows 2머신 공용화(`setup-windows.ps1`·`main/local-ai-win.md`, 2026-08-08) · main/guide 전 문서 모순·죽은참조 정리 · 형제 프로젝트 환류 배치(엔진 master 복원·hook 계약·RAG 지식 등 — LEDGER 2026-08-16 행).
- 이전 대정리: 2026-07-12 — **하네스 정밀화**(**트리거 실측 도입(74%→93%, main/skills/trigger-evals.json)**·**전역 표준세트 확장(2군 3종+thinking-models SSOT 흡수 = symlink 14종, 공통=전역/특수=aibrain 보관 — 대표님 지시)**). 직전: 2026-07-04 정석화 개편 · 2026-07-03 clean slate.
- **열린 작업**: stocks 블록⑤ 승격 백테스트(수출입 상관·GEX — [market-data-edges](domains/invest/stocks/ideas/market-data-edges.md), 데이터 확보 시). (stocks 등급별 체크리스트 = 2026-07-07 기준 확정 완료 · LEDGER §2 pending = 소진 종결.)
- **다음 세션 진입점**: 이 파일 → 의도별 진입점(§2).

## 1. 전체 구조 (4버킷 + 앱)

| 폴더 | 무엇 | 언제 참조 |
|---|---|---|
| **[guide/](guide/GUIDE.md)** | 📖 활용 가이드 — [GUIDE.md](guide/GUIDE.md)(운영규칙 전부)·[LEDGER.md](guide/LEDGER.md)(자산 원장)·[INDEX.md](guide/INDEX.md)(Obsidian 허브) | 항상 먼저 / 새 카테고리 전 필독 |
| **[main/](main/README.md)** | 🧰 메인 클로드 키트 — [PRINCIPLES.md](main/instructions/PRINCIPLES.md)(행동원칙·§2 작업 흐름)·[agents/](main/agents/AGENTS.md)(서브에이전트 SSOT)·[정석 데크](main/skills/README.md)·installed.yaml. **새 컴퓨터 이식 단위**(main/README §설치) | 작업방식·에이전트·스킬·도구 |
| **[sources/](sources/README.md)** | 🚚 자료 유입 파이프(2단계) — inbox(날것)→최종(지식형=domains 직행 졸업·실행형=final/ 구현계획) | 자료조사 수집·선별 |
| **[domains/](domains/)** | 🧠 영구 백과사전 — invest{stocks,crypto,agents}·ai{coding,models,agents,ml}·create, 각 README `⭐핵심`. **지식형의 유일한 집**(중간 사본 없음) | 그 주제 지식 참조 |
| **[apps/](apps/aibrain-desktop/README.md)** | 🖥️ 데스크톱 앱 — aibrain-desktop(Tauri): 대시보드·로컬 RAG 질문·지식 지도·수집함 검토. 산출물 = 루트 `aibrain-setup.exe`(NSIS 설치본) | 앱으로 뇌를 열람할 때 / 앱 개발 시 |

> ⚠️ **탐색 규칙(sprawl 억제)**: 도메인 자산은 아래 **§1.5 색인**으로 찾는다(폴더 직접 뒤지지 말 것). `main/skills/_vendor/`(raw clone)는 인덱스·그래프 제외. maturity A(검증)·B(사용가능)부터 꺼내 쓴다.

## 1.5 도메인 백과사전 색인 (수동 갱신 — domains 파일 추가/삭제 커밋에서 이 표 동시 갱신)

> 항목 양식 = [domains/_TEMPLATE/ITEM.md](domains/_TEMPLATE/ITEM.md). Obsidian 동적 뷰 = [guide/INDEX.md](guide/INDEX.md).
> 2026-08-16 스키마 교체: 구 3열(material/ideas/projects)이 실물 슬롯(references·research·auto-trading·skills·COMMON)을 못 담아 실물의 3%만 반영하던 결함 봉합 — **파일수(총) + 슬롯 나열**로 전환.

| 도메인 | 상태 | 갱신 | 파일수 | 슬롯(README 외 실물) |
|---|---|---|---:|---|
| [ai](domains/ai/README.md) | active | 2026-07-03 | 1 | — |
| ├ [agents](domains/ai/agents/README.md) | active | 2026-09-11 | 1 | ⭐본문 |
| ├ [coding](domains/ai/coding/README.md) | active | 2026-09-15 | 2 | ⭐본문 · [engineering-judgment.md](domains/ai/coding/engineering-judgment.md)(시니어 판정 기준 11종 — 리뷰 우선순위·동시성·에러 계약·관측·마이그레이션·하위호환·성능·의존성·테스트·리팩터) |
| ├ [ml](domains/ai/ml/README.md) | active | 2026-09-13 | 8 | ⭐본문(RAG·평가계약·코퍼스 데이터모델·결정론 라우팅·수치계약·대량QA·**드론 다중분광 원격탐사**) · projects 7([drone-multispectral-algae](domains/ai/ml/projects/drone-multispectral-algae/README.md) — SfM·정사합성/반사율·밴드정합/분할모델/**평가방법론**/파이프라인/오탐·스컴, 7,199줄) |
| └ [models](domains/ai/models/README.md) | active | 2026-08-16 | 2 | material 1 |
| [create](domains/create/README.md) | active | 2026-08-16 | 1 | — |
| ├ [video](domains/create/video/README.md) | active | 2026-10-11 | 19 | 항목 문서 14 + **skills/ 1종**(motion-video — 코드 모션 영상 SSOT, 전역 junction 배포) |
| ├ [web](domains/create/web/README.md) | active | 2026-08-16 | 142 | **skills/ 9종**(디자인 클러스터 SSOT — 전역 junction 배포) |
| ├ [app](domains/create/app/README.md) | active | 2026-08-16 | 1 | ⭐본문 |
| ├ [game](domains/create/game/README.md) | active | 2026-08-16 | 1 | ⭐본문 |
| ├ [product](domains/create/product/README.md) | active | 2026-08-26 | 1 | ⭐본문(기능명세·PRD·MVP·spec-driven OSS — 기계 = main/skills/specify) |
| ├ [slides](domains/create/slides/README.md) | active | 2026-07-12 | 1 | ⭐본문 |
| └ [automation](domains/create/automation/README.md) | active | 2026-08-16 | 1 | ⭐본문 |
| [invest](domains/invest/README.md) | active | 2026-08-18 | 6 | COMMON.md · **atlas/**(두 봇 구조 HTML) |
| ├ [agents](domains/invest/agents/README.md) | active | 2026-07-12 | 4 | 매매 에이전트 템플릿 3종(quant·onchain·strategy-reviewer) |
| ├ [crypto](domains/invest/crypto/README.md) | active | 2026-08-16 | 9 | references 2 · research 6 |
| └ [stocks](domains/invest/stocks/README.md) | active | 2026-08-16 | 13 | ideas 2 · **auto-trading 10**(STOCKBOT 코드-근거 문서) |

> 파일수 = 해당 폴더 재귀 총 파일(스킬 클러스터는 스크립트 포함). ⭐핵심 항목은 각 README 본문에 산다(파일 수에 안 잡힘). 슬롯 규칙 = [guide/GUIDE.md §1-2](guide/GUIDE.md).

## 2. 의도별 진입점

| 하려는 것 | 어디부터 |
|---|---|
| 📥 지식/자산 꺼내쓰기(흡수) | §1.5 색인 → [LEDGER.md](guide/LEDGER.md) → 해당 domain/main 자산 복사·참조 |
| 📤 내가 만든 걸 환류(기여) | [guide/GUIDE.md](guide/GUIDE.md) §2 환류 루프 → 일반화 → 배치 → LEDGER 등재 |
| 🔁 타프로젝트가 만든 패턴 채택 | `main/instructions/`·`domains/`에서 복사·각색 → LEDGER `adopted_by`에 내 프로젝트명 추가 |
| 🧰 핵심 명령어·스킬 | [main/skills/README.md](main/skills/README.md) 정석 데크(무브 하나=정석 파일 하나) |
| 🗣️ 어떤 작업에 뭘 얹고 어떻게 시킬까 | [guide/COMMANDING.md](guide/COMMANDING.md) 작업 지시 치트시트(대표님용 입력 가이드) |
| 🗺️ 크립토·주식봇 최종 형태·파일 연결 | [domains/invest/atlas/index.html](domains/invest/atlas/index.html) — 11층 목표형 + 구현 파일 지도 |
| 📚 새 완성도 팁 저장(기획서·PPT 등) | 해당 정석 파일에 절로 머지([write](main/skills/write/SKILL.md)·[present](main/skills/present/SKILL.md)) — 새 파일 금지 |
| 🔍 무료 도구/스킬/MCP 찾기 | `main/installed.yaml` |
| 🖥️ 앱으로 열람·질문·수집함 검토 | `aibrain-setup.exe` 설치(또는 [apps/aibrain-desktop](apps/aibrain-desktop/README.md) dev) — 대시보드·로컬 RAG 질문·지식 지도·수집함 검토 |

## 3. 양방향 흐름 (한 그림)
```
   외부(좋아요·repo·논문) ──INGEST──▶ ┌──────────────┐ ──ADOPT──▶ 프로젝트 B
                                       │   aibrain     │
   프로젝트 A ──CONTRIBUTE(환류)─────▶ │  (LEDGER)     │ ◀──CONTRIBUTE── 프로젝트 …
                                       └──────────────┘
   추적 = guide/LEDGER.md (origin: external|project:X · adopted_by: [채택 프로젝트])
```

## 4. 핵심 원칙 (문서 위생)
1. **중복은 하나로.** 새 항목·새 파일 전에 기존을 grep — 중복이면 기존을 업그레이드(머지), 구식이면 교체·삭제. 한 자료는 파이프에서 정확히 한 곳.
2. **환류는 일반화 후에만.** 프로젝트 경로·심볼·키 박힌 자산은 등재 금지.
3. **새 폴더·새 인덱스 남발 금지.** 탐색은 §1.5 색인 하나로 수렴 · 비슷한 문서는 기존 파일에 절 추가.
4. **빈 폴더·placeholder(TBD 골격) 금지.** 슬롯은 채울 때 생성.
5. **대량 변경 전 백업.** git(원격 = `github.com/ddolmange00/aibrain`).

현재 버전: `VERSION` 파일 참조.

## 5. 자동 수집 뇌

이 저장소 자체가 Obsidian 볼트입니다. `aibrain` 명령을 실행하면 설치된
`twitter-cli`로 내 X 좋아요를 멱등 동기화한 뒤 이 볼트를 엽니다. 자동 원천은
개인 로컬 자료라 Git에 올리지 않고, 검증·일반화된 지식만 기존 `domains`
정본에 승격합니다.

```powershell
# 전제: `aibrain` 명령 = ~/.local/bin/aibrain.cmd (루트 aibrain.ps1 호출).
# 새 머신에서 명령이 없으면: ~/.local/bin 을 PATH에 추가했는지 확인
#   [Environment]::SetEnvironmentVariable('Path', $env:Path + ';' + "$HOME\.local\bin", 'User')

# 최초 1회: Cookie-Editor에서 본인 x.com의 auth_token·ct0 값을 확인한 뒤
# 두 값을 숨김 프롬프트에 입력(DPAPI 암호화 저장)
aibrain auth-x-cli --screen-name ddolmange00

# 이후: 무료 CLI 좋아요 동기화 + Obsidian 열기(기본 12시간 쿨다운)
aibrain
aibrain sync --force             # 쿨다운 무시
aibrain sync --full --force      # CLI 안전 상한 200건

# 공식 유료 API는 자동 fallback하지 않으며 명시할 때만 사용
aibrain auth-x --client-id <X_CLIENT_ID>
aibrain sync --backend api --max-pages 1

# 과거 좋아요 초기 이관 / 조사 결과 유입
aibrain import-x-archive <archive.zip>
aibrain ingest <research.md>

# 어느 프로젝트에서든 읽기
aibrain search "찾을 내용" --format json
aibrain get x:post:<id> --format json
```

정본 경로는 `%AIBRAIN_HOME%`(=`~/database`)입니다. 상세 계약과 인증 절차는
[sources/twitter/README.md](sources/twitter/README.md), 검토 화면은
[guide/INBOX.base](guide/INBOX.base)를 봅니다.
