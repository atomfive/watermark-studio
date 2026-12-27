@echo off
setlocal
set "PORT=8765"
set "ROOT=%~dp0"
set "ROOT=%ROOT:~0,-1%"

netstat -ano | findstr ":%PORT%" | findstr "LISTENING" >nul
if not errorlevel 1 goto OPEN

set "PY="
for /f "delims=" %%P in ('where python 2^>nul') do (
    set "PY=%%P"
    goto GOTPY
)
:GOTPY
if defined PY start "" /min cmd /c ""%PY%" "%ROOT%\server.py" >nul 2>&1"
if not defined PY start "" /min cmd /c "python "%ROOT%\server.py" >nul 2>&1"

ping -n 3 127.0.0.1 >nul

:OPEN
start "" "http://127.0.0.1:%PORT%/"
endlocal
exit /b
