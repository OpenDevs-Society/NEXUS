@echo off
title NEXUS Canli On Izleme
cd /d "%~dp0"
echo NEXUS canli on izleme baslatiliyor... Telefonun ayni Wi-Fi'da olmali.
echo.
call pnpm preview
pause
