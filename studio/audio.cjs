
const presets=[
 {id:'original',name:'Original sound',fx:[]},
 {id:'clarity',name:'Voice clarity',fx:['highpass=f=85','equalizer=f=2800:t=q:w=1.3:g=3','acompressor=threshold=0.125:ratio=3:attack=12:release=180']},
 {id:'denoise',name:'Noise reduction',fx:['highpass=f=65','afftdn=nf=-25']},
 {id:'podcast',name:'Podcast polish',fx:['highpass=f=80','afftdn=nf=-27','equalizer=f=2500:t=q:w=1.2:g=2.5','acompressor=threshold=0.125:ratio=3:attack=15:release=180','loudnorm=I=-16:TP=-1.5:LRA=11']},
 {id:'normalize',name:'Normalize loudness',fx:['loudnorm=I=-16:TP=-1.5:LRA=11']},
 {id:'warm',name:'Warm voice',fx:['highpass=f=60','equalizer=f=180:t=q:w=1.1:g=2.2','equalizer=f=5500:t=q:w=1.5:g=-1.5']},
 {id:'presence',name:'Bright presence',fx:['highpass=f=100','equalizer=f=3200:t=q:w=1.1:g=3','equalizer=f=6500:t=q:w=1.5:g=1.5']},
 {id:'level',name:'Level quiet speech',fx:['dynaudnorm=f=250:g=15']}
];
function clamp(v,a,b,d){v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;}
function settings(v={}){return {preset:presets.some(p=>p.id===v.preset)?v.preset:'original',gain:clamp(v.gain,0,200,100),fadeIn:clamp(v.fadeIn,0,5,0),fadeOut:clamp(v.fadeOut,0,5,0)};}
function filter(v,len){const s=settings(v),f=[...presets.find(p=>p.id===s.preset).fx];len=Math.max(.05,Number(len)||.05);f.push('volume='+s.gain/100);const fi=Math.min(s.fadeIn,len/2),fo=Math.min(s.fadeOut,len/2);if(fi)f.push('afade=t=in:st=0:d='+fi);if(fo)f.push('afade=t=out:st='+Math.max(0,len-fo)+':d='+fo);f.push('aresample=48000');return f.join(',');}
module.exports={presets,settings,filter};
