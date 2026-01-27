param(
  [Parameter(Mandatory = $true)][string]$Command,
  [Parameter(Mandatory = $true)][string]$LogName,
  [Parameter(Mandatory = $false)][int]$WaitMs = 500
)

$modulePath = Join-Path -Path $PSScriptRoot -ChildPath "ShellOutput.psm1"
Import-Module $modulePath -Force

$result = Invoke-LoggedCommand -Command $Command -LogName $LogName -WaitMs $WaitMs

Write-Host "Status: $($result.Status)"
Write-Host "Command: $($result.Command)"
Write-Host "ExitCode: $($result.ExitCode)"
Write-Host "LogPath: $($result.LogPath)"
Write-Host "PatternHit: $($result.PatternHit)"
if ($result.PatternHit) { Write-Host "HitPattern: $($result.HitPattern)" }

if ($result.Status -ne "success") {
  $excerpt = Get-LogExcerpt -Text $result.LogText -MaxLines 80
  if (-not [string]::IsNullOrWhiteSpace($excerpt)) {
    Write-Host ""
    Write-Host "Log excerpt (tail):"
    Write-Host $excerpt
  }
  exit 1
}

exit 0
