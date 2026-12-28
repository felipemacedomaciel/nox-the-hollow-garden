@echo off
setlocal
cd /d "%~dp0"
set PORT=8794
start "Nox - Servidor da Gruta" cmd.exe /k node tools\serve.cjs
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8794/?lagoon=1"
