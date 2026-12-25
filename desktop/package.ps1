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
$zip=[IO.Compression.ZipFile]::Open("$PWD/payload.zip",'Update')
function Add-EditorFile($src,$name){
 $old=$zip.GetEntry($name)
 if($old){$old.Delete()}
 [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$src,$name)
}
try{
 foreach($name in 'Cutroom.exe','Uninstall.exe'){Add-EditorFile "$PWD/$name" $name}
 foreach($name in 'server.cjs','captions.cjs','director.html','director.js','index.html','library.cjs','pace.cjs','pack.cjs','panel.js','pexels.cjs','pixabay.cjs','planner.cjs','pop.jsx','reaction.cjs','scene.jsx','soundmap.cjs','stories.js','timeline.js','visuals.cjs'){
 Add-EditorFile "$PSScriptRoot\../studio/$name" "studio/$name"
 }
 foreach($name in 'node.exe','studio/tools/tiny.bin','studio/tools/Release/whisper-cli.exe','node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe','node_modules/remotion/package.json'){
 if(!$zip.GetEntry($name)){throw "Missing $name"}
 }
 $zip.Entries.Count
}finally{$zip.Dispose()}
& $csc @opts /resource:payload.zip,payload.zip "/out:$PSScriptRoot\Cutroom-Setup-1.0.0-x64.exe" "$PSScriptRoot\Setup.cs"
if($LASTEXITCODE){throw 'Installer build failed'}
Get-Item "$PSScriptRoot\Cutroom-Setup-1.0.0-x64.exe" | Select-Object Length

