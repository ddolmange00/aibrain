# aibrain Desktop

aibrain Markdown 폴더를 정본 데이터베이스로 사용하는 Windows 로컬 대시보드와 지식 질의 앱입니다.

## 구성

- Tauri v2 + React + TypeScript
- shadcn `nova` 디자인 시스템
- Rust Markdown 스캐너와 재생성 가능한 SQLite 검색 색인
- Ollama `aibrain`(`qwen3.5:9b`) 로컬 답변 모델
- Ollama `qwen3-embedding:0.6b` 선택적 의미 검색

원본 Markdown은 앱이 수정하지 않습니다. 앱 상태와 검색 색인은
`%LOCALAPPDATA%\aibrain\desktop.sqlite3`에 저장합니다.

## 개발

```powershell
cd apps\aibrain-desktop
npm install
pwsh -File scripts\setup-models.ps1
npm run tauri dev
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

## 수집함 검토 화면

`수집함 검토` 뷰는 `sources/inbox/items/`의 자동 수집물(X 좋아요 등)을 분류·상태별로
보여줍니다. frontmatter의 `status`(inbox/promoted/hold/rejected)·`category`·
`classification_confidence`를 읽기만 하며, 판정 기록은 수집 파이프라인(검수 세션)이
담당합니다. 대시보드의 `색인 갱신 필요` 배지는 파일 변경 후 검색 색인이 낡았음을
표시합니다(최신화 버튼으로 해소).

## 읽기와 저장 형식

- 자료 탐색 결과와 답변 근거를 누르면 저장된 Markdown 원문 전체를 앱 안에서 읽을 수 있습니다.
- 지식 지도는 개별 문서를 전부 원으로 펼치지 않고 폴더 계층을 드래그·확대축소 가능한 노드로 표시합니다.
- 새 자료의 원문 보존·한글 번역·백과사전형 문서 구조는 `main/instructions/KNOWLEDGE_FORMAT.md`를 따릅니다.

## 수집기 연결 경계

현재 앱 대기열은 `queue(source_kind, value, status, created_at)` 계약으로 분리되어
있습니다. X 좋아요 CLI 작업이 완료되면 원본 수집기를 고치지 않고 이 계약을 읽는
어댑터를 추가합니다. 앱의 `sources/twitter/` 직접 의존은 의도적으로 없습니다.
