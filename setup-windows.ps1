[CmdletBinding()]
param(
    [switch]$SkipClaude,
    [switch]$SkipCodex,
    [switch]$InstallTools,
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
$SharedAgentSkillRoot = Join-Path $ProfileRoot '.agents\skills'
$LocalBin = Join-Path $ProfileRoot '.local\bin'
$Utf8NoBom = [Text.UTF8Encoding]::new($false)
$Timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$BackupRoot = Join-Path $ProfileRoot ".aibrain\backups\$Timestamp"
$Failures = [Collections.Generic.List[string]]::new()
# 모델은 작업별로 선택한다. 이전 설치판의 서브에이전트 일괄 강제만 제거한다.
$RetiredSubagentModelEnv = @('CLAUDE_CODE_SUBAGENT_MODEL', 'CLAUDE_CODE_SUBAGENT_MODEL_FORCE')
$WigoloSkillNames = @(
    'wigolo', 'wigolo-agent', 'wigolo-cache', 'wigolo-crawl', 'wigolo-diff',
    'wigolo-extract', 'wigolo-fetch', 'wigolo-find-similar', 'wigolo-research',
    'wigolo-search', 'wigolo-watch'
)
$CodexAgentSpecs = @(
    @{ Name='aibrain_researcher'; Description='Read-only internal codebase mapper that returns file-and-line evidence before implementation.'; Source='researcher.md' },
    @{ Name='aibrain_code_reviewer'; Description='Read-only adversarial reviewer focused on correctness, contract violations, wiring gaps, and concrete repros.'; Source='code-reviewer.md' },
    @{ Name='aibrain_test_auditor'; Description='Read-only test auditor that finds uncovered branches and false-comfort tests with failing-test sketches.'; Source='test-auditor.md' }
)

$ClaudeSkillNames = @(
    Get-ChildItem -Directory (Join-Path $RepoRoot 'main\skills') |
        Where-Object { $_.Name -ne '_vendor' -and (Test-Path (Join-Path $_.FullName 'SKILL.md')) } |
        Sort-Object Name |
        Select-Object -ExpandProperty Name
)

# 도메인 스킬 클러스터(SSOT=domains/create/web/skills — LEDGER 108행 "전역 배포" 계약의 집행부)
$DesignSkillNames = @(
    Get-ChildItem -Directory (Join-Path $RepoRoot 'domains\create\web\skills') -ErrorAction SilentlyContinue |
        Where-Object { Test-Path (Join-Path $_.FullName 'SKILL.md') } |
        Sort-Object Name |
        Select-Object -ExpandProperty Name
)

# Agent Skills 공용 경로에는 harness-neutral 스킬만 노출한다. review-animations는
# Claude의 explicit-only frontmatter 계약을 사용하므로 공용 배포에서 제외한다.
$SharedDesignSkillNames = @($DesignSkillNames | Where-Object { $_ -ne 'review-animations' })

# Codex already ships first-party equivalents for these two. Installing the
# Claude-oriented copies would create duplicate triggers or invalid tool refs.
$CodexExcludedSkills = @('present')
$CodexSkillNames = @($ClaudeSkillNames | Where-Object { $_ -notin $CodexExcludedSkills })

function Write-Step([string]$Message) {
    Write-Host "[aibrain] $Message"
}

function Refresh-ProcessPath {
    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $seen = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    $parts = [Collections.Generic.List[string]]::new()
    foreach ($entry in @($userPath, $machinePath, $env:PATH) -split ';') {
        if ([string]::IsNullOrWhiteSpace($entry)) { continue }
        $expanded = [Environment]::ExpandEnvironmentVariables($entry).Trim()
        if ($seen.Add($expanded)) { $parts.Add($entry.Trim()) }
    }
    $env:PATH = $parts -join ';'
}

function Set-UserEnvironment([string]$Name, [string]$Value) {
    [Environment]::SetEnvironmentVariable($Name, $Value, 'User')
    Set-Item -Path "Env:$Name" -Value $Value
}

function Ensure-UserPathEntry([string]$Path) {
    $resolved = [IO.Path]::GetFullPath($Path).TrimEnd('\')
    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $parts = @($userPath -split ';' | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
    if (-not ($parts | Where-Object { ([IO.Path]::GetFullPath([Environment]::ExpandEnvironmentVariables($_)).TrimEnd('\')) -eq $resolved })) {
        [Environment]::SetEnvironmentVariable('Path', (@($parts + $resolved) -join ';'), 'User')
    }
    Refresh-ProcessPath
}

function Invoke-NativeChecked([string]$Command, [string[]]$Arguments) {
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "명령 실패(exit=$LASTEXITCODE): $Command $($Arguments -join ' ')"
    }
}

function Ensure-WingetPackage([string]$Id) {
    & winget list --id $Id --exact --source winget --accept-source-agreements | Out-Host
    if ($LASTEXITCODE -eq 0) {
        Write-Step "winget package 확인: $Id"
        return
    }
    Invoke-NativeChecked 'winget' @('install', '--id', $Id, '--exact', '--source', 'winget', '--accept-package-agreements', '--accept-source-agreements', '--silent')
}

function Get-DirectoryFingerprint([string]$Path) {
    $builder = [Text.StringBuilder]::new()
    foreach ($file in Get-ChildItem -LiteralPath $Path -File -Recurse | Sort-Object FullName) {
        $relative = [IO.Path]::GetRelativePath($Path, $file.FullName).Replace('\', '/')
        [void]$builder.AppendLine("$relative`:$((Get-FileHash -Algorithm SHA256 $file.FullName).Hash)")
    }
    $sha = [Security.Cryptography.SHA256]::Create()
    try {
        return [Convert]::ToHexString($sha.ComputeHash($Utf8NoBom.GetBytes($builder.ToString())))
    } finally {
        $sha.Dispose()
    }
}

function Install-GitHubSkill(
    [string]$Repo,
    [string]$SkillPath,
    [string[]]$DestinationRoots
) {
    $tempParent = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
    $tempRoot = Join-Path $tempParent "aibrain-skill-$PID-$([guid]::NewGuid().ToString('N'))"
    try {
        Invoke-NativeChecked 'git' @('clone', '--quiet', '--depth', '1', "https://github.com/$Repo.git", $tempRoot)
        $source = Join-Path $tempRoot $SkillPath
        if (-not (Test-Path (Join-Path $source 'SKILL.md'))) {
            throw "GitHub skill 경로에 SKILL.md가 없습니다: $Repo/$SkillPath"
        }
        $name = Split-Path -Leaf $SkillPath
        foreach ($root in $DestinationRoots) {
            [IO.Directory]::CreateDirectory($root) | Out-Null
            $destination = Join-Path $root $name
            if (Test-Path -LiteralPath $destination) {
                $item = Get-ItemEvenIfBroken $destination
                $same = (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -eq 0) -and
                    ((Get-DirectoryFingerprint $source) -eq (Get-DirectoryFingerprint $destination))
                if ($same) { continue }
                $scopeName = if ((Normalize-Path $root) -eq (Normalize-Path (Join-Path $ClaudeRoot 'skills'))) { 'claude' } else { 'codex' }
                Backup-And-RemoveDirectory $destination "external-skill-updates\$scopeName\$name"
            }
            Copy-Item -LiteralPath $source -Destination $destination -Recurse
        }
    } finally {
        $resolvedTemp = [IO.Path]::GetFullPath($tempRoot)
        if ($resolvedTemp.StartsWith($tempParent + '\', [StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $resolvedTemp)) {
            Remove-Item -LiteralPath $resolvedTemp -Recurse -Force
        }
    }
}

function Install-WindowsTools {
    Refresh-ProcessPath

    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        throw 'winget이 없습니다. Microsoft App Installer를 먼저 설치해야 합니다.'
    }

    Write-Step 'Windows 선행 도구 설치/갱신'
    foreach ($id in @(
        'Git.Git', 'GitHub.cli', 'OpenJS.NodeJS.LTS', 'Python.Python.3.12',
        'BurntSushi.ripgrep.MSVC', 'astral-sh.uv', 'Microsoft.PowerShell'
    )) {
        Ensure-WingetPackage $id
    }
    if (-not $SkipClaude) {
        Ensure-WingetPackage 'Anthropic.ClaudeCode'
    }
    Refresh-ProcessPath

    Write-Step '공용 CLI 설치/갱신'
    Invoke-NativeChecked 'npm' @('install', '--global', '--allow-scripts=@jackwener/opencli', '@jackwener/opencli@1.8.6')
    if (-not $SkipCodex -and -not (Get-Command codex -ErrorAction SilentlyContinue)) {
        Invoke-NativeChecked 'npm' @('install', '--global', '@openai/codex@0.147.0')
    }
    Refresh-ProcessPath

    Write-Step 'Agent Reach·OpenCLI 채널 설치'
    if (-not (Get-Command agent-reach -ErrorAction SilentlyContinue)) {
        Invoke-NativeChecked 'uv' @('tool', 'install', 'https://github.com/Panniantong/agent-reach/archive/main.zip')
    }
    Refresh-ProcessPath
    Invoke-NativeChecked 'agent-reach' @('install', '--env=auto', '--system', '--channels=all')
    Set-UserEnvironment 'CLAUDE_CODE_USE_POWERSHELL_TOOL' '1'

    Write-Step 'Codex/Claude 보조 스킬 설치'
    $skillRoots = @()
    if (-not $SkipClaude) { $skillRoots += (Join-Path $ClaudeRoot 'skills') }
    if (-not $SkipCodex) { $skillRoots += (Join-Path $CodexRoot 'skills') }
    Install-GitHubSkill 'jackwener/opencli' 'skills/opencli-browser' $skillRoots

    # 웹 검색·가져오기는 moli 스킬로 고정한다 — 검색용 MCP 서버(exa·wigolo·linkedin)는 두지 않는다.
    if (-not $SkipClaude -and (Get-Command claude -ErrorAction SilentlyContinue)) {
        Write-Step 'Claude 검색용 MCP 해제'
        foreach ($server in @('exa', 'wigolo')) {
            & claude mcp get $server *> $null
            if ($LASTEXITCODE -eq 0) { Invoke-NativeChecked 'claude' @('mcp', 'remove', '--scope', 'user', $server) }
        }
    }
    if (-not $SkipCodex -and (Get-Command codex -ErrorAction SilentlyContinue)) {
        Write-Step 'Codex 검색용 MCP 해제'
        foreach ($server in @('exa', 'wigolo', 'linkedin')) {
            & codex mcp get $server *> $null
            if ($LASTEXITCODE -eq 0) { Invoke-NativeChecked 'codex' @('mcp', 'remove', $server) }
        }
    }
}

function Normalize-Path([string]$Path) {
    if ([string]::IsNullOrWhiteSpace($Path)) { return '' }
    return [IO.Path]::GetFullPath($Path).TrimEnd('\').ToLowerInvariant()
}

function Normalize-JunctionTarget([string]$Path) {
    $normalized = Normalize-Path $Path
    $canonical = Normalize-Path $CanonicalRoot
    $repository = Normalize-Path $RepoRoot
    if ($normalized -eq $canonical) { return $repository }
    $canonicalPrefix = $canonical + '\'
    if ($normalized.StartsWith($canonicalPrefix, [StringComparison]::OrdinalIgnoreCase)) {
        return $repository + $normalized.Substring($canonical.Length)
    }
    return $normalized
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
        # 저장소가 이미 canonical 경로(~/aibrain)에 직접 clone된 경우에는
        # 실제 디렉터리 자체가 target이므로 junction으로 교체할 필요가 없다.
        if ((Normalize-JunctionTarget $Path) -eq (Normalize-JunctionTarget $Target)) { return }
        $actual = Get-LinkTarget $item
        if ((Normalize-JunctionTarget $actual) -eq (Normalize-JunctionTarget $Target)) { return }
        Remove-JunctionOnly $Path
    }
    $parent = Split-Path -Parent $Path
    [IO.Directory]::CreateDirectory($parent) | Out-Null
    New-Item -ItemType Junction -Path $Path -Target $Target | Out-Null
}

function Install-AibrainCommand {
    [IO.Directory]::CreateDirectory($LocalBin) | Out-Null
    $shim = Join-Path $LocalBin 'aibrain.cmd'
    $launcher = Join-Path $CanonicalRoot 'aibrain.ps1'
    $content = "@echo off`r`npwsh -NoProfile -ExecutionPolicy Bypass -File `"$launcher`" %*`r`n"
    [IO.File]::WriteAllText($shim, $content, $Utf8NoBom)
    Ensure-UserPathEntry $LocalBin
    Set-UserEnvironment 'AIBRAIN_HOME' $CanonicalRoot
}

function Backup-File([string]$Path, [string]$Name) {
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { return }
    [IO.Directory]::CreateDirectory($BackupRoot) | Out-Null
    Copy-Item -LiteralPath $Path -Destination (Join-Path $BackupRoot $Name) -Force
}

function Remove-ManagedBlock(
    [string]$Path,
    [string]$BeginPattern,
    [string]$End,
    [string]$BackupName
) {
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { return }
    $content = [IO.File]::ReadAllText($Path, [Text.Encoding]::UTF8)
    $pattern = '(?s)(?:\r?\n)?' + $BeginPattern + '.*?' + [regex]::Escape($End) + '(?:\r?\n)?'
    $updated = [regex]::Replace($content, $pattern, "`n", 1).Trim() + "`n"
    if ($updated -ne $content) {
        Backup-File $Path $BackupName
        [IO.File]::WriteAllText($Path, $updated, $Utf8NoBom)
    }
}

function Backup-And-RemoveDirectory([string]$Path, [string]$BackupRelativePath) {
    $item = Get-ItemEvenIfBroken $Path
    if ($null -eq $item) { return }
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
        Remove-JunctionOnly $Path
        return
    }
    $destination = Join-Path $BackupRoot $BackupRelativePath
    [IO.Directory]::CreateDirectory((Split-Path -Parent $destination)) | Out-Null
    Move-Item -LiteralPath $Path -Destination $destination
}

function Remove-WigoloVendorSurface {
    Remove-ManagedBlock `
        (Join-Path $ClaudeRoot 'CLAUDE.md') `
        '<!-- wigolo:start[^>]*-->' `
        '<!-- wigolo:end -->' `
        'claude-CLAUDE.md-before-wigolo-cleanup'

    foreach ($surface in @(
        @{ Root=(Join-Path $CodexRoot 'skills'); Backup='codex-wigolo-skills' },
        @{ Root=(Join-Path $ClaudeRoot 'skills'); Backup='claude-wigolo-skills' },
        @{ Root=$SharedAgentSkillRoot; Backup='shared-wigolo-skills' }
    )) {
        foreach ($name in $WigoloSkillNames) {
            Backup-And-RemoveDirectory (Join-Path $surface.Root $name) (Join-Path $surface.Backup $name)
        }
    }
}

function Remove-BrokenInsaneSearchSurface {
    Backup-And-RemoveDirectory `
        (Join-Path $CodexRoot 'skills\insane-search') `
        'codex-disabled-skills\insane-search'
    if (-not $SkipClaude -and (Get-Command claude -ErrorAction SilentlyContinue)) {
        # 설치돼 있지 않은 경우의 비정상 종료는 무시한다. 활성 upstream만 가역적으로 끈다.
        & claude plugin disable --scope user insane-search@gptaku-plugins *> $null
    }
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

    foreach ($name in $DesignSkillNames) {
        Ensure-Junction (Join-Path $ClaudeRoot "skills\$name") (Join-Path $CanonicalRoot "domains\create\web\skills\$name")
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

    $settingsPath = Join-Path $ClaudeRoot 'settings.json'
    $settings = if (Test-Path $settingsPath) {
        Get-Content -Raw -Encoding UTF8 $settingsPath | ConvertFrom-Json
    } else { [pscustomobject]@{} }
    $settingsChanged = $false
    if ($settings.PSObject.Properties.Name -contains 'teammateDefaultModel') {
        $settings.PSObject.Properties.Remove('teammateDefaultModel')
        $settingsChanged = $true
    }
    if (-not ($settings.PSObject.Properties.Name -contains 'env')) {
        $settings | Add-Member -NotePropertyName env -NotePropertyValue ([pscustomobject]@{})
        $settingsChanged = $true
    }
    foreach ($name in $RetiredSubagentModelEnv) {
        if ($settings.env.PSObject.Properties.Name -contains $name) {
            $settings.env.PSObject.Properties.Remove($name)
            $settingsChanged = $true
        }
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

    $codexPrinciples = [IO.File]::ReadAllText((Join-Path $RepoRoot 'main\instructions\PRINCIPLES.md'), [Text.Encoding]::UTF8)
    Set-ManagedBlock (Join-Path $CodexRoot 'AGENTS.md') '<!-- aibrain:begin -->' '<!-- aibrain:end -->' $codexPrinciples 'codex-AGENTS.md'

    foreach ($name in $CodexSkillNames) {
        Ensure-Junction (Join-Path $CodexRoot "skills\$name") (Join-Path $CanonicalRoot "main\skills\$name")
    }

    # Agent Reach 설치기는 Claude 스킬을 우선 배치한다. Codex 쪽이 비어 있을 때만 공유한다.
    $agentReachSource = Join-Path $ClaudeRoot 'skills\agent-reach'
    $agentReachCodex = Join-Path $CodexRoot 'skills\agent-reach'
    if ((Test-Path (Join-Path $agentReachSource 'SKILL.md')) -and -not (Test-Path -LiteralPath $agentReachCodex)) {
        Ensure-Junction $agentReachCodex $agentReachSource
    }

    foreach ($spec in $CodexAgentSpecs) {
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

function Set-SharedDesignSkills {
    [IO.Directory]::CreateDirectory($SharedAgentSkillRoot) | Out-Null
    foreach ($name in $SharedDesignSkillNames) {
        Ensure-Junction (Join-Path $SharedAgentSkillRoot $name) (Join-Path $CanonicalRoot "domains\create\web\skills\$name")
    }
}

function Add-Failure([string]$Message) {
    $Failures.Add($Message)
    Write-Host "[FAIL] $Message" -ForegroundColor Red
}

function Assert-Junction([string]$Path, [string]$Target) {
    $item = Get-ItemEvenIfBroken $Path
    if ($null -eq $item) { Add-Failure "junction 없음: $Path"; return }
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -eq 0) {
        if ((Normalize-JunctionTarget $Path) -eq (Normalize-JunctionTarget $Target)) { return }
        Add-Failure "junction이 아님: $Path"
        return
    }
    $actual = Get-LinkTarget $item
    if ((Normalize-JunctionTarget $actual) -ne (Normalize-JunctionTarget $Target)) {
        Add-Failure "junction target 불일치: $Path -> $actual"
    }
}

function Verify-Setup {
    Assert-Junction $CanonicalRoot $RepoRoot

    $aibrainShim = Join-Path $LocalBin 'aibrain.cmd'
    if (-not (Test-Path -LiteralPath $aibrainShim)) {
        Add-Failure "aibrain 명령 shim 없음: $aibrainShim"
    } else {
        $reportedRoot = (& $aibrainShim path 2>$null | Select-Object -Last 1)
        if ($LASTEXITCODE -ne 0 -or (Normalize-Path $reportedRoot) -ne (Normalize-Path $RepoRoot)) {
            Add-Failure "aibrain path 불일치: $reportedRoot"
        }
    }
    if ((Normalize-Path ([Environment]::GetEnvironmentVariable('AIBRAIN_HOME', 'User'))) -ne (Normalize-Path $CanonicalRoot)) {
        Add-Failure 'AIBRAIN_HOME 사용자 환경변수가 canonical root를 가리키지 않습니다.'
    }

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
        foreach ($name in $DesignSkillNames) {
            $path = Join-Path $ClaudeRoot "skills\$name"
            Assert-Junction $path (Join-Path $CanonicalRoot "domains\create\web\skills\$name")
            if (-not (Test-Path (Join-Path $path 'SKILL.md'))) { Add-Failure "Design skill 읽기 실패: $name" }
        }
        foreach ($name in @('researcher.md', 'code-reviewer.md', 'test-auditor.md')) {
            $source = Join-Path $RepoRoot "main\agents\$name"
            $destination = Join-Path $ClaudeRoot "agents\$name"
            if (-not (Test-Path $destination) -or (Get-FileHash $source).Hash -ne (Get-FileHash $destination).Hash) {
                Add-Failure "Claude agent 불일치: $name"
            }
        }
        try {
            $settings = Get-Content -Raw -Encoding UTF8 (Join-Path $ClaudeRoot 'settings.json') | ConvertFrom-Json
            $envNames = if ($settings.PSObject.Properties.Name -contains 'env') { @($settings.env.PSObject.Properties.Name) } else { @() }
            foreach ($name in $RetiredSubagentModelEnv) {
                if ($envNames -contains $name) {
                    Add-Failure "폐기된 일괄 모델 강제가 남아 있습니다: $name"
                }
            }
        } catch { Add-Failure "Claude settings.json 파싱 실패: $($_.Exception.Message)" }
        foreach ($name in $WigoloSkillNames) {
            if (Test-Path -LiteralPath (Join-Path $ClaudeRoot "skills\$name")) {
                Add-Failure "Claude 비채택 Wigolo skill이 노출됨: $name"
            }
        }
    }

    if (-not $SkipCodex) {
        $codexAgents = Join-Path $CodexRoot 'AGENTS.md'
        $expected = [IO.File]::ReadAllText((Join-Path $RepoRoot 'main\instructions\PRINCIPLES.md'), [Text.Encoding]::UTF8).Trim()
        if (-not (Test-Path $codexAgents) -or -not ([IO.File]::ReadAllText($codexAgents, [Text.Encoding]::UTF8).Contains($expected))) {
            Add-Failure 'Codex 전역 AGENTS.md가 현재 PRINCIPLES.md와 동기화되지 않았습니다.'
        }
        foreach ($name in $CodexSkillNames) {
            $path = Join-Path $CodexRoot "skills\$name"
            Assert-Junction $path (Join-Path $CanonicalRoot "main\skills\$name")
            if (-not (Test-Path (Join-Path $path 'SKILL.md'))) { Add-Failure "Codex skill 읽기 실패: $name" }
        }
        foreach ($name in @('aibrain_researcher', 'aibrain_code_reviewer', 'aibrain_test_auditor')) {
            $path = Join-Path $CodexRoot "agents\$name.toml"
            $spec = @($CodexAgentSpecs | Where-Object { $_.Name -eq $name })[0]
            $source = Join-Path $RepoRoot "main\agents\$($spec.Source)"
            $expectedAgent = (Convert-AgentToCodex $spec.Name $spec.Description $source).TrimEnd() + "`n"
            $actualAgent = if (Test-Path $path) { [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8) } else { '' }
            if ($actualAgent -ne $expectedAgent) { Add-Failure "Codex agent 불일치: $name" }
        }
        foreach ($name in $WigoloSkillNames + @('insane-search')) {
            if (Test-Path -LiteralPath (Join-Path $CodexRoot "skills\$name")) {
                Add-Failure "Codex 비채택/비호환 skill이 노출됨: $name"
            }
        }
    }

    foreach ($name in $WigoloSkillNames) {
        if (Test-Path -LiteralPath (Join-Path $SharedAgentSkillRoot $name)) {
            Add-Failure "공유 비채택 Wigolo skill이 노출됨: $name"
        }
    }
    foreach ($name in $SharedDesignSkillNames) {
        $path = Join-Path $SharedAgentSkillRoot $name
        Assert-Junction $path (Join-Path $CanonicalRoot "domains\create\web\skills\$name")
        if (-not (Test-Path (Join-Path $path 'SKILL.md'))) { Add-Failure "공유 design skill 읽기 실패: $name" }
    }
    if (Test-Path -LiteralPath (Join-Path $SharedAgentSkillRoot 'review-animations')) {
        Add-Failure 'Claude explicit-only review-animations가 공용 skill 경로에 노출됨'
    }

    if ($InstallTools) {
        Refresh-ProcessPath
        foreach ($command in @('git', 'gh', 'node', 'npm', 'npx', 'python', 'uv', 'pwsh', 'rg', 'agent-reach', 'opencli', 'moli', 'yt-dlp')) {
            if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { Add-Failure "필수 명령 없음: $command" }
        }
        if (-not $SkipClaude -and -not (Get-Command claude -ErrorAction SilentlyContinue)) {
            Add-Failure '필수 명령 없음: claude'
        }
        if (-not $SkipCodex -and -not (Get-Command codex -ErrorAction SilentlyContinue)) {
            Add-Failure '필수 명령 없음: codex'
        }
    }

    if ($Failures.Count -gt 0) {
        throw "aibrain 검증 실패 $($Failures.Count)건"
    }
    Write-Step "검증 통과: canonical root 1, Claude skills $($ClaudeSkillNames.Count)+design $($DesignSkillNames.Count), shared design $($SharedDesignSkillNames.Count), Codex skills $($CodexSkillNames.Count), agents 3+3"
}

Write-Step "repo=$RepoRoot"
Write-Step "profile=$ProfileRoot"

if (-not $VerifyOnly) {
    if ($InstallTools) { Install-WindowsTools }
    Write-Step 'Wigolo 벤더 지침·중복 스킬 및 비호환 insane-search 정리'
    Remove-WigoloVendorSurface
    Remove-BrokenInsaneSearchSurface
    Write-Step 'canonical ~/aibrain junction 구성'
    Ensure-Junction $CanonicalRoot $RepoRoot
    Write-Step 'aibrain 명령·AIBRAIN_HOME 구성'
    Install-AibrainCommand
    Write-Step 'Agent Skills 공용 디자인 스킬 구성'
    Set-SharedDesignSkills
    if (-not $SkipClaude) { Write-Step 'Claude 전역 지침·스킬·에이전트 구성'; Set-ClaudeConfig }
    if (-not $SkipCodex) { Write-Step 'Codex 전역 지침·스킬·에이전트 구성'; Set-CodexConfig }
    if (Test-Path $BackupRoot) { Write-Step "기존 파일 백업=$BackupRoot" }
}

Verify-Setup
