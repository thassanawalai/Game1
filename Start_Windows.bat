@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22 or newer from nodejs.org and try again. & pause & exit /b)
node server.js
pause
