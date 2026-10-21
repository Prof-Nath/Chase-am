@echo off
cd /d "%~dp0"
call npm run android:prepare:3d
if errorlevel 1 exit /b 1
cd android
call gradlew.bat assembleDebug
if errorlevel 1 exit /b 1
echo Debug APK: android\app\build\outputs\apk\debug\app-debug.apk
echo Physical installation and gameplay acceptance are separate steps.
pause
