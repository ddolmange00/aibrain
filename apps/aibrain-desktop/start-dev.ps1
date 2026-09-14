# aibrain 데스크톱 — 개발 모드 실행
#
# 설치본(exe)과 달리 소스를 고치면 그 자리에서 반영된다.
#   React/CSS  → 저장 즉시 (Vite HMR, 재시작 없음)
#   Rust       → 저장하면 자동 재컴파일 후 앱만 재시작
#   데이터 파일 → 런타임에 읽으므로 즉시 (main/teams/*, archives/*)
#
# 데이터베이스는 설치본과 같은 %LOCALAPPDATA%\aibrain\desktop.sqlite3 를 쓴다.
# 따라서 개발 모드에서 본 내용과 설치본에서 본 내용이 같다.
#
# 설치본을 최신으로 갱신할 때만 build-install.ps1 을 쓴다.

$appRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $appRoot
npm run tauri dev
