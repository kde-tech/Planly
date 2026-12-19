@echo off
for /f "tokens=2 delims=:" %%c in ('chcp') do set "OLDCP=%%c"
chcp 65001 >nul
setlocal

rem ============================================================
rem  to do planner 안드로이드 앱 빌드 (서명된 APK)
rem  - 빌드 도구는 모두 "계획 관리 앱\android app" 폴더의 것을 쓴다.
rem  - 아래 환경 변수는 이 창 안에서만 적용된다. PC 전체 설정은 바꾸지 않는다.
rem  - 빌드할 때마다 version.properties의 versionCode를 1 올린다.
rem ============================================================

set "ANDROID_DIR=%~dp0"
for %%I in ("%~dp0..\..\android app") do set "TOOLS=%%~fI"

set "JAVA_HOME=%TOOLS%\jdk"
set "GRADLE_USER_HOME=%TOOLS%\gradle"
rem Android 도구의 사용자 설정 위치. AGP 8.7은 ANDROID_USER_HOME만 주면 사용 통계 설정을
rem 여전히 C:\Users\...\.android 에 쓰므로 ANDROID_PREFS_ROOT를 쓴다 (둘을 함께 주면 AGP가 오류를 낸다).
set "ANDROID_USER_HOME="
set "ANDROID_PREFS_ROOT=%TOOLS%\sdk\.android-user"
rem 서명 키 폴더 이름: keystore(키 있음). 괄호가 있으므로 아래 검사는 ( ) 블록을 쓰지 않는다.
set "PLANLY_SIGNING=%TOOLS%\keystore(키 있음)\signing.properties"
set "PATH=%JAVA_HOME%\bin;%PATH%"

if not exist "%JAVA_HOME%\bin\java.exe" goto :nojdk
if not exist "%TOOLS%\sdk\platforms" goto :nosdk
if not exist "%PLANLY_SIGNING%" goto :nosign

rem --- 버전 번호 올리기 ---
set "VC="
for /f "tokens=2 delims==" %%v in ('findstr /b "versionCode=" "%ANDROID_DIR%version.properties"') do set /a VC=%%v+1
if not defined VC (
  echo [오류] version.properties를 읽을 수 없습니다.
  goto :fail
)
> "%ANDROID_DIR%version.properties" echo versionCode=%VC%
echo === 버전 1.0.%VC% (versionCode %VC%) 빌드 시작 ===

rem --no-daemon: 빌드가 끝나면 Gradle 프로세스가 남지 않는다 (남아 있으면 다음 빌드에서 파일이 잠긴다)
call "%ANDROID_DIR%gradlew.bat" -p "%ANDROID_DIR%." --no-daemon assembleRelease %*
if errorlevel 1 (
  echo [오류] 빌드에 실패했습니다. 위 메시지를 확인하세요.
  goto :fail
)

set "OUT=%ANDROID_DIR%app\build\outputs\apk\release\app-release.apk"
if not exist "%OUT%" (
  echo [오류] APK가 만들어지지 않았습니다: %OUT%
  goto :fail
)
if not exist "%TOOLS%\apk" mkdir "%TOOLS%\apk"
copy /y "%OUT%" "%TOOLS%\apk\todoplanner-1.0.%VC%.apk" >nul
copy /y "%OUT%" "%TOOLS%\apk\todoplanner-latest.apk" >nul
echo.
echo === 완료: %TOOLS%\apk\todoplanner-1.0.%VC%.apk ===
endlocal
chcp %OLDCP% >nul
exit /b 0

:nojdk
echo [오류] JDK를 찾을 수 없습니다: "%JAVA_HOME%"
goto :fail

:nosdk
echo [오류] Android SDK를 찾을 수 없습니다: "%TOOLS%\sdk"
goto :fail

:nosign
echo [오류] 서명 정보가 없습니다: "%PLANLY_SIGNING%"
echo        서명 키를 잃어버렸다면 새 키로는 기존 앱 위에 덮어 설치할 수 없습니다.
goto :fail

:fail
endlocal
chcp %OLDCP% >nul
exit /b 1
