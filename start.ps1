# One-click launcher for beneish / india on http://127.0.0.1:8000
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not (Test-Path "$Root\backend\.venv\Scripts\python.exe")) {
    Write-Host "Creating Python virtual environment and installing backend dependencies..." -ForegroundColor Cyan
    python -m venv "$Root\backend\.venv"
    & "$Root\backend\.venv\Scripts\pip.exe" install -r "$Root\backend\requirements.txt"
}

if (-not (Test-Path "$Root\frontend\node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
    Push-Location "$Root\frontend"
    npm install
    Pop-Location
}

if (-not (Test-Path "$Root\frontend\dist\index.html")) {
    Write-Host "Building frontend production bundle..." -ForegroundColor Cyan
    Push-Location "$Root\frontend"
    npm run build
    Pop-Location
}

Write-Host "Starting beneish / india at http://127.0.0.1:8000 ..." -ForegroundColor Green
$env:PYTHONPATH = "$Root\backend"
& "$Root\backend\.venv\Scripts\uvicorn.exe" app.main:app --host 127.0.0.1 --port 8000
