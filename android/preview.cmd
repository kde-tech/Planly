@echo off
for /f "tokens=2 delims=:" %%c in ('chcp') do set "OLDCP=%%c"
chcp 65001 >nul
setlocal

rem ============================================================
rem  위젯 그림 PC 미리 보기: 앱과 같은 그리기 코드로 PNG를 만든다.
rem  결과: "계획 관리 앱\android app\preview" 폴더 (저장소 밖)
rem  빌드 도구와 환경 변수는 build.cmd와 같다. 버전 번호는 올리지 않는다.
rem ============================================================

set "ANDROID_DIR=%~dp0"
for %%I in ("%~dp0..\..\android app") do set "TOOLS=%%~fI"
set "JAVA_HOME=%TOOLS%\jdk"
set "GRADLE_USER_HOME=%TOOLS%\gradle"
set "ANDROID_USER_HOME="
set "ANDROID_PREFS_ROOT=%TOOLS%\sdk\.android-user"
set "PATH=%JAVA_HOME%\bin;%PATH%"

if not exist "%TOOLS%\preview" mkdir "%TOOLS%\preview"
call "%ANDROID_DIR%gradlew.bat" -p "%ANDROID_DIR%." --no-daemon :draw:preview "-Pout=%TOOLS%\preview" %*
set "RC=%ERRORLEVEL%"
endlocal & set "RC=%RC%"
chcp %OLDCP% >nul
exit /b %RC%