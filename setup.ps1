$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (!(Test-Path '.venv\Scripts\python.exe')) {
    py -3.12 -m venv .venv
    if ($LASTEXITCODE -ne 0) { py -3.11 -m venv .venv }
    if ($LASTEXITCODE -ne 0) { throw 'Install Python 3.12 or 3.11 with the Windows Python launcher.' }
}
& .\.venv\Scripts\python.exe scripts/setup.py
exit $LASTEXITCODE

