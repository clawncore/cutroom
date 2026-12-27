$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$target=Join-Path $PSScriptRoot ('build/Installed-1.1.0-'+[Guid]::NewGuid().ToString('N'))
if(!(Test-Path "$target/Cutroom.exe") -or !(Test-Path "$target/studio/jobs")){
 $setup=Start-Process -FilePath "$PSScriptRoot/Cutroom-Setup-1.1.0-x64.exe" -WindowStyle Hidden -PassThru -Wait -ArgumentList @('--test-install',$target)
 if($setup.ExitCode){Get-Content setup-error.txt;throw 'Install test failed'}
}
Set-Location $target
$smoke=Start-Process -FilePath "$target/Cutroom.exe" -WorkingDirectory $target -WindowStyle Hidden -ArgumentList '--smoke' -PassThru
if(!$smoke.WaitForExit(60000)){throw 'Window did not finish loading'}
$smokeResult=Get-Content smoke.txt -Raw;Write-Output $smokeResult;if($smokeResult -notmatch 'Cutroom' -or $smokeResult -notmatch '104'){throw 'Launcher failed to load the updated template catalog.'}
& ./node.exe -e "console.log(process.version,require('remotion').VERSION);console.log(require('./studio/director.js').styles.length)"
$ff="$target/studio/tools/ffmpeg.exe"
& $ff -hide_banner -loglevel error -y -f lavfi -i 'color=c=0x3065AD:s=360x640:d=1:r=25' -f lavfi -i 'anullsrc=r=48000:cl=stereo' -shortest -t 1 -c:v libx264 -c:a aac "$target/studio/smoke.mp4"
if($LASTEXITCODE){throw 'FFmpeg failed'}
& ./node.exe -e "let {render}=require('./studio/server.cjs'),fs=require('fs');fs.mkdirSync('smoke',{recursive:true});fs.copyFileSync('smoke.mp4','smoke/source.mp4');let words=[{text:'Cutroom',a:0,b:.8,scene:0,kind:'speaker',template:7,fx:'pop'}];render({dir:'smoke',duration:1,words,audio:true,outputs:[]},{sourceWords:words,count:1,start:0,seconds:1,fit:'contain',captions:true,template:7,style:'Director',auto:true,exact:true}).then(()=>console.log('Export complete'))"
if($LASTEXITCODE){throw 'Render failed'}
$out=(Get-ChildItem studio/smoke/reel-*.mp4 | Select-Object -First 1).FullName
& $ff -loglevel error -xerror -i $out -map 0:v -map 0:a -f null -
if($LASTEXITCODE){throw 'Decode failed'}
Get-Item $out | Select-Object Name,Length

