@echo off
cd /d "%~dp0"
curl.exe -fsS http://127.0.0.1:4319/list >nul 2>nul
if errorlevel 1 (
 powershell.exe -NoProfile -Command "Start-Process -FilePath node.exe -ArgumentList 'server.cjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden"
 timeout /t 2 /nobreak >nul
)
start "" "http://127.0.0.1:4319/"

