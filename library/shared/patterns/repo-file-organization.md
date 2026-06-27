---
type: pattern
status: active
origin: project:crypto
maturity: A
updated: 2026-06-27
tags: [aibrain, pattern, repo-hygiene, file-organization, governance]
---

# 패턴: 레포 파일조직 + 문서 거버넌스 + sprawl 억제

> 출처: CRYPTO_PROJECT 파일조직 캠페인(Phase A~D, 2026-06-27). 일반화 = 프로젝트 특수 경로/이름 제거.
> 적용 대상: 루트가 산개하고 문서·스크립트가 더미로 쌓이는 모든 레포. 채택 = 이 파일을 프로젝트로 복사·각색 + [[ABSORPTION_LEDGER]] §1-c adopted_by 에 프로젝트명 추가.

## 문제 (증상)

- 루트에 `app_*.py`·스크립트 수십~수백 개 flat → 무엇이 어디 있는지 탐색 불가.
- 새 파일이 "아무데나" 생김(규칙 부재) → 증식·미아.
- 문서가 계속 쌓이는데 색인 없음 → 찾기 어려움.

## 해법 (4단계 — 위험도 순)

### A. 레이어 분리 (앱/런타임 ↔ 도메인 로직)
앱/런타임 오케스트레이션 파일(엔트리에서 import되는 러너·루프·명령)을 `app/`(또는 `<name>_app/`) 패키지로,
도메인 로직은 `<domain>/<layer>/` 로. **루트엔 엔트리포인트 + 설정만.**

### B. flat 디렉터리 → 카테고리 서브폴더 (★ blast-radius 큼 — 단독세션 권장)
`scripts/` 등 거대 flat → 접두어/관심사 서브폴더(예: analysis·ops·diagnostics·llm·viz·research).
**heavily-imported 디렉터리는 이동 전 blast radius 전수 측정**(추정 금지):

> **이동 체크리스트 (한 단계 깊어질 때 깨지는 것들):**
> 1. **import 3형태** — `from pkg.X`·`from pkg import X`·파일경로 로더(spec_from_file_location). 전부 카테고리 경로로.
> 2. **`__file__` 기반 PROJECT_ROOT 계산** — `parent.parent`→`parent.parent.parent`, `parents[1]`→`parents[2]`, `dirname(dirname())`→ 한 겹 추가. **직접실행 경로가 진짜 지뢰**(테스트가 안 잡음).
> 3. **`.sh` 의 `cd "$(dirname "$0")/.."`** → `/../..` (스크립트가 깊어진 만큼).
> 4. **hook/CI 하드코딩 경로** — 안전검사·linter가 파일을 *경로로* import/subprocess 하면 갱신(self-인식 경로 포함).
> 5. **권한/설정 글롭·문서 실행명령** — `settings`·`AGENTS`·커맨드의 `python pkg/X.py` 경로.
> 6. **namespace package** — `__init__.py` 없이 import되면 서브폴더도 `__init__` 불요(현 메커니즘 유지).
>
> **검증 게이트:** 이동 전 baseline(pytest EXIT·앱 import·health) 캡처 → 이동·갱신 후 동일 확인 + 직접실행 스모크 몇 개 + 안전스캔.

### C. 문서 배치 SSOT + frontmatter 의무
`DOC_PLACEMENT` 류 1장: 관심사별 단일 SSOT 표(phase board·설계·작업기록·결과·레퍼런스) + "귀속 안 되면 만들지 마라" 철칙.
신규 .md = frontmatter 의무(`type·status·updated·tags`) → Obsidian Dataview 색인 키 = 탐색 자동화.
**코드 배치 규칙도 같은 문서에**: 도메인→`<domain>/<layer>`, 앱→`app/`, 스크립트→`scripts/<category>`, 루트=엔트리+설정.

### D. sprawl 억제 — "있다 ≠ 보인다"
대량 raw 자산(통째 clone된 repo 등)은 `_vendor/` 로 격리(보존, 삭제 아님).
**탐색 경로 = 단일 INDEX(MOC) + 큐레이트 레지스트리뿐**, 폴더 직접 뒤지기 금지.
그래프/검색 도구(Obsidian `userIgnoreFilters` 등)에서 `_vendor/` 제외 → 한눈 뷰엔 등록·고성숙(A/B) 자산만.
(선택) 비차단 hook: 규정 폴더 밖(루트 등) 신규 .md 생성 시 알림(강제 아님).

## 권장 순서
A(레이어 분리) → C(배치 규칙 고정) → B(flat 카테고리화, 단독세션) → D(sprawl 격리). 각 단계 가역(git) + 검증 게이트.

## 안티패턴
- 측정 없이 대량 이동(import/sys.path/.sh/hook 참조 깨짐).
- 새 폴더·새 인덱스 남발(찾을 곳이 늘어 오히려 sprawl).
- raw 자산을 메인 뷰에 노출(수천 파일이 그래프/검색 오염).
