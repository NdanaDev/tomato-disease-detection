# Tomato Disease Detection System - PowerShell Startup Script

Write-Host "================================================" -ForegroundColor Cyan
Write-Host " TOMATO DISEASE DETECTION SYSTEM - STARTUP" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Get current script directory
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendPath = Join-Path $ScriptDir "apis\local"
$FrontendPath = Join-Path $ScriptDir "web-page"

# Start Backend Server
Write-Host "[1/2] Starting Backend Server (FastAPI)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$BackendPath'; Write-Host 'BACKEND SERVER - FastAPI' -ForegroundColor Green; python main.py"
Write-Host "Backend server starting on http://localhost:8000" -ForegroundColor Green
Write-Host ""

# Wait for backend to initialize
Write-Host "Waiting 10 seconds for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Start Frontend Application
Write-Host "[2/2] Starting Frontend Web Application (React)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$FrontendPath'; Write-Host 'FRONTEND WEB APP - React' -ForegroundColor Green; npm start"
Write-Host "Frontend application will open at http://localhost:3000" -ForegroundColor Green
Write-Host ""

Write-Host "================================================" -ForegroundColor Cyan
Write-Host " SYSTEM STARTED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend API: http://localhost:8000" -ForegroundColor White
Write-Host "Web Interface: http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Two PowerShell windows have been opened:" -ForegroundColor Yellow
Write-Host " - Backend API Server" -ForegroundColor White
Write-Host " - Frontend Web Application" -ForegroundColor White
Write-Host ""
Write-Host "To STOP the system, close both PowerShell windows." -ForegroundColor Red
Write-Host ""
Write-Host "Press any key to exit this launcher..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
