$skillRoot = Join-Path $PWD "global_skills\shell-output-ps754\scripts"
Import-Module (Join-Path $skillRoot "ShellOutput.psm1") -Force

$r = Invoke-LoggedCommand -Command "pnpm lint" -LogName "pnpm-lint.txt" -WaitMs 1000
Assert-LoggedSuccess -Result $r

$r = Invoke-LoggedCommand -Command "pnpm test" -LogName "pnpm-test.txt" -WaitMs 1000
Assert-LoggedSuccess -Result $r
