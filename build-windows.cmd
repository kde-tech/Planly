@echo off
rem Windows build: runs the original build.sh through Git Bash.
rem build.sh works unchanged; on Windows Python reads files in the system
rem code page (e.g. cp949) instead of UTF-8 and fails, so turn on UTF-8 mode.
rem Needs Git for Windows (Git Bash) and Python on PATH.
setlocal
set PYTHONUTF8=1
set "GITBASH=%ProgramFiles%\Git\bin\bash.exe"
if not exist "%GITBASH%" set "GITBASH=%LocalAppData%\Programs\Git\bin\bash.exe"
if not exist "%GITBASH%" (
  echo Git Bash not found. Install Git for Windows: https://git-scm.com/download/win
  exit /b 1
)
"%GITBASH%" "%~dp0build.sh"
exit /b %ERRORLEVEL%
