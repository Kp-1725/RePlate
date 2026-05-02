@echo off
REM ============================================================================
REM RePlate - Startup Script for Windows
REM ============================================================================
REM Description: Starts the RePlate full-stack application with API server,
REM              React frontend, and opens the browser.
REM
REM Requirements:
REM   - Node.js 18+
REM   - MongoDB (running on localhost:27017)
REM   - pnpm (managed via Corepack)
REM
REM Environment Variables:
REM   - MONGODB_URI: Connection string (default: mongodb://127.0.0.1:27017/replate)
REM   - MONGODB_DB_NAME: Database name (default: replate)
REM   - API_PORT: Backend port (default: 3001)
REM   - WEB_PORT: Frontend port (default: 5173)
REM ============================================================================

setlocal enabledelayedexpansion

REM ============================================================================
REM 1. CONFIGURATION
REM ============================================================================
set "ROOT=%~dp0"
set "LOG_PREFIX=[RePlate]"

REM Server Ports
set "API_PORT=3001"
set "WEB_PORT=5173"

REM MongoDB Configuration
set "MONGODB_URI=mongodb://127.0.0.1:27017/replate"
set "MONGODB_DB_NAME=replate"

REM Frontend Configuration
set "BASE_PATH=/"
set "VITE_API_BASE_URL=http://localhost:%API_PORT%"

REM Package Directories
set "API_DIR=%ROOT%artifacts\api-server"
set "WEB_DIR=%ROOT%artifacts\zero-hunger"

REM ============================================================================
REM 2. VALIDATION
REM ============================================================================
cls
echo %LOG_PREFIX% ========================================
echo %LOG_PREFIX% RePlate Startup Script
echo %LOG_PREFIX% ========================================
echo.

REM Check Node.js
echo %LOG_PREFIX% Checking prerequisites...
node --version >nul 2>&1
if errorlevel 1 (
  echo %LOG_PREFIX% ERROR: Node.js is not installed or not in PATH
  echo %LOG_PREFIX% Please install Node.js 18 or higher
  pause
  exit /b 1
)
echo %LOG_PREFIX% ✓ Node.js detected

REM Check pnpm/Corepack
corepack --version >nul 2>&1
if errorlevel 1 (
  echo %LOG_PREFIX% ERROR: Corepack is not available
  echo %LOG_PREFIX% Please ensure Node.js is properly installed
  pause
  exit /b 1
)
echo %LOG_PREFIX% ✓ Corepack detected

REM Enable Corepack
echo %LOG_PREFIX% Enabling Corepack...
call corepack enable >nul 2>&1

REM Validate API package directory
if not exist "%API_DIR%\package.json" (
  echo %LOG_PREFIX% ERROR: API package not found at %API_DIR%
  pause
  exit /b 1
)
echo %LOG_PREFIX% ✓ API package found

REM Validate Web package directory
if not exist "%WEB_DIR%\package.json" (
  echo %LOG_PREFIX% ERROR: Web package not found at %WEB_DIR%
  pause
  exit /b 1
)
echo %LOG_PREFIX% ✓ Web package found

REM Check MongoDB connectivity
echo %LOG_PREFIX% Checking MongoDB...
powershell -Command "try { $conn = New-Object System.Net.Sockets.TcpClient; $conn.Connect('127.0.0.1', 27017); $conn.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
  echo %LOG_PREFIX% WARNING: MongoDB not accessible on %MONGODB_URI%
  echo %LOG_PREFIX% Please ensure MongoDB is running before starting the app
  echo.
)
echo %LOG_PREFIX% ✓ Validation complete
echo.

REM ============================================================================
REM 3. STARTUP
REM ============================================================================
echo %LOG_PREFIX% Starting RePlate application...
echo %LOG_PREFIX% API Server:   http://localhost:%API_PORT%
echo %LOG_PREFIX% Web Frontend: http://localhost:%WEB_PORT%
echo %LOG_PREFIX% Database:     %MONGODB_URI%
echo.
echo %LOG_PREFIX% Launching terminal windows...
timeout /t 2 /nobreak >nul


REM Start API Server
start "RePlate - API Server (:3001)" cmd /k ""%ROOT%start-api.bat""

REM Start Web Frontend
timeout /t 3 /nobreak >nul
start "RePlate - Web Frontend (:5173)" cmd /k ""%ROOT%start-web.bat""

REM Open browser
timeout /t 5 /nobreak >nul
start "" "http://localhost:5173"

echo %LOG_PREFIX% ========================================
echo %LOG_PREFIX% Application started!
echo %LOG_PREFIX% 
echo %LOG_PREFIX% Check the terminal windows for any errors.
echo %LOG_PREFIX% Press Ctrl+C in each window to stop servers.
echo %LOG_PREFIX% ========================================
echo.

endlocal
pause