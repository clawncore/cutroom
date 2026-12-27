$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot/.."
Add-Type -AssemblyName System.IO.Compression.FileSystem
$base=$PWD.Path
$zip=[IO.Compression.ZipFile]::Open("$base/desktop/build/payload.zip",'Create')
function Add-PayloadFile([string]$src,[string]$name){
 [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$src,$name,[IO.Compression.CompressionLevel]::Fastest)
}
try{
 foreach($dir in [IO.Directory]::GetDirectories("$base/node_modules")){
 if([IO.Path]::GetFileName($dir) -in @('.bin','.cache')){continue}
 foreach($file in [IO.Directory]::EnumerateFiles($dir,'*',[IO.SearchOption]::AllDirectories)){Add-PayloadFile $file ($file.Substring($base.Length+1).Replace('\','/'))}
 }
 foreach($file in @('package.json','package-lock.json','studio/tools/tiny.bin')){Add-PayloadFile "$base/$file" $file}
 foreach($folder in @('studio/tools/Release','studio/assets/icons')){
 foreach($file in [IO.Directory]::EnumerateFiles("$base/$folder",'*',[IO.SearchOption]::AllDirectories)){
 if($file -match '\.exe$' -and $file -notmatch 'whisper-cli.exe$'){continue}
 Add-PayloadFile $file ($file.Substring($base.Length+1).Replace('\','/'))
 }}
 foreach($name in @('anton-latin-400-normal.woff2','Anton-LICENSE.txt','Lucide-LICENSE.txt','sound-map.json','boom.wav','buzz.wav','click.wav','coin.wav','flash.wav','glitch.wav','paper.wav','pop.wav','rewind.wav','sparkle.wav','spring.wav','squeak.wav','suction.wav','swipe.wav','thud.wav','tumble.wav','airrise.wav','deepimpact.wav','softtap.wav','datapulse.wav')){Add-PayloadFile "$base/studio/assets/$name" "studio/assets/$name"}
 foreach($name in 'podcast.jpg','research.jpg','lifestyle.jpg','podcast.mp4','research.mp4','lifestyle.mp4'){Add-PayloadFile "$base/studio/assets/demos/$name" "studio/assets/demos/$name"}
 Get-ChildItem -LiteralPath "$base/studio/assets" -Filter 'crfx-*.wav' -File | ForEach-Object {Add-PayloadFile $_.FullName "studio/assets/$($_.Name)"}
 Add-PayloadFile (Get-Command node.exe).Source 'node.exe'
 foreach($dll in @('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')){Add-PayloadFile "$base/desktop/build/lib/net462/$dll" $dll}
 Add-PayloadFile "$base/desktop/build/runtimes/win-x64/native/WebView2Loader.dll" 'WebView2Loader.dll'
 foreach($name in @('NOTICE.txt','LICENSE.txt')){Add-PayloadFile "$base/desktop/build/$name" "WebView2-$name"}
}finally{$zip.Dispose()}
(Get-Item desktop/build/payload.zip).Length
