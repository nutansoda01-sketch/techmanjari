Set-Location -LiteralPath $PSScriptRoot
& .\.venv\Scripts\python.exe scripts/serve.py @args
exit $LASTEXITCODE

