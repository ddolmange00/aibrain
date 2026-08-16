[CmdletBinding()]
param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$AibrainArgs = @()
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$OutputEncoding = [Console]::OutputEncoding = [Text.UTF8Encoding]::new()

$RepoRoot = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\')
$env:AIBRAIN_HOME = $RepoRoot
$Intake = Join-Path $RepoRoot 'sources\twitter\intake.py'
$OpenVault = $AibrainArgs.Count -eq 0
[string[]]$EffectiveArgs = if ($OpenVault) { @('sync') } else { @($AibrainArgs) }

& python $Intake @EffectiveArgs
$code = $LASTEXITCODE
if ($code -ne 0) { exit $code }

if ($OpenVault) {
    $target = [Uri]::EscapeDataString((Join-Path $RepoRoot 'guide\INDEX.md'))
    Start-Process "obsidian://open?path=$target"
}
