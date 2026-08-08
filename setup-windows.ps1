[CmdletBinding()]
param(
    [switch]$SkipClaude,
    [switch]$SkipCodex,
    [switch]$VerifyOnly,
    [string]$ProfileRoot = $env:USERPROFILE
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$OutputEncoding = [Console]::OutputEncoding = [Text.UTF8Encoding]::new()

$RepoRoot = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\')
$ProfileRoot = [IO.Path]::GetFullPath($ProfileRoot).TrimEnd('\')
$CanonicalRoot = Join-Path $ProfileRoot 'aibrain'
$ClaudeRoot = Join-Path $ProfileRoot '.claude'
$CodexRoot = Join-Path $ProfileRoot '.codex'
$Utf8NoBom = [Text.UTF8Encoding]::new($false)
$Timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$BackupRoot = Join-Path $ProfileRoot ".aibrain\backups\$Timestamp"
$Failures = [Collections.Generic.List[string]]::new()

$ClaudeSkillNames = @(
    Get-ChildItem -Directory (Join-Path $RepoRoot 'main\skills') |
        Where-Object { $_.Name -ne '_vendor' -and (Test-Path (Join-Path $_.FullName 'SKILL.md')) } |
        Sort-Object Name |
        Select-Object -ExpandProperty Name
)

# Codex already ships first-party equivalents for these two. Installing the
# Claude-oriented copies would create duplicate triggers or invalid tool refs.
$CodexExcludedSkills = @('present', 'skill-creator')
$CodexSkillNames = @($ClaudeSkillNames | Where-Object { $_ -notin $CodexExcludedSkills })

function Write-Step([string]$Message) {
    Write-Host "[aibrain] $Message"
}

function Normalize-Path([string]$Path) {
    if ([string]::IsNullOrWhiteSpace($Path)) { return '' }
    return [IO.Path]::GetFullPath($Path).TrimEnd('\').ToLowerInvariant()
}

function Get-ItemEvenIfBroken([string]$Path) {
    return Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
}

function Get-LinkTarget([IO.FileSystemInfo]$Item) {
    if ($null -eq $Item -or $null -eq $Item.Target) { return '' }
    $target = @($Item.Target)[0]
    if (-not [IO.Path]::IsPathRooted($target)) {
        $target = Join-Path $Item.Parent.FullName $target
    }
    return [IO.Path]::GetFullPath($target)
}

function Remove-JunctionOnly([string]$Path) {
    $item = Get-ItemEvenIfBroken $Path
    if ($null -eq $item) { return }
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -eq 0) {
        throw "안전을 위해 실제 폴더는 덮어쓰지 않습니다: $Path"
    }
    [IO.Directory]::Delete($item.FullName)
}

function Ensure-Junction([string]$Path, [string]$Target) {
    $item = Get-ItemEvenIfBroken $Path
    if ($null -ne $item) {
        $actual = Get-LinkTarget $item
        if ((Normalize-Path $actual) -eq (Normalize-Path $Target)) { return }
        Remove-JunctionOnly $Path
    }
    $parent = Split-Path -Parent $Path
    [IO.Directory]::CreateDirectory($parent) | Out-Null
    New-Item -ItemType Junction -Path $Path -Target $Target | Out-Null
}

function Backup-File([string]$Path, [string]$Name) {
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { return }
    [IO.Directory]::CreateDirectory($BackupRoot) | Out-Null
    Copy-Item -LiteralPath $Path -Destination (Join-Path $BackupRoot $Name) -Force
}

function Set-ManagedBlock(
    [string]$Path,
    [string]$Begin,
    [string]$End,
    [string]$Body,
    [string]$BackupName
) {
    $content = if (Test-Path -LiteralPath $Path) {
        [IO.File]::ReadAllText($Path, [Text.Encoding]::UTF8)
    } else { '' }
    $block = "$Begin`n$($Body.Trim())`n$End"
    $pattern = '(?s)' + [regex]::Escape($Begin) + '.*?' + [regex]::Escape($End)
    if ([regex]::IsMatch($content, $pattern)) {
        $updated = [regex]::Replace($content, $pattern, [Text.RegularExpressions.MatchEvaluator]{ param($m) $block }, 1)
    } else {
        $updated = if ([string]::IsNullOrWhiteSpace($content)) { $block } else { $content.TrimEnd() + "`n`n" + $block }
    }
    if ($updated -ne $content) {
        Backup-File $Path $BackupName
        [IO.Directory]::CreateDirectory((Split-Path -Parent $Path)) | Out-Null
        [IO.File]::WriteAllText($Path, $updated.TrimEnd() + "`n", $Utf8NoBom)
    }
}

function Set-ClaudeConfig {
    [IO.Directory]::CreateDirectory($ClaudeRoot) | Out-Null
    foreach ($dir in @('skills', 'agents', 'workflows')) {
        [IO.Directory]::CreateDirectory((Join-Path $ClaudeRoot $dir)) | Out-Null
    }

    $claudeMd = Join-Path $ClaudeRoot 'CLAUDE.md'
    $legacy = if (Test-Path $claudeMd) { [IO.File]::ReadAllText($claudeMd, [Text.Encoding]::UTF8) } else { '' }
    if (-not $legacy.Contains('<!-- aibrain:begin -->')) {
        $withoutLegacyImport = [regex]::Replace(
            $legacy,
            '(?m)^\s*@[^\r\n]*aibrain[\\/]main[\\/]instructions[\\/]PRINCIPLES\.md\s*$\r?\n?',
            ''
        )
        if ($withoutLegacyImport -ne $legacy) {
            Backup-File $claudeMd 'claude-CLAUDE.md'
            [IO.File]::WriteAllText($claudeMd, $withoutLegacyImport.TrimEnd() + "`n", $Utf8NoBom)
        }
    }
    Set-ManagedBlock $claudeMd '<!-- aibrain:begin -->' '<!-- aibrain:end -->' @'
# aibrain SSOT

@~/aibrain/main/instructions/PRINCIPLES.md
'@ 'claude-CLAUDE.md'

    foreach ($name in $ClaudeSkillNames) {
        Ensure-Junction (Join-Path $ClaudeRoot "skills\$name") (Join-Path $CanonicalRoot "main\skills\$name")
    }

    foreach ($name in @('researcher.md', 'code-reviewer.md', 'test-auditor.md')) {
        $source = Join-Path $RepoRoot "main\agents\$name"
        $destination = Join-Path $ClaudeRoot "agents\$name"
        $needsCopy = -not (Test-Path $destination) -or (Get-FileHash $source).Hash -ne (Get-FileHash $destination).Hash
        if ($needsCopy) {
            Backup-File $destination "claude-agent-$name"
            Copy-Item -LiteralPath $source -Destination $destination -Force
        }
    }

    $workflowSource = Join-Path $RepoRoot 'main\agents\deep-review.js'
    $workflowDestination = Join-Path $ClaudeRoot 'workflows\deep-review.js'
    $needsWorkflowCopy = -not (Test-Path $workflowDestination) -or (Get-FileHash $workflowSource).Hash -ne (Get-FileHash $workflowDestination).Hash
    if ($needsWorkflowCopy) {
        Backup-File $workflowDestination 'claude-workflow-deep-review.js'
        Copy-Item -LiteralPath $workflowSource -Destination $workflowDestination -Force
    }

    $settingsPath = Join-Path $ClaudeRoot 'settings.json'
    $settings = if (Test-Path $settingsPath) {
        Get-Content -Raw -Encoding UTF8 $settingsPath | ConvertFrom-Json
    } else { [pscustomobject]@{} }
    $settingsChanged = $false
    if ($settings.PSObject.Properties.Name -contains 'teammateDefaultModel') {
        if ($settings.teammateDefaultModel -ne 'opus') {
            $settings.teammateDefaultModel = 'opus'
            $settingsChanged = $true
        }
    } else {
        $settings | Add-Member -NotePropertyName teammateDefaultModel -NotePropertyValue 'opus'
        $settingsChanged = $true
    }
    if ($settingsChanged -or -not (Test-Path $settingsPath)) {
        Backup-File $settingsPath 'claude-settings.json'
        [IO.File]::WriteAllText($settingsPath, ($settings | ConvertTo-Json -Depth 100) + "`n", $Utf8NoBom)
    }
}

function Convert-AgentToCodex([string]$Name, [string]$Description, [string]$SourcePath) {
    $body = [IO.File]::ReadAllText($SourcePath, [Text.Encoding]::UTF8)
    $body = [regex]::Replace($body, '(?s)\A---\r?\n.*?\r?\n---\r?\n', '')
    $body = [regex]::Replace($body, '(?s)<!--.*?-->\s*', '')
    $body = $body.Replace('~\aibrain', '~/aibrain')
    if ($body.Contains("'''")) { throw "Codex TOML로 변환할 수 없는 연속 작은따옴표가 있습니다: $SourcePath" }
    $hash = (Get-FileHash -Algorithm SHA256 $SourcePath).Hash.ToLowerInvariant()
    $safeDescription = $Description.Replace('\', '\\').Replace('"', '\"')
    return @"
# Generated by aibrain/setup-windows.ps1
# source-sha256: $hash
name = "$Name"
description = "$safeDescription"
sandbox_mode = "read-only"
developer_instructions = '''
이 파일은 aibrain의 Claude 에이전트를 Codex용으로 변환한 것입니다. Claude 전용 모델명과 도구명은 강제하지 말고, 현재 Codex 부모 세션의 모델·도구·상위 지침을 따르십시오.

$($body.Trim())
'''
"@
}

function Set-CodexConfig {
    foreach ($dir in @('', 'skills', 'agents')) {
        $path = if ($dir) { Join-Path $CodexRoot $dir } else { $CodexRoot }
        [IO.Directory]::CreateDirectory($path) | Out-Null
    }

    $codexPrinciples = [IO.File]::ReadAllText((Join-Path $RepoRoot 'main\instructions\CODEX.md'), [Text.Encoding]::UTF8)
    Set-ManagedBlock (Join-Path $CodexRoot 'AGENTS.md') '<!-- aibrain:begin -->' '<!-- aibrain:end -->' $codexPrinciples 'codex-AGENTS.md'

    foreach ($name in $CodexSkillNames) {
        Ensure-Junction (Join-Path $CodexRoot "skills\$name") (Join-Path $CanonicalRoot "main\skills\$name")
    }

    $agentSpecs = @(
        @{ Name='aibrain_researcher'; Description='Read-only internal codebase mapper that returns file-and-line evidence before implementation.'; Source='researcher.md' },
        @{ Name='aibrain_code_reviewer'; Description='Read-only adversarial reviewer focused on correctness, contract violations, wiring gaps, and concrete repros.'; Source='code-reviewer.md' },
        @{ Name='aibrain_test_auditor'; Description='Read-only test auditor that finds uncovered branches and false-comfort tests with failing-test sketches.'; Source='test-auditor.md' }
    )
    foreach ($spec in $agentSpecs) {
        $source = Join-Path $RepoRoot "main\agents\$($spec.Source)"
        $destination = Join-Path $CodexRoot "agents\$($spec.Name).toml"
        $generated = Convert-AgentToCodex $spec.Name $spec.Description $source
        $expected = $generated.TrimEnd() + "`n"
        $existing = if (Test-Path $destination) { [IO.File]::ReadAllText($destination, [Text.Encoding]::UTF8) } else { '' }
        if ($existing -ne $expected) {
            Backup-File $destination "codex-agent-$($spec.Name).toml"
            [IO.File]::WriteAllText($destination, $expected, $Utf8NoBom)
        }
    }
}

function Add-Failure([string]$Message) {
    $Failures.Add($Message)
    Write-Host "[FAIL] $Message" -ForegroundColor Red
}

function Assert-Junction([string]$Path, [string]$Target) {
    $item = Get-ItemEvenIfBroken $Path
    if ($null -eq $item) { Add-Failure "junction 없음: $Path"; return }
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -eq 0) { Add-Failure "junction이 아님: $Path"; return }
    $actual = Get-LinkTarget $item
    if ((Normalize-Path $actual) -ne (Normalize-Path $Target)) {
        Add-Failure "junction target 불일치: $Path -> $actual"
    }
}

function Verify-Setup {
    Assert-Junction $CanonicalRoot $RepoRoot

    if (-not $SkipClaude) {
        $claudeMd = Join-Path $ClaudeRoot 'CLAUDE.md'
        if (-not (Test-Path $claudeMd) -or -not ([IO.File]::ReadAllText($claudeMd).Contains('@~/aibrain/main/instructions/PRINCIPLES.md'))) {
            Add-Failure 'Claude 전역 PRINCIPLES import가 없습니다.'
        }
        foreach ($name in $ClaudeSkillNames) {
            $path = Join-Path $ClaudeRoot "skills\$name"
            Assert-Junction $path (Join-Path $CanonicalRoot "main\skills\$name")
            if (-not (Test-Path (Join-Path $path 'SKILL.md'))) { Add-Failure "Claude skill 읽기 실패: $name" }
        }
        foreach ($name in @('researcher.md', 'code-reviewer.md', 'test-auditor.md')) {
            $source = Join-Path $RepoRoot "main\agents\$name"
            $destination = Join-Path $ClaudeRoot "agents\$name"
            if (-not (Test-Path $destination) -or (Get-FileHash $source).Hash -ne (Get-FileHash $destination).Hash) {
                Add-Failure "Claude agent 불일치: $name"
            }
        }
        $source = Join-Path $RepoRoot 'main\agents\deep-review.js'
        $destination = Join-Path $ClaudeRoot 'workflows\deep-review.js'
        if (-not (Test-Path $destination) -or (Get-FileHash $source).Hash -ne (Get-FileHash $destination).Hash) {
            Add-Failure 'Claude deep-review.js 불일치'
        }
        try {
            $settings = Get-Content -Raw -Encoding UTF8 (Join-Path $ClaudeRoot 'settings.json') | ConvertFrom-Json
            if ($settings.teammateDefaultModel -ne 'opus') { Add-Failure 'Claude teammateDefaultModel이 opus가 아닙니다.' }
        } catch { Add-Failure "Claude settings.json 파싱 실패: $($_.Exception.Message)" }
    }

    if (-not $SkipCodex) {
        $codexAgents = Join-Path $CodexRoot 'AGENTS.md'
        $expected = [IO.File]::ReadAllText((Join-Path $RepoRoot 'main\instructions\CODEX.md'), [Text.Encoding]::UTF8).Trim()
        if (-not (Test-Path $codexAgents) -or -not ([IO.File]::ReadAllText($codexAgents, [Text.Encoding]::UTF8).Contains($expected))) {
            Add-Failure 'Codex 전역 AGENTS.md가 현재 CODEX.md와 동기화되지 않았습니다.'
        }
        foreach ($name in $CodexSkillNames) {
            $path = Join-Path $CodexRoot "skills\$name"
            Assert-Junction $path (Join-Path $CanonicalRoot "main\skills\$name")
            if (-not (Test-Path (Join-Path $path 'SKILL.md'))) { Add-Failure "Codex skill 읽기 실패: $name" }
        }
        foreach ($name in @('aibrain_researcher', 'aibrain_code_reviewer', 'aibrain_test_auditor')) {
            $path = Join-Path $CodexRoot "agents\$name.toml"
            if (-not (Test-Path $path)) { Add-Failure "Codex agent 없음: $name" }
        }
    }

    if ($Failures.Count -gt 0) {
        throw "aibrain 검증 실패 $($Failures.Count)건"
    }
    Write-Step "검증 통과: canonical root 1, Claude skills $($ClaudeSkillNames.Count), Codex skills $($CodexSkillNames.Count), agents 3+3"
}

Write-Step "repo=$RepoRoot"
Write-Step "profile=$ProfileRoot"

if (-not $VerifyOnly) {
    Write-Step 'canonical ~/aibrain junction 구성'
    Ensure-Junction $CanonicalRoot $RepoRoot
    if (-not $SkipClaude) { Write-Step 'Claude 전역 지침·스킬·에이전트 구성'; Set-ClaudeConfig }
    if (-not $SkipCodex) { Write-Step 'Codex 전역 지침·스킬·에이전트 구성'; Set-CodexConfig }
    if (Test-Path $BackupRoot) { Write-Step "기존 파일 백업=$BackupRoot" }
}

Verify-Setup
