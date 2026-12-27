
'use strict';
const fs = require('fs');
const path = require('path');
const { wav, rate } = require('./pack.cjs');
const tau = 2 * Math.PI;
const specs = [];
// Each row: unique slug, display name, duration, starting frequency, sweep,
// noise mix, decay/smoothing character, default scene volume, searchable tags.
function family(category, kind, rows) {
  for (const [slug,name,duration,freq,sweep,grit,shape,level,tagText] of rows) {
    specs.push({id:'crfx-'+slug,name,category,kind,duration,freq,sweep,grit,shape,level,
      tags:[category.toLowerCase(), ...tagText.split('|')]});
  }
}
family('Impacts','impact',[
 ['impact-sub','Sub Pressure Hit',.85,48,-24,.12,4,30,'bass|deep|cinematic|reveal'],
 ['impact-punch','Tight Punch',.27,107,-70,.28,11,27,'punch|short|emphasis'],
 ['impact-slam','Heavy Door Slam',.52,81,-35,.65,5,28,'slam|door|dramatic'],
 ['impact-stomp','Soft Stomp',.41,62,-21,.28,7,23,'organic|thud|footstep'],
 ['impact-tap','Desk Knock',.23,179,-45,.42,13,23,'wood|knock|foley'],
 ['impact-snap','Sharp Crack',.20,290,-120,.78,16,22,'sharp|crack|transient'],
 ['impact-thunder','Distant Thunder Hit',1.42,36,-14,.86,3,24,'rumble|atmosphere|long'],
 ['impact-metal','Metal Body Hit',.58,231,-91,.33,7,26,'metal|clang|action'],
 ['impact-boom','Cinematic Boom',1.05,56,-45,.42,3.5,30,'low|impact|cinema'],
 ['impact-dust','Dusty Thump',.64,91,-59,.90,5.5,22,'dust|texture|soft']
]);
family('Whooshes','whoosh',[
 ['whoosh-fast','Fast Air Pass',.25,245,200,.92,3,22,'fast|swish|transition'],
 ['whoosh-soft','Silk Swipe',.47,180,65,.83,2,20,'soft|smooth|swipe'],
 ['whoosh-bass','Bass Air Sweep',.78,65,-40,.73,2.8,24,'bass|sweep|motion'],
 ['whoosh-sharp','Sharp Edge Swish',.30,520,480,.98,4,23,'sharp|cut|bright'],
 ['whoosh-long','Long Air Flyby',1.25,190,-20,.92,1.4,23,'flyby|long|pass'],
 ['whoosh-paper','Paper Whip',.35,340,-190,.98,5,21,'paper|whip|texture'],
 ['whoosh-slow','Slow Pull',.92,110,310,.85,2.4,21,'pull|easing|transition'],
 ['whoosh-reverse','Reverse Suction',.54,80,540,.96,5,22,'reverse|suck|reveal'],
 ['whoosh-space','Space Drift',1.10,155,-70,.57,1.2,20,'space|ambient|float'],
 ['whoosh-near','Near Camera Pass',.40,300,-220,.65,3.4,24,'camera|movement|pass']
]);
family('Risers','riser',[
 ['riser-air','Air Pressure Rise',.75,125,390,.97,2,23,'anticipation|air|reveal'],
 ['riser-sub','Sub-Bass Lift',1.18,32,95,.22,1.9,24,'bass|build|cinema'],
 ['riser-noise','Bright Noise Lift',1.02,210,780,.99,2.6,22,'noise|bright|transition'],
 ['riser-short','Micro Build',.28,210,750,.67,3,21,'short|quick|tease'],
 ['riser-tension','Tension Curl',1.52,140,414,.42,1.25,21,'tension|suspense|long'],
 ['riser-pull','Magnetic Draw',.62,265,305,.58,1.8,21,'magnet|pull|abstract'],
 ['riser-glass','Glass Pressure',.95,570,910,.27,2.2,18,'glass|shimmer|elevate'],
 ['riser-engine','Engine Windup',1.32,55,230,.69,1.65,23,'machine|build|motion'],
 ['riser-fizz','Fizz Lift',.60,360,620,.98,3.4,21,'fizz|spray|reveal'],
 ['riser-zoom','Focus Zoom',.48,85,480,.55,2.7,22,'zoom|focus|camera']
]);
family('Downlifters','down',[
 ['down-sink','Sub Sink',.87,105,-68,.21,3,25,'bass|drop|fall'],
 ['down-dive','Fast Dive',.33,1480,-1250,.23,6,21,'dive|sweep|whoop'],
 ['down-soft','Soft Descent',.96,310,-260,.62,2.3,20,'calm|exit|fade'],
 ['down-disappear','Disappear Puff',.42,730,-610,.91,4.5,20,'puff|exit|disappear'],
 ['down-wind','Wind Release',.70,210,-160,.97,3,21,'release|air|transition'],
 ['down-fall','Falling Weight',.54,125,-92,.58,3.8,25,'weight|fall|dramatic'],
 ['down-speed','Speed Brake',.49,540,-495,.45,5,24,'brake|velocity|action'],
 ['down-fail','Comic Failure Drop',.59,410,-350,.20,3.5,21,'comedy|failure|fall'],
 ['down-space','Deep Space Exit',1.35,210,-175,.42,1.7,20,'space|exit|ambient'],
 ['down-settle','Dust Settles',.78,145,-105,.96,2.6,19,'dust|settle|texture']
]);
family('Interface','ui',[
 ['ui-select','Selection Tick',.11,920,-240,.14,15,20,'selection|tick|button'],
 ['ui-confirm','Confirm Bleep',.23,740,320,.10,7,22,'confirm|bleep|button'],
 ['ui-cancel','Cancel Tap',.19,520,-280,.22,10,21,'cancel|error|tap'],
 ['ui-toggle','Toggle Switch',.14,370,170,.38,13,21,'toggle|switch|click'],
 ['ui-key','Tiny Key Press',.085,1400,-700,.65,16,18,'key|tap|keyboard'],
 ['ui-hover','Gentle Hover',.28,1160,190,.26,6,17,'hover|soft|subtle'],
 ['ui-camera','Camera Shutter Accent',.17,290,-180,.85,13,22,'camera|shutter|click'],
 ['ui-message','Message Bubble',.24,390,700,.09,8,21,'message|pop|bubble'],
 ['ui-lock','Lock Snap',.16,610,-170,.62,14,22,'lock|snap|mechanical'],
 ['ui-notify','Notification Pulse',.37,1250,-90,.06,6,21,'notification|pulse|alert']
]);
family('Glitches','glitch',[
 ['glitch-data','Data Skip',.27,720,-190,.72,17,20,'data|skip|digital'],
 ['glitch-static','Static Burst',.34,180,95,.97,25,20,'static|noise|distortion'],
 ['glitch-scan','Corrupted Scan',.64,630,900,.61,13,20,'scan|computer|error'],
 ['glitch-scrub','Media Scrub',.42,870,-590,.49,36,21,'scrub|digital|transition'],
 ['glitch-pixel','Pixel Break',.19,510,610,.82,29,21,'pixel|break|tiny'],
 ['glitch-signal','Broken Signal',.83,160,-50,.72,9,21,'signal|interference|long'],
 ['glitch-freeze','Frame Freeze',.47,305,110,.42,21,21,'freeze|frame|freeze'],
 ['glitch-stutter','Buffer Stutter',.55,1100,-300,.60,32,21,'stutter|buffer|error'],
 ['glitch-fault','System Fault',.71,92,-40,.57,15,22,'fault|system|buzz'],
 ['glitch-zap','Electric Zap',.15,1420,-960,.40,42,23,'zap|electric|arc']
]);
family('Textures','texture',[
 ['texture-paper','Paper Rustle',.53,560,60,.98,15,20,'paper|foley|page'],
 ['texture-gravel','Gravel Scatter',.65,230,-30,.96,9,21,'gravel|debris|rough'],
 ['texture-sand','Sand Pour',1.03,390,40,.99,22,19,'sand|pour|gentle'],
 ['texture-cloth','Cloth Brush',.44,120,-40,.97,8,18,'cloth|soft|brush'],
 ['texture-spray','Fine Spray',.72,850,250,.99,18,19,'spray|mist|fizz'],
 ['texture-scratch','Rough Scratch',.33,680,-190,.94,36,21,'scratch|scrape|foley'],
 ['texture-foil','Foil Crumple',.48,1050,410,.98,43,21,'foil|crumple|metal'],
 ['texture-grain','Granular Dust',.83,470,-65,.98,31,19,'grain|dust|particles'],
 ['texture-brush','Dry Brush',.40,190,125,.98,12,19,'brush|friction|swipe'],
 ['texture-splash','Tiny Splash',.29,630,-310,.92,24,20,'splash|liquid|water']
]);
family('Comic','comic',[
 ['comic-boing','Rubber Boing',.56,180,40,.035,11,22,'rubber|stretch|boing'],
 ['comic-squeak','Tiny Squeak',.30,920,540,.045,7,20,'squeak|tiny|surprise'],
 ['comic-pop','Cartoon Bubble Pop',.18,230,700,.14,14,23,'pop|bubble|funny'],
 ['comic-blip','Double-Take Blip',.41,570,-320,.03,16,20,'double take|reaction|comic'],
 ['comic-jelly','Jelly Wobble',.88,92,15,.065,8,20,'wobble|jelly|bouncy'],
 ['comic-spring','Spring Release',.51,330,-40,.11,13,22,'spring|release|bounce'],
 ['comic-curl','Whimsical Curl',.47,440,210,.04,10,20,'curl|curious|surprise'],
 ['comic-squash','Rubber Squash',.32,135,-95,.25,8,21,'squash|rubber|fall'],
 ['comic-gulp','Character Gulp',.37,430,-300,.09,13,20,'gulp|reaction|liquid'],
 ['comic-burp','Puff Bounce',.38,75,15,.65,9,20,'puff|bounce|funny']
]);
family('Mechanical','mechanical',[
 ['mechanical-latch','Latch Click',.16,380,-150,.63,7,22,'latch|metal|tool'],
 ['mechanical-clock','Clock Tick',.16,1130,-510,.55,5,20,'clock|tick|time'],
 ['mechanical-gear','Gear Turn',.65,195,80,.78,24,22,'gear|turn|machine'],
 ['mechanical-ratchet','Ratchet Pull',.46,260,160,.83,28,21,'ratchet|hand|machine'],
 ['mechanical-shift','Gear Shift',.31,160,280,.45,14,22,'shift|motion|lever'],
 ['mechanical-motor','Motor Spin',.92,95,200,.40,42,20,'motor|spin|machine'],
 ['mechanical-printer','Printer Sweep',.68,520,-180,.62,57,20,'printer|scan|office'],
 ['mechanical-hinge','Hinge Creak',.72,330,370,.33,10,21,'hinge|creak|door'],
 ['mechanical-reel','Reel Wind',.84,220,95,.65,34,21,'reel|wind|camera'],
 ['mechanical-release','Magnetic Release',.38,610,-420,.46,18,22,'magnet|release|snap']
]);
family('Accents','accent',[
 ['accent-glass','Glass Ping',.53,1250,-18,.025,6,18,'glass|ping|attention'],
 ['accent-spark','Spark Snap',.19,1850,-500,.67,19,19,'spark|snap|electric'],
 ['accent-metal','Metal Glint',.62,810,-35,.035,5,19,'metal|glint|shine'],
 ['accent-bright','Bright Flick',.26,1700,240,.16,11,18,'flick|highlight|bright'],
 ['accent-coin','Coin Flick',.35,1020,-250,.21,8,20,'coin|metal|money'],
 ['accent-dust','Shimmer Dust',.74,2300,-280,.39,4,17,'shimmer|particle|soft'],
 ['accent-soft','Soft Pulse Accent',.42,580,-45,.06,6,19,'soft|pulse|point'],
 ['accent-flash','Flash Exposure',.34,440,480,.80,8,21,'flash|camera|reveal'],
 ['accent-drop','Glass Droplet',.44,790,240,.07,7,18,'droplet|water|delicate'],
 ['accent-snap','Tiny Bright Snap',.12,1610,-670,.78,21,18,'tiny|snap|transition']
]);
const bank = specs.map(s => ({
  id:s.id,name:s.name,label:s.category+' / '+s.tags.slice(1,3).join(' • '),
  level:s.level,words:'',viral:false,category:s.category,tags:s.tags.slice(),
  duration:s.duration,source:'Original procedural synthesis'
}));
function seedFor(text) {
 let h=2166136261;for(const ch of text){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}
 return h>>>0 || 1;
}
function synth(s) {
 const n=Math.round(rate*s.duration), out=new Float32Array(n);
 let seed=seedFor(s.id), phase=0,p2=0,p3=0,low=0,fast=0,prevIn=0,prevOut=0;
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
 const noiseGain=s.grit, toneGain=1-s.grit;
 let peak=0;
 for(let i=0;i<n;i++){
  const t=i/rate,u=i/Math.max(1,n-1),n0=random();
  const progress=s.kind==='impact'?1-Math.exp(-12*u):s.kind==='down'?1-Math.exp(-3*u):u;
  let f=Math.max(20,s.freq+s.sweep*progress);
  if(s.kind==='comic')f=Math.max(30,f*(1+.23*Math.sin(tau*s.shape*t)*Math.exp(-3*u)));
  if(s.kind==='glitch')f=Math.max(35,Math.round(f/40)*40*(1+.28*Math.sin(tau*s.shape*t)));
  const coefficient=.02+.22*Math.min(1,f/1400);
  low+=coefficient*(n0-low);fast+=.45*(n0-fast);
  const high=n0-fast,band=fast-low;
  phase+=tau*f/rate;
  p2+=tau*f*(s.kind==='accent'?1.618:2.07)/rate;
  p3+=tau*f*2.731/rate;
  const sine=Math.sin(phase),resonant=.67*sine+.23*Math.sin(p2)+.10*Math.sin(p3);
  const fadeIn=Math.min(1,t/.004),fadeOut=Math.min(1,(s.duration-t)/Math.min(.045,s.duration*.20));
  let v=0;
  switch(s.kind){
   case 'impact':{
    const body=sine*Math.exp(-s.shape*u);
    const thump=(.8*low+.2*band)*Math.exp(-s.shape*.52*u);
    const attack=(band+.4*high)*Math.exp(-u*65)*1.5;
    v=(toneGain*body+noiseGain*thump)+attack*(.17+noiseGain*.55);
    break;
   }
   case 'whoosh':{
    const curve=Math.pow(Math.sin(Math.PI*u),s.shape*.5);
    const align=s.id.endsWith('reverse')?Math.pow(u,1.7):1;
    const air=(.35*low+.95*band+.40*high*(1+Math.sin(u*Math.PI)));
    v=(noiseGain*air+toneGain*sine*.4)*curve*align;
    break;
   }
   case 'riser':{
    const curve=Math.pow(u,s.shape*.62)*Math.min(1,(1-u)*16);
    const riseNoise=.65*low*(1-u)+1.05*band+high*u*.65;
    v=(noiseGain*riseNoise+toneGain*(sine*.8+.2*Math.sin(p2)))*curve;
    break;
   }
   case 'down':{
    const curve=Math.exp(-s.shape*u)*Math.min(1,u*36);
    v=(toneGain*(sine+.17*Math.sin(p2))+noiseGain*(.8*low+band+.15*high))*curve;
    break;
   }
   case 'ui':{
    const body=(sine+.17*Math.sin(p2))*Math.exp(-u*s.shape*.38),attack=(band+.7*high)*Math.exp(-u*40);
    v=(toneGain*body+noiseGain*attack)*Math.exp(-u*2);
    break;
   }
   case 'glitch':{
    const step=Math.floor(t*s.shape*1.31),gate=(step%5===3?.07:step%5===1?.43:1);
    const bit=Math.round((.7*sine+.3*Math.sin(p2))*7)/7;
    const buzz=noiseGain*(band+.45*high)+toneGain*bit;
    v=buzz*gate*Math.exp(-2.5*u)*(.7+.3*Math.sin(tau*s.shape*t));
    break;
   }
   case 'texture':{
    const grain=Math.max(0,Math.sin(tau*s.shape*t+.4*Math.sin(tau*5.9*t)))**2;
    const slow=.35+.65*Math.pow(Math.sin(Math.PI*u),1.15);
    const friction=band+.45*high+(.40+.2*Math.sin(tau*6*t))*low;
    v=(friction*(.15+.85*grain)+toneGain*sine*.2)*slow;
    break;
   }
   case 'comic':{
    const bouncy=.65+.35*Math.cos(tau*s.shape*t);
    const body=(sine+.22*Math.sin(p2)+.06*Math.sin(p3))*bouncy;
    v=(toneGain*body+noiseGain*(band+low))*Math.exp(-2.7*u);
    break;
   }
   case 'mechanical':{
    const g=Math.max(0,Math.sin(tau*s.shape*t))**12;
    const tail=.32*sine+.1*Math.sin(p2);
    const rasp=(band+.6*high)*g+low*.18;
    v=(noiseGain*rasp+toneGain*tail)*Math.exp(-1.5*u)*(.38+.62*Math.sin(Math.PI*u));
    break;
   }
   case 'accent':{
    const metallic=.72*sine*Math.exp(-s.shape*.5*u)+.42*Math.sin(p2)*Math.exp(-s.shape*u)+.26*Math.sin(p3)*Math.exp(-s.shape*1.7*u);
    const sparkle=(band+high*.4)*Math.exp(-25*u);
    v=toneGain*metallic+noiseGain*sparkle;
    break;
   }
  }
  // DC blocker, short click-free ends, then normalize per effect.
  const dc=v-prevIn+.996*prevOut;prevIn=v;prevOut=dc;
  const shaped=dc*fadeIn*fadeOut;
  out[i]=shaped;peak=Math.max(peak,Math.abs(shaped));
 }
 if(!Number.isFinite(peak)||peak<.001)throw Error('Invalid signal: '+s.id);
 const target=1.12/peak;
 for(let i=0;i<n;i++)out[i]*=target;
 out[0]=0;out[n-1]=0;
 return out;
}
function generate(outDir=path.join(__dirname,'assets'),{overwrite=false}={}) {
 fs.mkdirSync(outDir,{recursive:true});let written=0,kept=0;
 for(const s of specs){
  const file=path.join(outDir,s.id+'.wav');
  if(!overwrite&&fs.existsSync(file)){kept++;continue;}
  const data=synth(s);wav(file,data.length,(_,i)=>data[i]);written++;
 }
 return {written,kept,total:bank.length};
}
module.exports={bank,generate};
if(require.main===module)console.log(JSON.stringify(generate(undefined,{overwrite:process.argv.includes('--force')})));
