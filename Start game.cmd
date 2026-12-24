@echo off
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo Build the game first with npm ci and npm run build. See README.md.
  pause
  exit /b 1
)
python launch.py
pause
