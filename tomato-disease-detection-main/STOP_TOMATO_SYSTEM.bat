@echo off
echo ================================================
echo  STOPPING TOMATO DISEASE DETECTION SYSTEM
echo ================================================
echo.

echo Stopping Backend Server (Python)...
taskkill /FI "WINDOWTITLE eq Tomato Detection - Backend API*" /F > nul 2>&1
taskkill /IM python.exe /F > nul 2>&1

echo Stopping Frontend Server (Node.js)...
taskkill /FI "WINDOWTITLE eq Tomato Detection - Frontend*" /F > nul 2>&1
taskkill /IM node.exe /F > nul 2>&1

echo.
echo ================================================
echo  ALL SERVICES STOPPED
echo ================================================
echo.
pause
