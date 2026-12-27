'use strict';

// Local, bounded reference analysis. It produces measurements and suggested
// editing settings only; no audio, decoded frames or source material are kept.
const fs = require('node:fs/promises');
const path = require('node:path');
const {spawn} = require('node:child_process');

const DEFAULT_FFMPEG = require('./ffmpeg.cjs');
const MAX_FILE_SIZE = 512 * 1024 * 1024;
const SAMPLE_SIZE = 32;
const SCENE_FPS = 12;
const SCENE_THRESHOLD = .30;
const round = (v,n=2) => Number(v.toFixed(n));
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
const percentile = (a,p) => {
  if (!a.length) return null;
  const sorted = [...a].sort((x,y)=>x-y);
  return sorted[Math.round((sorted.length-1)*p)];
};

async function localVideo(file) {
  if (typeof file !== 'string' || !file.trim() || /[\u0000\r\n]/.test(file)) throw Error('Choose a local reference video.');
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(file)) throw Error('Reference Lab accepts local video files only.');
  const full = path.resolve(file);
  const info = await fs.stat(full).catch(()=>null);
  if (!info?.isFile()) throw Error('Reference video not found.');
  if (info.size < 12 || info.size > MAX_FILE_SIZE) throw Error('Reference videos must be under 512 MB.');
  const handle = await fs.open(full,'r');
  let head;
  try {
    head = Buffer.alloc(16);
    await handle.read(head,0,16,0);
  } finally {
    await handle.close();
  }
  // Explicit demuxer based on a supported local container signature, rather
  // than allowing playlist/concat manifests to reference other resources.
  let format;
  const box = head.toString('ascii',4,8);
  if (['ftyp','moov','mdat','wide','free','skip','pnot'].includes(box)) format='mov';
  else if (head.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]))) format='matroska';
  else if (head.toString('ascii',0,4)==='RIFF' && head.toString('ascii',8,12)==='AVI ') format='avi';
  else throw Error('Reference Lab supports MP4, MOV, MKV, WebM and AVI videos.');
  return {full,format};
}

function capture(exe,args,{timeout=45_000,maxOut=1024*1024,maxErr=1024*1024}={}) {
  return new Promise((resolve,reject)=>{
    let done=false,stdout=[],stderr=[],outBytes=0,errBytes=0;
    const child=spawn(exe,args,{windowsHide:true,shell:false,stdio:['ignore','pipe','pipe']});
    const finish=(err,result)=>{
      if(done)return;
      done=true;
      clearTimeout(timer);
      if(err){child.kill(); reject(err);}
      else resolve(result);
    };
    const timer=setTimeout(()=>finish(Error('Reference analysis timed out. Try a shorter or lower-resolution reference video.')),timeout);
    child.stdout.on('data',b=>{
      outBytes+=b.length;
      if(outBytes>maxOut)return finish(Error('Reference analysis exceeded its output limit.'));
      stdout.push(b);
    });
    child.stderr.on('data',b=>{
      errBytes+=b.length;
      if(errBytes>maxErr)return finish(Error('Reference analysis exceeded its output limit.'));
      stderr.push(b);
    });
    child.on('error',()=>finish(Error('Reference analysis could not start FFmpeg.')));
    child.on('close',code=>{
      if(code!==0)return finish(Error('FFmpeg could not analyze this reference video.'));
      finish(null,{stdout:Buffer.concat(stdout),stderr:Buffer.concat(stderr).toString('utf8')});
    });
  });
}
function inputArgs(input,log='info') {
  return ['-hide_banner','-nostdin','-nostats','-loglevel',log,
    '-protocol_whitelist','file,pipe','-threads','2','-f',input.format,'-i',input.full];
}
function parseProbe(text) {
  const duration = text.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  const video = text.split(/\r?\n/).find(s=>/\bStream #.*\bVideo:/.test(s));
  const dims = video?.match(/(?:^|[,\s])(\d{2,5})x(\d{2,5})(?=[\s,\[])/);
  const seconds = duration && (+duration[1]*3600 + +duration[2]*60 + +duration[3]);
  if (!video || !dims || !seconds || seconds<=0) throw Error('Unable to read the reference video duration or dimensions.');
  const width=+dims[1],height=+dims[2];
  if (width > 8192 || height > 8192) throw Error('Reference resolution is too large. Use a smaller preview.');
  return {durationSeconds:seconds,width,height,audioPresent:/\bStream #.*\bAudio:/.test(text)};
}
function parseCuts(text,end) {
  const found=[];
  for(const line of text.split(/\r?\n/)) {
    if(!line.includes('showinfo') || !line.includes('pts_time:'))continue;
    const m=line.match(/\bpts_time:\s*(-?\d+(?:\.\d+)?)/);
    if(!m)continue;
    const t=+m[1];
    if(t<.20 || t>end-.12 || (found.length&&t-found.at(-1)<.25))continue;
    found.push(round(t,3));
  }
  return found;
}
function hueName(r,g,b,max,min) {
  if(max-min<26)return 'neutral';
  const delta=max-min;
  let h=max===r?60*((g-b)/delta):max===g?60*(2+(b-r)/delta):60*(4+(r-g)/delta);
  if(h<0)h+=360;
  if(h<18||h>=345)return 'red';
  if(h<48)return 'orange';
  if(h<75)return 'yellow';
  if(h<160)return 'green';
  if(h<200)return 'cyan';
  if(h<260)return 'blue';
  if(h<315)return 'violet';
  return 'pink';
}
function summarizeColors(buf) {
  const frameBytes=SAMPLE_SIZE*SAMPLE_SIZE*3;
  if(!buf.length || buf.length%frameBytes!==0) return null;
  const hueCounts={neutral:0,red:0,orange:0,yellow:0,green:0,cyan:0,blue:0,violet:0,pink:0};
  const n=buf.length/3;
  let sum=0,sq=0,sat=0,warm=0;
  for(let i=0;i<buf.length;i+=3) {
    const r=buf[i],g=buf[i+1],b=buf[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b);
    const l=.2126*r+.7152*g+.0722*b;
    sum+=l; sq+=l*l;
    sat+=max?(max-min)/max:0;
    warm+=(r-b)/255;
    hueCounts[hueName(r,g,b,max,min)]++;
  }
  const dominantColor=Object.keys(hueCounts).sort((a,b)=>hueCounts[b]-hueCounts[a])[0];
  const brightness=sum/n;
  return {
    brightness:round(brightness*100/255,1),
    saturation:round(sat*100/n,1),
    contrast:round(Math.sqrt(Math.max(0,sq/n-brightness*brightness))*200/255,1),
    warmth:round(warm*100/n,1),
    dominantColor,
    colorSamples:buf.length/frameBytes
  };
}
function summarizeAudio(text) {
  // Only aggregate one-second loudness bins; no sound samples, pitches,
  // tempo, exact transient times, or musical patterns leave FFmpeg.
  const levels=[];
  const re=/lavfi\.astats\.Overall\.RMS_level=(-?inf|[-+]?\d+(?:\.\d+)?)/gi;
  for(const m of text.matchAll(re))levels.push(m[1].toLowerCase().includes('inf')?-100:clamp(+m[1],-100,0));
  if(!levels.length)return null;
  const changes=levels.reduce((n,x,i)=>n+(i&&Math.abs(x-levels[i-1])>=6?1:0),0);
  return {
    present:true,
    sampleBins:levels.length,
    medianRmsDb:round(percentile(levels,.5),1),
    dynamicRangeDb:round(percentile(levels,.9)-percentile(levels,.1),1),
    energyChangesPerMinute:round(changes*60/Math.max(1,levels.length-1),1)
  };
}
function recommend(m) {
  const median=m.medianShotSeconds;
  const pace=m.cutTimes.length===0?'steady': median<1.5?'rapid':median<3?'brisk':median<5?'moderate':'steady';
  const vis=m.visual;
  const mood=!vis?'neutral':vis.saturation>=60?'vivid':vis.warmth>12?'warm':vis.warmth<-12?'cool':vis.brightness<30?'low-key':'neutral';
  const fast=pace==='rapid'||pace==='brisk';
  const templateId=fast?1:mood==='cool'||mood==='vivid'?12:mood==='warm'||mood==='low-key'?13:11;
  const clipSeconds=[15,30,45,60].sort((a,b)=>Math.abs(a-m.analyzedSeconds)-Math.abs(b-m.analyzedSeconds))[0];
  const shotSeconds=round(clamp(median, .8, 7),1);
  return {
    pacing:pace,
    shotSeconds,
    clipSeconds,
    transition:fast?'hard-cut':'soft-cut',
    captionStyle:fast?'bold-highlight':templateId===13?'editorial-serif':'clean-lower-third',
    colorMood:mood,
    templateId,
    soundStyle:fast?'short-original-accents':'subtle-original-accents',
    notes:[
      'Suggested settings, not a reconstruction of the reference. Adjust them to the new footage and story.',
      'Apply with original or licensed visuals and sound effects. No source media or soundtrack is included.',
      'Shot changes are estimates from visual change; fades, zooms, text, and actual transition types are not classified.'
    ]
  };
}
async function analyzeReference(file,{ffmpegPath=DEFAULT_FFMPEG,maxSeconds=120}={}) {
  if(typeof maxSeconds!=='number' || !Number.isFinite(maxSeconds) || maxSeconds<1 || maxSeconds>180)throw Error('Choose an analysis length from 1 to 180 seconds.');
  const input=await localVideo(file);
  const probe=await capture(ffmpegPath,[...inputArgs(input),'-map','0:v:0','-frames:v','1','-an','-f','null','-'],{timeout:20_000,maxErr:256*1024});
  const info=parseProbe(probe.stderr);
  const end=Math.min(info.durationSeconds,maxSeconds);
  const t=String(end);
  const scene=await capture(ffmpegPath,[...inputArgs(input),'-t',t,'-an','-map','0:v:0','-filter_threads','1','-vf',"scale=160:-2,fps=12,select='gt(scene,0.30)',showinfo",'-f','null','-']);
  const cutTimes=parseCuts(scene.stderr,end);
  let start=0;
  const shotLengths=[...cutTimes,end].map(s=>{const len=round(s-start,3);start=s;return len;});
  const colorArgs=[...inputArgs(input,'error'),'-t',t,'-an','-map','0:v:0','-filter_threads','1','-vf','fps=1:round=up,scale=32:32,format=rgb24','-f','rawvideo','pipe:1'];
  const colors=await capture(ffmpegPath,colorArgs,{maxOut:1024*1024,maxErr:128*1024});
  const visual=summarizeColors(colors.stdout);
  const warnings=[];
  if(!visual)warnings.push('Color sampling produced no frames.');
  let audio={present:info.audioPresent};
  if(info.audioPresent) {
    try {
      const a=await capture(ffmpegPath,[...inputArgs(input),'-t',t,'-map','0:a:0','-vn','-af','aresample=8000,asetnsamples=n=8000:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level','-f','null','-'],{timeout:30_000,maxErr:512*1024});
      audio=summarizeAudio(a.stderr)||audio;
      if(!audio.sampleBins)warnings.push('No aggregate audio measurements available.');
    } catch {warnings.push('Audio loudness analysis unavailable; visual analysis is complete.');}
  }
  const measured={
    durationSeconds:round(info.durationSeconds,3),
    analyzedSeconds:round(end,3),
    truncated:info.durationSeconds>maxSeconds,
    width:info.width,height:info.height,
    cutTimes,shotLengths,
    medianShotSeconds:round(percentile(shotLengths,.5),3),
    cutsPerMinute:round(cutTimes.length*60/end,1),
    sceneSamplingFps:SCENE_FPS,
    sceneThreshold:SCENE_THRESHOLD,
    visual,audio
  };
  if(measured.truncated)warnings.push('Only the first '+round(end,1)+' seconds were analyzed.');
  return {version:1,measured,recommendations:recommend(measured),warnings};
}
module.exports={analyzeReference};
