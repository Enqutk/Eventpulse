# Postman Service Worker Fix Script
# Run this script to clear Postman cache and fix service worker errors

Write-Host "=== Postman Service Worker Fix ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop all Postman processes
Write-Host "1. Stopping Postman processes..." -ForegroundColor Yellow
$postmanProcesses = Get-Process -Name "Postman" -ErrorAction SilentlyContinue
if ($postmanProcesses) {
    $postmanProcesses | Stop-Process -Force
    Write-Host "   ✓ Postman processes stopped" -ForegroundColor Green
} else {
    Write-Host "   ✓ No Postman processes running" -ForegroundColor Green
}

Start-Sleep -Seconds 2

# Step 2: Clear cache directories
Write-Host ""
Write-Host "2. Clearing Postman cache..." -ForegroundColor Yellow

$cachePaths = @(
    "$env:LOCALAPPDATA\Postman\Cache",
    "$env:LOCALAPPDATA\Postman\Code Cache",
    "$env:LOCALAPPDATA\Postman\GPUCache",
    "$env:APPDATA\Postman\Cache"
)

$clearedCount = 0
foreach ($path in $cachePaths) {
    if (Test-Path $path) {
        try {
            Remove-Item -Path $path -Recurse -Force -ErrorAction Stop
            Write-Host "   ✓ Cleared: $path" -ForegroundColor Green
            $clearedCount++
        } catch {
            Write-Host "   ✗ Failed to clear: $path" -ForegroundColor Red
            Write-Host "      Error: $_" -ForegroundColor Red
        }
    }
}

if ($clearedCount -eq 0) {
    Write-Host "   ℹ No cache directories found" -ForegroundColor Yellow
}

# Step 3: Clear service worker data
Write-Host ""
Write-Host "3. Clearing service worker data..." -ForegroundColor Yellow

$swPaths = @(
    "$env:LOCALAPPDATA\Postman\Service Worker",
    "$env:LOCALAPPDATA\Postman\sw.js"
)

foreach ($path in $swPaths) {
    if (Test-Path $path) {
        try {
            Remove-Item -Path $path -Recurse -Force -ErrorAction Stop
            Write-Host "   ✓ Cleared service worker: $path" -ForegroundColor Green
        } catch {
            Write-Host "   ✗ Failed to clear: $path" -ForegroundColor Red
        }
    }
}

# Summary
Write-Host ""
Write-Host "=== Fix Complete ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Restart Postman" -ForegroundColor White
Write-Host "2. If the error persists, try:" -ForegroundColor White
Write-Host "   - Update Postman (Help → Check for Updates)" -ForegroundColor White
Write-Host "   - Reinstall Postman" -ForegroundColor White
Write-Host "   - Use Postman Web: https://web.postman.com/" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
