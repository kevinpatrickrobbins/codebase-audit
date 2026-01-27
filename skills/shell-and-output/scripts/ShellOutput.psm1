# ShellOutput.psm1
# PowerShell 7.5.4 — Shell & Output Skill Implementation

Set-StrictMode -Version Latest

function New-TempDir {
  param(
    [Parameter(Mandatory = $false)][string]$BasePath = $PWD.Path,
    [Parameter(Mandatory = $false)][string]$TempName = "temp"
  )

  $tempDir = Join-Path -Path $BasePath -ChildPath $TempName
  if (-not (Test-Path -LiteralPath $tempDir)) {
    New-Item -ItemType Directory -Path $tempDir | Out-Null
  }
  return $tempDir
}

function Get-DefaultFailurePatterns {
  return @(
    "error",
    "failed",
    "exception",
    "traceback",
    "fatal",
    "cannot",
    "unable to",
    "npm ERR!",
    "pnpm ERR!",
    "ELIFECYCLE",
    "ENOENT",
    "EACCES",
    "CommandNotFoundException"
  )
}

function Quote-PathArg {
  param(
    [string]$Path
  )
  if ($Path -match '\s|\(|\)|\[|\]') {
    return '"' + $Path + '"'
  }
  return $Path
}

function Invoke-LoggedCommand {
  param(
    [Parameter(Mandatory=$true)][string]$Command,
    [Parameter(Mandatory=$true)][string]$LogName,
    [Parameter(Mandatory=$false)][int]$WaitMs=500,
    [Parameter(Mandatory=$false)][string[]]$FailurePatterns=(Get-DefaultFailurePatterns),
    [Parameter(Mandatory=$false)][string]$BasePath=$PWD.Path
  )

  # Quote the base path up front
  $safeBasePath = Quote-PathArg -Path $BasePath

  # Create temp dir, quoted
  $tempDir = New-TempDir -BasePath $safeBasePath
  $safeTempDir = Quote-PathArg -Path $tempDir
  $logPath = Join-Path -Path $tempDir -ChildPath $LogName
  $safeLogPath = Quote-PathArg -Path $logPath

  if (Test-Path -LiteralPath $logPath) {
    Remove-Item -LiteralPath $logPath -Force -ErrorAction SilentlyContinue
  }

  # Quote any path-like fragments in the command
  # Basic heuristic: look for ./ or ../ or anything like C:\ or /
  $safeCommand = $Command -replace '([A-Za-z]:\\[\S]+)', { Quote-PathArg -Path $args[0] }
  $safeCommand = $safeCommand -replace '(\.\/[\S]+)', { Quote-PathArg -Path $args[0] }

  $wrapped = "$safeCommand *>&1 | Out-File -FilePath $safeLogPath -Encoding utf8"

  $exitCode = $null
  $threw = $false
  $exceptionText = $null

  try {
    Invoke-Expression $wrapped
    $exitCode = $LASTEXITCODE
  } catch {
    $threw = $true
    $exceptionText = $_.Exception.ToString()
    if ($null -eq $exitCode) { $exitCode = 1 }
    $exceptionText | Out-File -FilePath $safeLogPath -Encoding utf8 -Append
  }

  Start-Sleep -Milliseconds $WaitMs

  $logText = ""
  if (Test-Path -LiteralPath $logPath) {
    $logText = Get-Content -LiteralPath $logPath -Raw -ErrorAction SilentlyContinue
    if ($null -eq $logText) { $logText = "" }
  }

  $patternHit = $false
  $hitPattern = $null

  foreach ($p in $FailurePatterns) {
    if ([string]::IsNullOrWhiteSpace($p)) { continue }
    if ($logText -match "(?i)$([regex]::Escape($p))") {
      $patternHit = $true
      $hitPattern = $p
      break
    }
  }

  $status = "success"
  if ($threw -or $exitCode -ne 0 -or $patternHit) {
    $status = "fail"
  }

  return [pscustomobject]@{
    Status        = $status
    Command       = $safeCommand
    LogPath       = $safeLogPath
    ExitCode      = $exitCode
    Threw         = $threw
    ExceptionText = $exceptionText
    PatternHit    = $patternHit
    HitPattern    = $hitPattern
    WaitMs        = $WaitMs
    LogText       = $logText
  }
}


function Get-LogExcerpt {
  param(
    [Parameter(Mandatory = $true)][string]$Text,
    [Parameter(Mandatory = $false)][int]$MaxLines = 60
  )

  if ([string]::IsNullOrWhiteSpace($Text)) { return "" }

  $lines = $Text -split "`r?`n"
  if ($lines.Count -le $MaxLines) { return ($lines -join "`n") }

  $tail = $lines[($lines.Count - $MaxLines)..($lines.Count - 1)]
  return ($tail -join "`n")
}

function Assert-LoggedSuccess {
  param(
    [Parameter(Mandatory = $true)]$Result,
    [Parameter(Mandatory = $false)][int]$ExcerptLines = 60
  )

  if ($null -eq $Result) { throw "Assert-LoggedSuccess: Result was null." }

  if ($Result.Status -ne "success") {
    $excerpt = Get-LogExcerpt -Text $Result.LogText -MaxLines $ExcerptLines
    $msg = @()
    $msg += "Command failed."
    $msg += "Command: $($Result.Command)"
    $msg += "ExitCode: $($Result.ExitCode)"
    if ($Result.Threw -and $Result.ExceptionText) { $msg += "Exception: $($Result.ExceptionText)" }
    if ($Result.PatternHit) { $msg += "FailurePattern: $($Result.HitPattern)" }
    $msg += "Log: $($Result.LogPath)"
    if (-not [string]::IsNullOrWhiteSpace($excerpt)) {
      $msg += ""
      $msg += "Log excerpt (tail):"
      $msg += $excerpt
    }
    throw ($msg -join "`n")
  }
}

Export-ModuleMember -Function `
  New-TempDir, `
  Get-DefaultFailurePatterns, `
  Invoke-LoggedCommand, `
  Get-LogExcerpt, `
  Assert-LoggedSuccess
