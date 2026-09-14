# aibrain 데스크톱 — 설치본 갱신
#
# 평소 작업은 start-dev.ps1 로 한다(수정 즉시 반영). 이 스크립트는 개발 모드 없이
# 앱을 쓰고 싶을 때만 쓴다 — release 빌드는 몇 분 걸린다.
#
# 하는 일: release 빌드 → 실행 중이면 중단 → 기존 exe 백업 → 교체 → 검증

$ErrorActionPreference = 'Stop'
$appRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$installDir = Join-Path $env:LOCALAPPDATA 'aibrain'
$installed = Join-Path $installDir 'aibrain-desktop.exe'
$built = Join-Path $appRoot 'src-tauri\target\release\aibrain-desktop.exe'

$running = Get-Process -Name 'aibrain-desktop' -ErrorAction SilentlyContinue
if ($running) {
    Write-Host "[aibrain] 앱이 실행 중입니다(PID $($running.Id -join ', ')). 닫은 뒤 다시 실행하십시오." -ForegroundColor Yellow
    exit 1
}

Write-Host '[aibrain] release 빌드 — 몇 분 걸립니다'
Set-Location -LiteralPath $appRoot
npm run tauri build
if ($LASTEXITCODE -ne 0) { throw "빌드 실패 (exit $LASTEXITCODE)" }
if (-not (Test-Path $built)) { throw "빌드 산출물을 찾지 못했습니다: $built" }

if (Test-Path $installed) {
    $backupDir = Join-Path $installDir ("backups\install-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
    New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
    Copy-Item -LiteralPath $installed -Destination (Join-Path $backupDir 'aibrain-desktop.exe')
    Write-Host "[aibrain] 기존 설치본 백업: $backupDir"
} else {
    New-Item -ItemType Directory -Force -Path $installDir | Out-Null
}

Copy-Item -LiteralPath $built -Destination $installed -Force
$stamp = (Get-Item $installed).LastWriteTime.ToString('yyyy-MM-dd HH:mm')
Write-Host "[aibrain] 설치본 교체 완료 — $installed ($stamp)" -ForegroundColor Green
