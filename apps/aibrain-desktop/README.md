# DATABASE · aibrain Web

aibrain Markdown 폴더를 정본 데이터베이스로 사용하는 Windows 로컬 대시보드와 지식 질의 앱입니다.

## 현재 화면과 배포 경로 — DATABASE

사용자 승인 디자인(2026-09-25)의 DATABASE 이름·레이어 로고·이미지형 문서집·상단 검색을 적용했습니다. 책장 효과의 과한 표지 회전과 홍보 헤더는 제거하고 문서집 열기·문서 읽기·분야 필터·목록 보기를 유지합니다. 표지 이미지는 사용자가 제공한 화면의 장식 영역을 추출한 것이며 문서의 내용·검증 상태를 의미하지 않습니다. 문서 수는 기존 API의 실데이터입니다.

`새 문서 추가`는 기존 수집 대기열 등록 화면으로 이동합니다. 상단 검색 및 본문 검색 연결, Ctrl/Cmd+K 초점 이동, 최근 수정순/제목순/문서수 정렬을 제공합니다. 미측정 저장공간 할당량, 미구현 휴지통·즐겨찾기는 장식용 작동 버튼으로 만들지 않습니다. 지식 지도와 팀 인텔리전스는 복원하지 않습니다.

현재 사용하는 화면은 `http://127.0.0.1:9110/#/library`의 웹 화면입니다. 같은 이름의 `src-tauri/target/release/aibrain-desktop.exe`가 `--serve --dist .../dist`로 실행되는 것은 Rust HTTP 서버이며 설치형 창과 다릅니다. 프런트엔드 변경은 실제 저장소 경로에서 `npm run build`로 dist를 갱신한 뒤 브라우저를 새로고침하면 반영됩니다. 설치형 패키지 교체는 이 경로에 필요하지 않습니다.

확인한 `aibrain.bat`은 실행 때 프런트엔드를 빌드합니다. 이 저장소의 core.hooksPath는 미설정이고 기본 훅 디렉터리에는 sample만 있으며 GitHub Actions 실행 기록도 0건입니다. 따라서 commit/push만으로 자동 배포된다고 안내하지 않습니다. GitHub 저장과 웹 빌드를 구분합니다. 과거 설치본 0.2.0은 이 호스트 설치 목록/디스크에 남아 있지만 현재 9110 서버와는 다른 파일입니다. 데이터베이스가 같은 디렉터리에 있으므로 폴더째 삭제하지 않습니다.

아래 설치·Tauri 패키징 설명은 이전 배포 경로의 참고이며 현재 웹 UI 업데이트에 필수 절차가 아닙니다.

## 구성

- Tauri v2 + React + TypeScript
- shadcn `nova` 디자인 시스템
- Rust Markdown 스캐너와 재생성 가능한 SQLite 검색 색인
- Ollama `aibrain`(`qwen3.5:9b`) 로컬 답변 모델
- Ollama `qwen3-embedding:0.6b` 선택적 의미 검색

원본 Markdown은 앱이 수정하지 않습니다. 앱 상태와 검색 색인은
`%LOCALAPPDATA%\aibrain\desktop.sqlite3`에 저장합니다.

## 개발 — 수정 즉시 반영

평소 작업은 **개발 모드**로 연다. 설치본(exe)은 빌드 시점에 고정되므로 소스를
고쳐도 다시 빌드해 교체하기 전까지 옛 화면이 뜬다.

```powershell
pwsh -File apps\aibrain-desktop\start-dev.ps1
```

| 무엇을 고치면 | 언제 반영되나 |
|---|---|
| React · CSS | 저장 즉시 (Vite HMR, 재시작 없음) |
| Rust | 저장하면 자동 재컴파일 후 앱만 재시작 |
| 데이터 파일(`main/teams/**`) | 런타임에 읽으므로 즉시 |

데이터베이스는 설치본과 같은 `%LOCALAPPDATA%\aibrain\desktop.sqlite3`를 쓰므로
개발 모드와 설치본이 같은 내용을 본다.

최초 1회 준비:

```powershell
cd apps\aibrain-desktop
npm install
pwsh -File scripts\setup-models.ps1
```

개발 모드 없이 앱을 쓰고 싶을 때만 설치본을 갱신한다(백업 후 교체, 몇 분 소요):

```powershell
pwsh -File apps\aibrain-desktop\build-install.ps1
```

## 검증과 빌드

```powershell
npm run build
cargo test --manifest-path src-tauri\Cargo.toml --lib
npm run tauri build -- --bundles nsis
```

첫 실행 후 `색인 새로고침`은 키워드 색인을 즉시 만듭니다. `의미 색인`은 전체
문서를 로컬 임베딩하며 첫 실행에 수분이 걸릴 수 있습니다. 같은 내용의 임베딩은
다음 색인 갱신에서 재사용합니다.

## 서재와 관리실의 경계

팀 인텔리전스·지식 지도 화면은 2026-09-25 사용자 요청으로 제거했습니다. 지침·스킬·연결 도구 조회는 관리실이 소유합니다. 팀의 과거 기록·원본 자산과 서재가 사용하는 문서 목록 API는 삭제하지 않았습니다.

## 수집함 검토 화면

`수집함 검토` 뷰는 `sources/inbox/items/`의 자동 수집물(X 좋아요 등)을 분류·상태별로
보여줍니다. frontmatter의 `status`(inbox/promoted/hold/rejected)·`category`·
`classification_confidence`를 읽기만 하며, 판정 기록은 수집 파이프라인(검수 세션)이
담당합니다. 대시보드의 `색인 갱신 필요` 배지는 파일 변경 후 검색 색인이 낡았음을
표시합니다(최신화 버튼으로 해소).

## 읽기와 저장 형식

- 자료 탐색 결과와 답변 근거를 누르면 저장된 Markdown 원문 전체를 앱 안에서 읽을 수 있습니다.
- 새 자료의 원문 보존·한글 번역·백과사전형 문서 구조는 `main/instructions/KNOWLEDGE_FORMAT.md`를 따릅니다.

## 수집기 연결 경계

현재 앱 대기열은 `queue(source_kind, value, status, created_at)` 계약으로 분리되어
있습니다. X 좋아요 CLI 작업이 완료되면 원본 수집기를 고치지 않고 이 계약을 읽는
어댑터를 추가합니다. 앱의 `sources/twitter/` 직접 의존은 의도적으로 없습니다.

## 책장형 서재 — 1차 구현 (2026-09-25)

기본 화면은 `#/library`입니다. 기존 `knowledge_map`의 실물 문서 목록을 분야별 문서집으로 표현하며 원본 파일을 이동·복제·수정하지 않습니다. 폴더 기반 분류이지 새 의미 분류·내용 검증·2차 해석의 완료를 뜻하지 않습니다.

- 책장/목록 전환, 분야·제목 필터, 파일집 hover/focus 효과와 펼침, 문서집 내 검색·분할 표시를 제공합니다.
- 문서를 선택하면 넓은 읽기 드로어로 전환됩니다. 읽기용 본문과 파일 원문을 전환할 수 있습니다.
- `#/manage`는 공통 지침·스킬·연결 도구의 등록 기록을 읽습니다. 외부 배포본·현재 세션 적용·MCP 실연결은 미실측입니다.
- 문서 새로 읽기는 목록/검색 색인을 갱신합니다. 자동 임베딩 생성이나 LLM 답변을 시작하지 않습니다.
- Commander Center 공통 셸 통합, 원문 교차해석·지식 합성, 분류 편집·승격/보류 작업, 읽기 위치 지속 저장은 후속 구현입니다. 질문 화면만 유지하며 팀/지도 화면은 관리실과 서재로 대체했습니다.

### 이 호스트의 웹 미리보기

빌드는 junction 별칭이 아니라 실제 경로에서 실행합니다. 기존 Rust 서버의 루트 경로 비교 문제를 피하려면 `AIBRAIN_HOME`을 명시합니다. 이 값은 비밀값이 아닌 문서 루트입니다.

```powershell
$env:AIBRAIN_HOME = 'C:\Users\ddolm\orca\database'
Set-Location "$env:AIBRAIN_HOME\apps\aibrain-desktop"
npm.cmd run build
.\src-tauri\target\release\aibrain-desktop.exe --serve --port 9110 --dist .\dist
```

접속 = `http://127.0.0.1:9110/#/library`. 로컬 PC 전용이며 외부 공개·tailnet 프록시는 설정하지 않았습니다. 현재 웹 UI는 dist 빌드로 갱신합니다.

브라우저 동작 점검은 `node scripts/library-ui-smoke.mjs <증거 디렉터리>`로 실행합니다. 실제 API를 사용하는 화면 검사이며 자료 승격·삭제·모델 추론을 실행하지 않습니다.
