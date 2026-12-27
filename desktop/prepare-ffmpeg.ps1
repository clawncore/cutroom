$ErrorActionPreference='Stop'
$vendor=Join-Path $PSScriptRoot 'build/vendor-ffmpeg'
New-Item -ItemType Directory -Force -Path $vendor|Out-Null
$name='ffmpeg-n8.1.4-49-gaa9f7a5289-win64-gpl-8.1.zip'
$zipPath=Join-Path $vendor $name
if(!(Test-Path -LiteralPath $zipPath)){
 Invoke-WebRequest -Uri "https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/autobuild-2026-12-26-12-40/$name" -OutFile $zipPath
}
if((Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToLowerInvariant() -ne '710f1ec5edc9388689fd60746fac482191dd6e7aa1127d10e99689aa6ef5dcbf'){throw 'FFmpeg archive checksum mismatch.'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::OpenRead($zipPath)
try{
 foreach($entry in ($zip.Entries|Where-Object {$_.FullName -match '/bin/ffmpeg\.exe$|/LICENSE\.txt$|/README\.txt$'})){
  $target=Join-Path $vendor ([IO.Path]::GetFileName($entry.FullName))
  [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$target,$true)
 }
}finally{$zip.Dispose()}
if(!(Test-Path -LiteralPath "$vendor/ffmpeg.exe") -or !(Test-Path -LiteralPath "$vendor/LICENSE.txt")){throw 'Missing FFmpeg or GPL license.'}
& "$vendor/ffmpeg.exe" -version | Select-Object -First 1
