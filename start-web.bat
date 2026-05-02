@echo off
REM Helper batch file for starting the web frontend

cd /d "%~dp0artifacts\zero-hunger"
set VITE_API_BASE_URL=http://localhost:3001
echo [RePlate Web] Starting development server...
call corepack pnpm run dev
pause
