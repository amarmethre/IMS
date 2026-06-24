@echo off
title IMS - Starting Servers...
set "NODE=C:\Users\amarm\Desktop\IMS\.node-portable\node.exe"
set "NPM=C:\Users\amarm\Desktop\IMS\.node-portable\npm.cmd"
set "ROOT=C:\Users\amarm\Desktop\IMS\IMS"

echo =======================================
echo   IMS - Internship Management System
echo =======================================
echo.

echo [1/2] Starting Backend Server (Port 5000)...
start "IMS Backend" cmd /k "cd /d %ROOT% && %NPM% run dev"

timeout /t 2 /nobreak > nul

echo [2/2] Starting Frontend Client (Port 5173)...
start "IMS Frontend" cmd /k "cd /d %ROOT%\client && %NPM% run dev"

echo.
echo Both servers are starting in separate windows!
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:5173
echo.
pause
