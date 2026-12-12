@echo off
setlocal
set "TOWN_DIR=%~dp0"
set "TOWN_FILE=%TOWN_DIR%index.html"
set "TOWN_URL=file:///%TOWN_FILE:\=/%"
set "PROFILE=%LOCALAPPDATA%\SnowlightTownPreview"

if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --allow-file-access-from-files --user-data-dir="%PROFILE%" "%TOWN_URL%"
  exit /b 0
)

if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --allow-file-access-from-files --user-data-dir="%PROFILE%" "%TOWN_URL%"
  exit /b 0
)

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --allow-file-access-from-files --user-data-dir="%PROFILE%" "%TOWN_URL%"
  exit /b 0
)

if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --allow-file-access-from-files --user-data-dir="%PROFILE%" "%TOWN_URL%"
  exit /b 0
)

echo.
echo No Microsoft Edge or Google Chrome was found.
echo Please upload the entire snowlight-town folder to an HTTPS static host.
echo.
pause
