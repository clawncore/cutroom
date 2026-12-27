$ErrorActionPreference='Stop'
$d=Join-Path $PSScriptRoot 'build/vendor-notices'
New-Item -ItemType Directory -Path $d -Force | Out-Null
$sources=@{
 'Node-LICENSE.txt'='https://raw.githubusercontent.com/nodejs/node/v26.13.1/LICENSE'
 'WhisperCpp-LICENSE.txt'='https://raw.githubusercontent.com/ggml-org/whisper.cpp/master/LICENSE'
 'Whisper-LICENSE.txt'='https://raw.githubusercontent.com/openai/whisper/main/LICENSE'
}
foreach($name in $sources.Keys){
 $out=Join-Path $d $name
 if(!(Test-Path -LiteralPath $out)){Invoke-WebRequest -Uri $sources[$name] -OutFile $out}
 if((Get-Item -LiteralPath $out).Length -lt 150){throw "Invalid $name"}
}
