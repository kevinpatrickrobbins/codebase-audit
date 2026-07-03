# sync-claude-skills.ps1
# Registers every skill in this repo as a personal Claude Code skill by creating
# per-skill directory junctions under ~/.claude/skills/.
#
# Why junctions per skill (not one junction to the repo): Claude Code's personal-skill
# discovery registers <skills-dir>/<name>/SKILL.md. Pointing each junction at the
# directory that directly contains SKILL.md means ONLY real skills register — reference
# .md files inside skill folders stay out of the command/skill namespace (unlike the old
# commands\shared-skills junction, which registered all 260+ markdown files).
#
# Idempotent: run it again after adding/removing/renaming skills in the repo.
#   pwsh -File S:\agents\skills\scripts\sync-claude-skills.ps1

$ErrorActionPreference = 'Stop'

$repoRoot  = Split-Path -Parent $PSScriptRoot   # S:\agents\skills
$skillsDir = Join-Path $HOME '.claude\skills'

if (-not (Test-Path $skillsDir)) {
    New-Item -ItemType Directory -Path $skillsDir | Out-Null
    Write-Host "Created $skillsDir"
}

# Every directory in the repo that directly contains a SKILL.md is a skill root.
# This naturally includes nested plugin layouts (e.g. design-audit\skills\design-audit).
$skillRoots = Get-ChildItem -Path $repoRoot -Recurse -Filter 'SKILL.md' -File |
    ForEach-Object { $_.Directory } |
    Where-Object { $_.FullName -notmatch '\\(\.git|node_modules)\\' }

$desired = @{}
foreach ($dir in $skillRoots) {
    $name = $dir.Name
    if ($desired.ContainsKey($name)) {
        Write-Warning "Duplicate skill name '$name' ($($dir.FullName) vs $($desired[$name])) — keeping the first."
        continue
    }
    $desired[$name] = $dir.FullName
}

# Create/update junctions for every desired skill.
foreach ($name in $desired.Keys | Sort-Object) {
    $link   = Join-Path $skillsDir $name
    $target = $desired[$name]
    if (Test-Path $link) {
        $item = Get-Item $link -Force
        if ($item.LinkType -eq 'Junction') {
            if ($item.Target -ne $target) {
                cmd /c rmdir "$link" | Out-Null
                New-Item -ItemType Junction -Path $link -Target $target | Out-Null
                Write-Host "Updated  $name -> $target"
            }
        } else {
            Write-Warning "Skipping '$name': a real (non-junction) entry already exists at $link"
        }
    } else {
        New-Item -ItemType Junction -Path $link -Target $target | Out-Null
        Write-Host "Linked   $name -> $target"
    }
}

# Remove stale junctions that point into this repo but no longer match a skill.
Get-ChildItem -Path $skillsDir -Directory -Force | ForEach-Object {
    if ($_.LinkType -eq 'Junction' -and $_.Target -like "$repoRoot*" -and -not $desired.ContainsKey($_.Name)) {
        cmd /c rmdir "$($_.FullName)" | Out-Null
        Write-Host "Removed stale junction $($_.Name)"
    }
}

Write-Host "`nDone. $($desired.Count) skills linked into $skillsDir"
