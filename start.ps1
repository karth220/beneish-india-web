# Launch the Beneish India full-stack website on http://127.0.0.1:8000
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not (Test-Path "$Root\frontend\dist\index.html")) {
    Write-Host "Building frontend production bundle..." -ForegroundColor Cyan
    Push-Location "$Root\frontend"
    npm run build
    Pop-Location
}

Write-Host "Starting Beneish India Web Platform at http://127.0.0.1:8000 ..." -ForegroundColor Green
$env:PYTHONPATH = "$Root\backend"
& "$Root\backend\.venv\Scripts\uvicorn.exe" app.main:app --host 127.0.0.1 --port 8000
