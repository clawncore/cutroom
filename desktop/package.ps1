$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot\build"
$csc='C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe'
& $csc /nologo /target:winexe /platform:x64 /win32icon:Cutroom.ico /r:lib/net462/Microsoft.Web.WebView2.Core.dll /r:lib/net462/Microsoft.Web.WebView2.WinForms.dll /out:Cutroom.exe "$PSScriptRoot\Cutroom.cs"
if($LASTEXITCODE){throw 'Launcher build failed'}
$opts=@('/nologo','/target:winexe','/platform:x64','/win32icon:Cutroom.ico','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/r:Microsoft.CSharp.dll')
& $csc @opts /out:Uninstall.exe "$PSScriptRoot\Setup.cs"
if($LASTEXITCODE){throw 'Setup build failed'}
if($args -contains '-compileOnly'){return}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$vendor=Join-Path $PWD 'vendor-ffmpeg'
if(!(Test-Path "$vendor/ffmpeg.exe")){& "$PSScriptRoot/prepare-ffmpeg.ps1"}
if(!(Test-Path "$PWD/vendor-notices/Node-LICENSE.txt")){& "$PSScriptRoot/prepare-release-notices.ps1"}
Copy-Item -LiteralPath "$PWD/payload.zip" -Destination "$PWD/payload-1.1.0.zip" -Force
$zip=[IO.Compression.ZipFile]::Open("$PWD/payload-1.1.0.zip",'Update')
function Add-EditorFile($src,$name){
 $old=$zip.GetEntry($name)
 if($old){$old.Delete()}
 [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$src,$name)
}
try{
 foreach($entry in @($zip.Entries|Where-Object {$_.FullName -like 'node_modules/@ffmpeg-installer/*'})){$entry.Delete()}
 Add-EditorFile "$vendor/ffmpeg.exe" 'studio/tools/ffmpeg.exe'
 Add-EditorFile "$vendor/LICENSE.txt" 'studio/tools/FFmpeg-LICENSE.txt'
 Add-EditorFile "$PSScriptRoot/THIRD-PARTY-NOTICES.md" 'THIRD-PARTY-NOTICES.md'
 foreach($license in 'Node-LICENSE.txt','WhisperCpp-LICENSE.txt','Whisper-LICENSE.txt'){Add-EditorFile "$PWD/vendor-notices/$license" $license}
 foreach($name in 'Cutroom.exe','Uninstall.exe'){Add-EditorFile "$PWD/$name" $name}
 foreach($name in 'server.cjs','batch.cjs','reference.cjs','audio.cjs','ffmpeg.cjs','captions.cjs','director.html','director.js','index.html','library.cjs','pace.cjs','pack.cjs','panel.js','pexels.cjs','pixabay.cjs','planner.cjs','pop.jsx','reaction.cjs','scene.jsx','soundmap.cjs','sfx-packs.cjs','stories.js','timeline.js','visuals.cjs'){
 Add-EditorFile "$PSScriptRoot\../studio/$name" "studio/$name"
 }
 foreach($name in 'sound-map.json','airrise.wav','deepimpact.wav','softtap.wav','datapulse.wav'){Add-EditorFile "$PSScriptRoot/../studio/assets/$name" "studio/assets/$name"}
 foreach($name in 'podcast.jpg','research.jpg','lifestyle.jpg','podcast.mp4','research.mp4','lifestyle.mp4'){Add-EditorFile "$PSScriptRoot/../studio/assets/demos/$name" "studio/assets/demos/$name"}
 Get-ChildItem -LiteralPath "$PSScriptRoot/../studio/assets" -Filter 'crfx-*.wav' -File | ForEach-Object {Add-EditorFile $_.FullName "studio/assets/$($_.Name)"}
 foreach($name in 'node.exe','studio/tools/tiny.bin','studio/tools/Release/whisper-cli.exe','studio/tools/ffmpeg.exe','node_modules/remotion/package.json'){
 if(!$zip.GetEntry($name)){throw "Missing $name"}
 }
 $zip.Entries.Count
}finally{$zip.Dispose()}
& $csc @opts /resource:payload-1.1.0.zip,payload.zip "/out:$PSScriptRoot\Cutroom-Setup-1.1.0-x64.exe" "$PSScriptRoot\Setup.cs"
if($LASTEXITCODE){throw 'Installer build failed'}
Get-Item "$PSScriptRoot\Cutroom-Setup-1.1.0-x64.exe" | Select-Object Length

