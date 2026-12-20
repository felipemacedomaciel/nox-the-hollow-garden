@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Para testar localmente, instale Node.js 20 ou superior em https://nodejs.org
  echo Quem joga a versao publicada nao precisa instalar nada.
  pause
  exit /b 1
)
node tools\serve.cjs --open
pause
