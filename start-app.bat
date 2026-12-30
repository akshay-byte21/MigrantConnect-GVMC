@echo off
echo Starting MigrantConnect Backend...
start cmd.exe /k "cd backend && npm run dev"

echo Starting MigrantConnect Frontend...
start cmd.exe /k "cd frontend && npm run dev"

echo Both servers are starting in separate windows.
echo You can now open http://localhost:5173 in your browser.
exit
