@echo off
rem Abre el juego. La primera vez instala lo necesario (hace falta Node.js: https://nodejs.org).
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo No se encuentra Node.js. Instalalo desde https://nodejs.org y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Instalando por primera vez, puede tardar un par de minutos...
  call npm install
)
call npm start
