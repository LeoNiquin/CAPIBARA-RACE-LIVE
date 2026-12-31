@echo off
title CAPIBARA RACE LIVE - TikTok
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Instala Node.js 20 o superior desde https://nodejs.org/ & pause & exit /b 1)
if not exist node_modules (
 echo Instalando dependencias por primera vez...
 call npm install
 if errorlevel 1 (echo Error instalando dependencias & pause & exit /b 1)
)
echo Abre http://127.0.0.1:21213 en Chrome y OBS.
echo Mantén esta ventana abierta durante la transmisión.
call npm start
pause
