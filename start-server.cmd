@echo off
set "ROOT=%~dp0"
set "NODE_RUNTIME=%ROOT%.runtime\node-v22.15.0-win-x64"
set "PATH=%NODE_RUNTIME%;%PATH%"
cd /d "%ROOT%server"
"%NODE_RUNTIME%\node.exe" src/index.js > "%ROOT%.runtime\server-live.log" 2> "%ROOT%.runtime\server-live.err.log"
