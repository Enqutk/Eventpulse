@echo off
echo ========================================
echo   Fixing Postman Service Worker Error
echo ========================================
echo.

echo [1/3] Stopping Postman processes...
taskkill /F /IM Postman.exe >nul 2>&1
if %errorlevel% == 0 (
    echo    Postman processes stopped.
) else (
    echo    No Postman processes running.
)
timeout /t 2 /nobreak >nul

echo.
echo [2/3] Clearing Postman cache...
set "CACHE_PATH=%LOCALAPPDATA%\Postman"

if exist "%CACHE_PATH%\Cache" (
    rmdir /s /q "%CACHE_PATH%\Cache" >nul 2>&1
    echo    Cleared: Cache folder
)

if exist "%CACHE_PATH%\Code Cache" (
    rmdir /s /q "%CACHE_PATH%\Code Cache" >nul 2>&1
    echo    Cleared: Code Cache folder
)

if exist "%CACHE_PATH%\GPUCache" (
    rmdir /s /q "%CACHE_PATH%\GPUCache" >nul 2>&1
    echo    Cleared: GPUCache folder
)

if exist "%CACHE_PATH%\Service Worker" (
    rmdir /s /q "%CACHE_PATH%\Service Worker" >nul 2>&1
    echo    Cleared: Service Worker folder
)

echo.
echo [3/3] Fix complete!
echo.
echo ========================================
echo   Next Steps:
echo ========================================
echo 1. Restart Postman
echo 2. If error persists, try:
echo    - Update Postman (Help ^> Check for Updates)
echo    - Use Postman Web: https://web.postman.com/
echo.
pause
