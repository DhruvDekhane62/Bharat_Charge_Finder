# Bharat Charge Finder - All-in-One Startup Script

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "   Starting Bharat Charge Finder         " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Start Python Backend
Write-Host "1. Starting Python Backend (Port 5000)..." -ForegroundColor Green
$backendCmd = "cd 'artifacts\python-backend'; Write-Host 'Setting up Python environment...'; if (-not (Test-Path venv)) { python -m venv venv }; .\venv\Scripts\Activate.ps1; pip install -r requirements.txt; Write-Host 'Starting FastAPI server...'; uvicorn main:app --reload --port 5000"
Start-Process powershell -ArgumentList "-ExecutionPolicy", "Bypass", "-NoExit", "-Command", $backendCmd

# 2. Wait and Seed Database
Write-Host "2. Seeding database in 8 seconds (waiting for server)..." -ForegroundColor Yellow
Start-Sleep -Seconds 8
try {
    $seedUrl = "http://localhost:5000/stations/seed/all"
    Invoke-WebRequest -Uri $seedUrl -Method GET -ErrorAction Stop | Out-Null
    Write-Host "✓ Database seeded successfully!" -ForegroundColor Green
} catch {
    Write-Host "Note: Database seeding skipped." -ForegroundColor Yellow
}

# 3. Start React Frontend
Write-Host "3. Starting React Frontend (Vite)..." -ForegroundColor Yellow
$frontendCmd = "Write-Host 'Starting Vite Frontend...'; npm install -g pnpm; pnpm install; pnpm --filter @workspace/chargepoint-india dev"
Start-Process powershell -ArgumentList "-ExecutionPolicy", "Bypass", "-NoExit", "-Command", $frontendCmd

Write-Host ""
Write-Host "Services are launching in separate windows." -ForegroundColor Cyan
Write-Host "• Backend:  http://localhost:5000" -ForegroundColor White
Write-Host "• Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "=========================================" -ForegroundColor Cyan
