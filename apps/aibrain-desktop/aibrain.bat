@echo off
rem ASCII only on purpose: cmd.exe desyncs its batch parser on multi-byte text,
rem which silently executes fragments of lines. Keep every character here 7-bit.
setlocal enabledelayedexpansion
cd /d "%~dp0"

set "PORT=9110"
set "URL=http://127.0.0.1:%PORT%/"
set "EXE=src-tauri\target\release\aibrain-desktop.exe"

echo [aibrain] building the frontend (refreshing dist)...
call npm run build
if errorlevel 1 (
  echo [aibrain] npm run build failed. See the errors above.
  pause
  exit /b 1
)

if not exist "%EXE%" (
  echo [aibrain] server binary missing, compiling once. This takes a few minutes...
  cargo build --release --manifest-path src-tauri\Cargo.toml
  if errorlevel 1 (
    echo [aibrain] cargo build --release failed.
    pause
    exit /b 1
  )
)

curl -s -m 2 -o nul "%URL%healthz"
if errorlevel 1 (
  echo [aibrain] starting the server on port %PORT%...
  start "aibrain serve" "%EXE%" --serve --port %PORT% --dist "%CD%\dist"
  set "READY="
  for /l %%i in (1,1,30) do (
    if not defined READY (
      curl -s -m 2 -o nul "%URL%healthz" && set "READY=1"
      if not defined READY ping -n 2 127.0.0.1 >nul
    )
  )
  if not defined READY (
    echo [aibrain] the server did not answer. Log: %TEMP%\aibrain-serve.log
    pause
    exit /b 1
  )
) else (
  echo [aibrain] reusing the server that is already running.
)

set "EDGE="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined EDGE if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"

if defined EDGE (
  start "" "!EDGE!" --app=%URL% --window-size=1560,1000
) else (
  echo [aibrain] Edge not found, opening the default browser.
  start "" "%URL%"
)

echo [aibrain] ready at %URL% - edit the sources and run this file again to pick them up.
endlocal
exit /b 0
