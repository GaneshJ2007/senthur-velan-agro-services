@echo off
title Senthur Velan Agro Services - Billing ERP
cd /d "%~dp0"

set "NODE_CMD=node"
where node >nul 2>&1
if errorlevel 1 (
  if exist "C:\Program Files\nodejs\node.exe" (
    set "NODE_CMD=C:\Program Files\nodejs\node.exe"
  ) else (
    echo ERROR: Node.js was not found on this computer.
    pause
    exit /b 1
  )
)

echo.
echo Starting Senthur Velan Agro Services ERP Server...
echo Opening http://127.0.0.1:3456 in your browser...
echo.
echo Keep this window open while using the billing software.
echo Press Ctrl+C to stop the server.
echo.

start "" /min cmd /c "ping -n 3 127.0.0.1 >nul & start "" http://127.0.0.1:3456"
"%NODE_CMD%" --no-warnings server.js
echo.
echo Server stopped.
pause
