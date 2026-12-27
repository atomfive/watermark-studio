@echo off
setlocal
set "PORT=8765"
set "FOUND="

for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":%PORT%" ^| findstr "LISTENING"') do (
    if not defined FOUND (
        set "FOUND=1"
        echo Stopping watermark server, PID %%P ...
        taskkill /PID %%P /F >nul 2>&1
    )
)

if defined FOUND (
    echo Watermark server stopped.
) else (
    echo No watermark server running on port %PORT%.
)

ping -n 2 127.0.0.1 >nul
endlocal
exit /b
