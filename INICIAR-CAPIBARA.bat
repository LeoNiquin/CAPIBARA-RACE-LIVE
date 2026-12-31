@echo off
title CAPIBARA RACE LIVE
cd /d "%~dp0"
if not exist "CAPIBARA RACE LIVE.exe" (
 echo No se encontro la aplicacion instalada.
 echo Instala CAPIBARA RACE LIVE usando el instalador EXE.
 pause
 exit /b 1
)
start "" "CAPIBARA RACE LIVE.exe"
