Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "   Seeding Database                      " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Make sure the Python backend is running on http://localhost:5000" -ForegroundColor Yellow
Write-Host ""

try {
    Write-Host "Seeding stations database..." -ForegroundColor Yellow
    
    $response = Invoke-WebRequest `
        -Uri "http://localhost:5000/stations/seed/all" `
        -Method GET `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    Write-Host "✓ Database seeded successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host $response.Content | ConvertFrom-Json | ForEach-Object { $_ }
    Write-Host ""
    Write-Host "You can now navigate to http://localhost:5173/stations to see the charging stations." -ForegroundColor Cyan
    
} catch {
    Write-Host "✗ Error seeding database:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "Possible issues:" -ForegroundColor Yellow
    Write-Host "1. Python backend is not running. Start it with: python -m uvicorn main:app --reload --port 5000" -ForegroundColor Yellow
    Write-Host "2. Backend needs more time to start. Wait a few seconds and try again." -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "=========================================" -ForegroundColor Cyan
