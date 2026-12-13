@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required. Install it from https://nodejs.org/
  pause
  exit /b 1
)
echo GISPrep Lab
echo Starting your home study site...
node "%~dp0launch.mjs"
if errorlevel 1 (
  echo Hosting did not start. Read the message above.
)
echo.
pause
