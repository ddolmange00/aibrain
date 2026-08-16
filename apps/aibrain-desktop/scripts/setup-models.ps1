[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    throw 'Ollama가 설치되어 있지 않습니다.'
}

$AppRoot = Split-Path -Parent $PSScriptRoot
ollama pull qwen3.5:9b
if ($LASTEXITCODE -ne 0) { throw 'qwen3.5:9b 설치에 실패했습니다.' }
ollama pull qwen3-embedding:0.6b
if ($LASTEXITCODE -ne 0) { throw 'qwen3-embedding:0.6b 설치에 실패했습니다.' }
ollama create aibrain -f (Join-Path $AppRoot 'ollama\Modelfile')
if ($LASTEXITCODE -ne 0) { throw 'aibrain 전용 모델 생성에 실패했습니다.' }

Write-Host 'aibrain 로컬 모델 준비 완료'
