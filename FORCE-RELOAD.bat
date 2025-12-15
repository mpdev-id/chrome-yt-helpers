@echo off
echo ========================================
echo CREATORAI STUDIO - FORCE RELOAD
echo ========================================
echo.

echo [1/5] Killing Chrome processes...
taskkill /F /IM chrome.exe /T >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/5] Waiting for Chrome to close...
timeout /t 3 /nobreak >nul

echo [3/5] Starting Chrome with extension...
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --load-extension="%~dp0"

echo [4/5] Waiting for Chrome to start...
timeout /t 5 /nobreak >nul

echo [5/5] Opening YouTube Studio...
start "" "https://studio.youtube.com/channel/"

echo.
echo ========================================
echo DONE! 
echo ========================================
echo.
echo NEXT STEPS:
echo 1. Wait for YouTube Studio to load
echo 2. Press F12 to open console
echo 3. Look for: "🚀 CreatorAI Studio - Loading..."
echo 4. Dashboard should appear at TOP of page
echo.
echo If still not working, press any key to see debug info...
pause >nul

echo.
echo Opening debug test page...
start "" "https://studio.youtube.com/channel/"

echo.
echo PASTE THIS IN CONSOLE (F12):
echo ----------------------------------------
type "%~dp0quick-debug-test.js"
echo ----------------------------------------
echo.
pause
