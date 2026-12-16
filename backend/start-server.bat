@echo off
cd /d "D:\Hermes Agents\projects\lcup-v2"
set PORT=3077
:loop
"C:\Program Files\nodejs\node.exe" server.js >> "D:\Hermes Agents\projects\lcup-v2\data\server.log" 2>&1
timeout /t 5 /nobreak >nul
goto loop
