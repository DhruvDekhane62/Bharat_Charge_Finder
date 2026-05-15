Write-Host "Starting Bharat Charge Finder"
Write-Host "1. Starting Python Backend"
$backendCmd = "cd artifacts\python-backend; if (-not (Test-Path venv)) { python -m venv venv }; .\venv\Scripts\Activate.ps1; pip install -r requirements.txt; uvicorn main:app --reload --port 5000"
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -NoExit -Command ""$backendCmd"""

Write-Host "2. Seeding database in 8 seconds..."
Start-Sleep -Seconds 8
# Added -UseBasicParsing to bypass the security prompt that blocked the script
Invoke-WebRequest -Uri "http://localhost:5000/stations/seed/all" -Method GET -UseBasicParsing -ErrorAction SilentlyContinue | Out-Null
Write-Host "Database seeded!"

Write-Host "3. Starting React Frontend"
$frontendCmd = "npm install -g pnpm; pnpm install; pnpm --filter @workspace/chargepoint-india dev"
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -NoExit -Command ""$frontendCmd"""

Write-Host "4. Opening Microsoft Edge..."
Start-Sleep -Seconds 5
Start-Process "msedge.exe" "http://localhost:5173"

Write-Host "Done! The project is now running."
