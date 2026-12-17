@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title Hamesh - build Android APK on your Expo account
echo.
echo  ===== Hamesh app - build Android APK on EAS (your Expo account) =====
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is not installed. Install the LTS version from https://nodejs.org then run this file again.
  goto :fail
)

echo [1/5] Installing packages - a few minutes the first time ...
call npm install --no-audit --no-fund
if errorlevel 1 goto :fail

echo.
echo [2/5] Checking your Expo login ...
call npx --yes eas-cli@latest whoami >nul 2>nul
if errorlevel 1 (
  echo You are not logged in. Type your Expo username and password below, only in this window.
  call npx --yes eas-cli@latest login
  if errorlevel 1 goto :fail
)
call npx --yes eas-cli@latest whoami

echo.
echo [3/5] Linking the project to your Expo account ...
findstr /c:"projectId" app.json >nul 2>nul
if errorlevel 1 (
  echo If asked to create the project, answer Y.
  call npx --yes eas-cli@latest init
  if errorlevel 1 goto :fail
)

echo.
echo [4/5] Preparing the project for upload ...
where git >nul 2>nul
if errorlevel 1 (
  set EAS_NO_VCS=1
) else (
  if not exist ".git" git init >nul 2>nul
  git add -A >nul 2>nul
  git -c user.name=hamesh -c user.email=hamesh@local commit -m "hamesh app" >nul 2>nul
)

echo.
echo [5/5] Building the APK on Expo servers ...
echo If asked "Generate a new Android Keystore?" answer Y.
echo The free plan may queue the build for 10-25 minutes. Keep this window open, the APK link appears at the end.
echo.
call npx --yes eas-cli@latest build --platform android --profile preview
if errorlevel 1 goto :fail

echo.
echo ===== Done. Open the Build details link above on your phone and press Install, or download the APK. =====
pause
exit /b 0

:fail
echo.
echo [X] Something failed. Copy the last lines above and send them to Claude.
pause
exit /b 1
