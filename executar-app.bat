@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao foi encontrado no PATH.
  echo Instale o Node.js e abra este arquivo novamente.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm nao foi encontrado no PATH.
  echo Reinstale ou configure o Node.js e abra este arquivo novamente.
  pause
  exit /b 1
)

if not exist "node_modules\.bin\vite.cmd" (
  echo Dependencias nao encontradas.
  echo Abra um terminal nesta pasta e execute: npm install
  pause
  exit /b 1
)

if not exist ".env.local" (
  echo Aviso: .env.local nao foi encontrado; o app pode abrir em modo demonstracao.
)

echo Iniciando o app. Pressione Ctrl+C neste terminal para encerrar.
call npm run dev -- --host 127.0.0.1 --open
set "EXIT_CODE=%ERRORLEVEL%"

echo.
echo O servidor foi encerrado.
pause
exit /b %EXIT_CODE%
