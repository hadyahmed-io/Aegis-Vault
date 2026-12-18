@echo off
setlocal
title Aegis Vault Launcher
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo.
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and run Start_App.bat again.
    echo.
    pause
    exit /b 1
)

if not exist ".\node_modules\electron\package.json" (
    echo.
    echo ============================================================
    echo   AEGIS VAULT - First-Time Setup
    echo ============================================================
    echo [1/3] Installing Node.js dependencies...
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Check your internet connection and try again.
        pause
        exit /b 1
    )

    echo.
    echo [2/3] Installing Playwright Chromium engine...
    call npx playwright install chromium
    if errorlevel 1 (
        echo [WARNING] Playwright Chromium installation encountered an issue.
        echo You can run "npx playwright install chromium" manually later.
    )
)

if not exist ".\node_modules\electron\dist\electron.exe" (
    echo.
    echo Verifying Electron runtime binary...
    call node scripts\ensure-electron.js
    if errorlevel 1 (
        echo.
        echo [ERROR] Failed to prepare Electron runtime binary.
        pause
        exit /b 1
    )
)

if not exist ".\dist\index.html" goto :build_app
if not exist ".\dist-electron\main\index.js" goto :build_app
goto :launch_app

:build_app
echo.
echo [3/3] Building Aegis Vault desktop application...
call npm run build
if errorlevel 1 (
    echo.
    echo [ERROR] Build failed. See error details above.
    pause
    exit /b 1
)

:launch_app
echo.
echo Launching Aegis Vault...
start "" ".\node_modules\electron\dist\electron.exe" .
endlocal
