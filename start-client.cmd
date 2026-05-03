@echo off
set "ROOT=%~dp0"
set "NODE_RUNTIME=%ROOT%.runtime\node-v22.15.0-win-x64"
set "PATH=%NODE_RUNTIME%;%PATH%"
cd /d "%ROOT%client"
"%NODE_RUNTIME%\npm.cmd" run dev -- --port 5173 > "%ROOT%.runtime\client-live.log" 2> "%ROOT%.runtime\client-live.err.log"
