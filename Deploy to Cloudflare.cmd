@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required. Install it from https://nodejs.org/
  pause
  exit /b 1
)
echo GISPrep Lab - publish to Cloudflare
node "%~dp0deploy-cloudflare.mjs"
echo.
pause
