@echo off
REM Helper batch file for starting the API server

cd /d "%~dp0artifacts\api-server"
echo [RePlate API] Building...
call corepack pnpm run build
if errorlevel 1 (
  echo [RePlate API] ERROR: Build failed
  pause
  exit /b 1
)

echo [RePlate API] Starting server...
call corepack pnpm run start
pause
