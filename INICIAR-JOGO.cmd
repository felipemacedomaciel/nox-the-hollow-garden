@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 ou superior e necessario para jogar localmente.
  pause
  exit /b 1
)
node tools\launch.cjs %*
if errorlevel 1 pause