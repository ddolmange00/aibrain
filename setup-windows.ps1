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

function Refresh-ProcessPath {
    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $env:PATH = @($userPath, $machinePath) -join ';'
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
            if (-not (Test-Path -LiteralPath $destination)) {
                Copy-Item -LiteralPath $source -Destination $destination -Recurse
            }
        }
    } finally {
        $resolvedTemp = [IO.Path]::GetFullPath($tempRoot)
        if ($resolvedTemp.StartsWith($tempParent + '\', [StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $resolvedTemp)) {
            Remove-Item -LiteralPath $resolvedTemp -Recurse -Force
        }
    }
}

function Install-WindowsTools {
    if ($VerifyOnly) { throw '-InstallTools와 -VerifyOnly는 함께 사용할 수 없습니다.' }
    Refresh-ProcessPath

    Write-Step 'PowerShell 7·Claude Code 설치/갱신'
    Ensure-WingetPackage 'Microsoft.PowerShell'
    if (-not $SkipClaude) {
        Ensure-WingetPackage 'Anthropic.ClaudeCode'
    }
    Refresh-ProcessPath

    Write-Step 'Agent Reach·OpenCLI 채널 설치'
    Invoke-NativeChecked 'uv' @('tool', 'install', '--force', 'https://github.com/Panniantong/agent-reach/archive/main.zip')
    Refresh-ProcessPath
    Invoke-NativeChecked 'agent-reach' @('install', '--env=auto', '--system', '--channels=all')

    Write-Step 'Wigolo 로컬 검색 엔진 및 MCP 배선'
    Invoke-NativeChecked 'npx' @('-y', 'wigolo@0.2.1', 'init', '--agents=claude-code,codex,vscode', '--no-warmup', '--provider=ollama', '--plain')
    foreach ($pair in @(
        @('WIGOLO_LLM_PROVIDER', 'ollama'),
        @('WIGOLO_LOCAL_LLM', 'auto'),
        @('WIGOLO_LLM_MODEL', 'qwen3.5:9b'),
        @('CLAUDE_CODE_USE_POWERSHELL_TOOL', '1')
    )) {
        [Environment]::SetEnvironmentVariable($pair[0], $pair[1], 'User')
        Set-Item -Path "Env:$($pair[0])" -Value $pair[1]
    }

    Write-Step 'Codex/Claude 보조 스킬 설치'
    $skillRoots = @()
    if (-not $SkipClaude) { $skillRoots += (Join-Path $ClaudeRoot 'skills') }
    if (-not $SkipCodex) { $skillRoots += (Join-Path $CodexRoot 'skills') }
    Install-GitHubSkill 'jackwener/opencli' 'skills/opencli-browser' $skillRoots
    Install-GitHubSkill 'jackwener/opencli' 'skills/opencli-usage' $skillRoots
    if (-not $SkipCodex) {
        Install-GitHubSkill 'fivetaku/insane-search' 'skills/insane-search' @((Join-Path $CodexRoot 'skills'))
    }

    if (-not $SkipClaude) {
        Write-Step 'Claude insane-search 플러그인 설치'
        Invoke-NativeChecked 'claude' @('plugin', 'marketplace', 'add', 'https://github.com/fivetaku/gptaku_plugins.git')
        Invoke-NativeChecked 'claude' @('plugin', 'install', 'insane-search@gptaku-plugins')
    }

    if (Get-Command mcporter -ErrorAction SilentlyContinue) {
        Write-Step 'LinkedIn MCP 등록'
        Invoke-NativeChecked 'mcporter' @('config', 'add', 'linkedin', '--command', 'uvx', '--arg', 'mcp-server-linkedin@latest', '--env', 'UV_HTTP_TIMEOUT=300', '--scope', 'home')
    }

    if (-not $SkipCodex -and (Get-Command codex -ErrorAction SilentlyContinue)) {
        Write-Step 'Codex 네이티브 Exa·LinkedIn MCP 등록'
        & codex mcp get exa *> $null
        if ($LASTEXITCODE -ne 0) {
            Invoke-NativeChecked 'codex' @('mcp', 'add', 'exa', '--url', 'https://mcp.exa.ai/mcp')
        }
        & codex mcp get linkedin *> $null
        if ($LASTEXITCODE -ne 0) {
            Invoke-NativeChecked 'codex' @('mcp', 'add', 'linkedin', '--env', 'UV_HTTP_TIMEOUT=300', '--', 'uvx', 'mcp-server-linkedin@latest')
        }
    }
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

    # Wigolo는 여러 에이전트가 공유하는 ~/.agents/skills에 설치한다.
    # Codex가 즉시 발견하도록 원본을 복제하지 않고 junction으로 노출한다.
    if (Test-Path -LiteralPath $SharedAgentSkillRoot) {
        foreach ($skill in Get-ChildItem -LiteralPath $SharedAgentSkillRoot -Directory -Filter 'wigolo*') {
            Ensure-Junction (Join-Path $CodexRoot "skills\$($skill.Name)") $skill.FullName
        }
    }

    # Agent Reach 설치기는 Claude 스킬을 우선 배치한다. Codex 쪽이 비어 있을 때만 공유한다.
    $agentReachSource = Join-Path $ClaudeRoot 'skills\agent-reach'
    $agentReachCodex = Join-Path $CodexRoot 'skills\agent-reach'
    if ((Test-Path (Join-Path $agentReachSource 'SKILL.md')) -and -not (Test-Path -LiteralPath $agentReachCodex)) {
        Ensure-Junction $agentReachCodex $agentReachSource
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
        if (Test-Path -LiteralPath $SharedAgentSkillRoot) {
            foreach ($skill in Get-ChildItem -LiteralPath $SharedAgentSkillRoot -Directory -Filter 'wigolo*') {
                $path = Join-Path $CodexRoot "skills\$($skill.Name)"
                Assert-Junction $path $skill.FullName
                if (-not (Test-Path (Join-Path $path 'SKILL.md'))) { Add-Failure "Codex Wigolo skill 읽기 실패: $($skill.Name)" }
            }
        }
    }

    if ($InstallTools) {
        Refresh-ProcessPath
        foreach ($command in @('pwsh', 'agent-reach', 'opencli', 'mcporter', 'npx', 'uv', 'docker', 'gh')) {
            if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { Add-Failure "필수 명령 없음: $command" }
        }
        if (-not $SkipClaude -and -not (Get-Command claude -ErrorAction SilentlyContinue)) {
            Add-Failure '필수 명령 없음: claude'
        }
        if (-not $SkipCodex -and -not (Test-Path (Join-Path $CodexRoot 'skills\insane-search\SKILL.md'))) {
            Add-Failure 'Codex insane-search skill 없음'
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
    if ($InstallTools) { Install-WindowsTools }
    Write-Step 'canonical ~/aibrain junction 구성'
    Ensure-Junction $CanonicalRoot $RepoRoot
    if (-not $SkipClaude) { Write-Step 'Claude 전역 지침·스킬·에이전트 구성'; Set-ClaudeConfig }
    if (-not $SkipCodex) { Write-Step 'Codex 전역 지침·스킬·에이전트 구성'; Set-CodexConfig }
    if (Test-Path $BackupRoot) { Write-Step "기존 파일 백업=$BackupRoot" }
}

Verify-Setup
