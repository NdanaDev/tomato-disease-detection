@echo off
echo ================================================
echo  TOMATO DISEASE DETECTION SYSTEM - STARTUP
echo ================================================
echo.

echo [1/2] Starting Backend Server (FastAPI)...
start "Tomato Detection - Backend API" cmd /k "cd /d E:\tomato-disease-detection-main\apis\local && python main.py"
echo Backend server starting on http://localhost:8000
echo.

echo Waiting 10 seconds for backend to initialize...
timeout /t 10 /nobreak > nul

echo [2/2] Starting Frontend Web Application (React)...
start "Tomato Detection - Frontend" cmd /k "cd /d E:\tomato-disease-detection-main\web-page && npm start"
echo Frontend application will open at http://localhost:3000
echo.

echo ================================================
echo  SYSTEM STARTED SUCCESSFULLY!
echo ================================================
echo.
echo Backend API: http://localhost:8000
echo Web Interface: http://localhost:3000
echo.
echo Two command windows have been opened:
echo  - Backend API Server
echo  - Frontend Web Application
echo.
echo To STOP the system, close both command windows.
echo.
echo Press any key to exit this launcher...
pause > nul
