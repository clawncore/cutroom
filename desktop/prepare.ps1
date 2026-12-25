$ErrorActionPreference='Stop'
$installed=Join-Path $env:LOCALAPPDATA 'Cutroom/studio/tools'
if(!(Test-Path "$installed/tiny.bin")){throw 'Install Cutroom 1.0.0 first for the bundled Whisper runtime.'}
$tools=Join-Path $PSScriptRoot '../studio/tools'
New-Item -ItemType Directory -Force "$tools/Release","$PSScriptRoot/build" | Out-Null
Copy-Item -LiteralPath "$installed/tiny.bin" -Destination "$tools/tiny.bin"
Copy-Item -Path "$installed/Release/*.dll","$installed/Release/whisper-cli.exe" -Destination "$tools/Release"
Invoke-WebRequest -UseBasicParsing 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg' -OutFile "$PSScriptRoot/build/webview.zip"
Expand-Archive -LiteralPath "$PSScriptRoot/build/webview.zip" -DestinationPath "$PSScriptRoot/build" -Force
