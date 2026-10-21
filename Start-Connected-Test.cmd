@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js 24 or newer is required for the optional connected test.
 echo For offline solo on your phone, use Start-Phone-Test.cmd instead.
 pause
 exit /b 1
)
echo CHASE AM! Local connected 1v1 candidate - no public online service.
echo Keep this window open. Open http://127.0.0.1:2567/network/ in TWO browser tabs.
echo Create a room in one, copy its code to the other, select opposite roles.
echo Both clients press READY. Ctrl+C stops the server.
node network-lab/serve-game.ts
pause
