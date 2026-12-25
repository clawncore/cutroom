const subtitles=require('./captions.cjs');
const pace=require('./pace.cjs');
const library=require('./library.cjs');
const soundmap=require('./soundmap.cjs');
const fs=require('fs'),path=require('path'),http=require('http'),{spawn}=require('child_process'),{randomUUID}=require('crypto'),{pipeline}=require('stream/promises');
process.chdir(__dirname);
const art=require('./visuals.cjs');
const ff=path.resolve('../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'),cli=path.resolve('../node_modules/@remotion/cli/remotion-cli.js');
fs.mkdirSync('jobs',{recursive:true});
const jobs=new Map(),port=process.env.CUTROOM_DESKTOP==='1'?14319:4319;
const save=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2));
const read=file=>JSON.parse(fs.readFileSync(file));
const run=(cmd,args,progress)=>new Promise((ok,no)=>{
 const p=spawn(cmd,args,{windowsHide:true,cwd:args[0]===cli?path.dirname(__dirname):__dirname});let log='';
 function data(b){log=(log+b).slice(-3000);progress?.(String(b))}
 p.stdout.on('data',data);p.stderr.on('data',data);p.on('error',no);p.on('close',n=>n?no(Error(log||cmd+' exited '+n)):ok(log))
});
const video=(...a)=>run(ff,['-y','-hide_banner','-loglevel','error',...a]);
let queue=Promise.resolve();
function enqueue(j,fn){
 j.status='Queued';j.busy=true;j.error='';
 queue=queue.then(async()=>{try{await fn();j.status='Ready'}catch(e){j.error=e.message;j.status='Failed';console.error(e.message)}finally{j.busy=false;save(j.dir+'/state.json',j)}})
}
async function analyze(j){
 const d=j.dir;
 j.status='Reading footage';
 const meta=await run(ff,['-hide_banner','-i',d+'/source.mp4','-t','0.01','-f','null','-']);
 const m=meta.match(/Duration: (\d+):(\d+):([\d.]+)/);
 if(!m)throw Error('Cannot read video duration');
 j.duration=+m[1]*3600 + +m[2]*60 + +m[3];j.audio=meta.includes('Audio:');
 if(!fs.existsSync(d+'/speech.json')){j.words=[];return}
 j.words=j.audio?read(d+'/speech.json').transcription.filter(x=>x.text.trim()).map(x=>({text:x.text.trim(),a:x.offsets.from/1000,b:x.offsets.to/1000})):[];
}
function local(j,o){
 let pos=o.start,out=[];
 while(pos<j.duration-.4&&out.length<o.count){
 let end=Math.min(j.duration,pos+o.seconds);
 if(end<j.duration&&!o.exact)end=j.words.filter(w=>w.b>pos+o.seconds*.75&&w.b<=end&&/[.?!]$/.test(w.text)).at(-1)?.b||end;
 let cards=[],next=pos+1;
 for(let [i,w] of j.words.entries()){
 if(w.a<next||w.a>end-2.3)continue;
 const text=w.text.replace(/[.,?!]$/,'');
 if(!/^(unlimited|infinite|people|team|employees|founder|business|problem|network|money|brain|friends|community|growth|steps|ideas|work|strategy|process|plan|design|system|goals|\d[\d,]*)$/i.test(text))continue;
 const lead=j.words.slice(Math.max(0,i-3),i).filter(x=>x.a>=pos).map(x=>x.text).join(' ');
 cards.push({at:w.a-pos,lead,text,type:/unlimited|infinite|\d/i.test(text)?'symbol':'network'});next=w.a+7
 }
 out.push({start:pos,end,cards});pos=end
 }
 return out
}
async function render(j,o){
 const d=j.dir,dir=d+'/'+randomUUID();fs.mkdirSync(dir+'/media',{recursive:true});
 const probe=await run(ff,['-hide_banner','-i',d+'/source.mp4','-frames:v','1','-an','-f','null','-']);
 const dimsFound=[...probe.matchAll(/Video:.*? (\d{2,5})x(\d{2,5})[ ,[]/g)].at(-1);
 const portrait=dimsFound?Number(dimsFound[1])<=Number(dimsFound[2]):true;
 if(o.fit==='auto')o.fit=portrait?'contain':'cover';
 const protect=portrait||o.fit==='contain';
 j.status='Planning scenes';const clips=local({...j,words:o.sourceWords},o);if(!clips.length)throw Error('No clips found. Check start time or try local mode.');
 save(dir+'/plan.json',clips);
 for(let [k,c] of clips.entries()){
 let label='Reel '+(k+1)+' / '+clips.length+' · ',len=c.end-c.start,frames=Math.max(1,Math.floor(len*25));
 j.status=label+'Preparing';
 const quick=o.style==='Focus',rawLength=len;
 let log='';
 if(o.trim&&j.audio){
 j.status=label+'Measuring pauses';
 log=await run(ff,['-hide_banner','-nostats','-ss',String(c.start),'-t',String(len),'-i',d+'/source.mp4','-vn','-af','silencedetect=noise=-32dB:d=0.32','-f','null','-'])
 }
 const {cuts,project,video:vcut,audio:acut}=pace.pacing(log,len,o.cuts||[],c.start);
 len=project(len);frames=Math.max(1,Math.floor(len*25+.0001));
 if(len<.2)throw Error('Almost all silence. Turn off pause cutting and retry.');
 const words=o.sourceWords.filter(w=>w.b>c.start&&w.a<c.end).map(w=>({...w,a:project(w.a-c.start),b:project(Math.min(rawLength,w.b-c.start))})).filter(w=>w.b-w.a>.001);
 for(const card of c.cards)card.at=project(card.at);
 const title=quick&&o.intro!==false?pace.hook(words,o.title):'';
 save(dir+'/timing-'+k+'.json',{cuts,rawLength,len,title,words});
 const dynamic=['Punch','Pulse'].includes(o.style);
 const {events,...motion}=require('./pack.cjs').direct(words,len);
 const stories=o.graphics&&o.stories!==false?require('./stories.js').match(words,len,o.storyRules):[];
 const badges=o.graphics&&o.theme!=='Classic'?art.cues(words,len,o.rules):[];
 const symbols=[...stories,...badges.filter(b=>!stories.some(x=>b.end>x.at-.15&&b.at<x.end+.12))].sort((a,b)=>a.at-b.at);
 const classic=!stories.length&&o.graphics&&o.theme==='Classic';
 const props={protect,dynamic,graphics:classic,...motion,frames,words,cards:classic?c.cards:[],captions:o.captions,fit:o.fit,style:o.style,accent:o.style==='Noir'?'#caff60':'#2752b0'};
 if(o.style==='Director')for(const id of new Set(words.map(w=>w.kind)))if(id.startsWith('lib-'))fs.copyFileSync('library/'+id+'.mp4',dir+'/media/'+id+'.mp4');
 save(dir+'/props.json',props);
 const source=['-ss',String(c.start),'-t',String(rawLength),'-i',d+'/source.mp4'];
 if(j.audio)source.push('-af',acut);
 await video(...source,'-vf','fps=25'+vcut+',scale=-2:min(ih\\,'+(o.hd?1920:960)+')','-c:v','libx264','-preset','ultrafast','-crf','16','-pix_fmt','yuv420p','-c:a','aac',dir+'/media/clip.mp4');
 if(quick){
 j.status=label+'Composing hook and captions';
 const sub=dir+'/captions-'+k+'.ass',width=o.hd?1080:540,height=o.hd?1920:960;
 pace.ass(sub,words,len,title,o.captions,classic,o.captionStyle,o.captionColor);
 const dims=width+':'+height;
 const layout=o.fit==='cover'?'scale='+dims+':force_original_aspect_ratio=increase,crop='+dims:'scale='+dims+':force_original_aspect_ratio=decrease,pad='+dims+':(ow-iw)/2:(oh-ih)/2:color=0x141318';
 const zoom=!protect&&o.fit==='cover'?",split[bg][fg];[fg]crop=trunc(iw*.90/2)*2:trunc(ih*.90/2)*2,scale="+dims+"[close];[bg][close]overlay=enable='between(mod(t,6.8),0,1.8)+between(mod(t,6.8),4.6,5.5)'":'';
 await video('-i',dir+'/media/clip.mp4','-filter_complex','[0:v]'+layout+',setsar=1'+zoom+',ass='+sub+'[v]','-map','[v]','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',dir+'/silent.mp4')
 }else{
 if(dynamic){
 const vf=o.fit==='cover'?'scale='+ (o.hd?'1080:1920':'540:960')+':force_original_aspect_ratio=increase,crop='+(o.hd?'1080:1920':'540:960'):'scale='+(o.hd?'1080:1920':'540:960')+':force_original_aspect_ratio=decrease';
 await video('-i',dir+'/media/clip.mp4','-vf',vf+',tpad=stop_mode=clone:stop_duration=1','-frames:v',String(frames),'-q:v','2','-start_number','0',dir+'/media/v%d.jpg')
 }
 j.status=label+'Opening Remotion';
 await run(process.execPath,[cli,'render',path.resolve('scene.jsx'),'Reel',path.resolve(dir,'silent.mp4'),'--props='+path.resolve(dir,'props.json'),'--public-dir='+path.resolve(dir,'media'),'--scale='+(o.hd?1:.5),'--concurrency=1','--overwrite'],s=>{const m=s.match(/Rendered (\d+)\/(\d+)/);if(m)j.status=label+Math.floor(100*m[1]/m[2])+'%'});
 }
 const file='reel-'+(j.outputs.length+1)+'-'+randomUUID().slice(0,5)+'.mp4';
 const args=['-i',dir+'/silent.mp4','-i',dir+'/media/clip.mp4'],mix=[],inputs=[];
 if(j.audio)inputs.push('[1:a]');
 let n=2;
 if(o.music){args.push('-stream_loop','-1','-i',d+'/music');mix.push('['+n+++':a]volume=0.12,afade=t=out:st='+Math.max(0,len-1)+':d=1[m]');inputs.push('[m]')}
 if(o.auto!==false&&!o.sfx){
 const sounds=o.style==='Director'?require('./director.js').events(words,len,Math.max(0,Math.min(1,Number(o.level??.65)))):soundmap.schedule(words,props.cards,motion.cues,len,o);
 save(dir+'/sound-map-'+(k+1)+'.json',sounds);
 soundmap.mix(dir+'/fx.wav',len,sounds);
 args.push('-i',dir+'/fx.wav');inputs.push('['+n+++':a]')
 }
 if(o.sfx)for(let card of (dynamic?props.cues:props.cards).slice(0,12)){let ms=Math.round(card.at*1000);args.push('-i',d+'/effect');mix.push('['+n+':a]atrim=duration=2,volume=0.25,adelay='+ms+'|'+ms+'[s'+n+']');inputs.push('[s'+n+++']')}
 if(inputs.length){mix.push(inputs.join('')+'amix=inputs='+inputs.length+':duration=longest,volume='+inputs.length+',alimiter=limit=0.85:level=0[a]');}
 const stream=art.overlay(dir,symbols,o,args,mix,n);
 if(inputs.length)args.push('-map','[a]','-c:a','aac');if(mix.length)args.push('-filter_complex',mix.join(';'));
 if(symbols.length){save(dir+'/symbols-'+k+'.json',symbols);args.push('-map','['+stream+']','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p')}
 else args.push('-map','0:v','-c:v','copy');
 await video(...args,'-t',String(frames/25),'-movflags','+faststart',d+'/'+file);
 if(dynamic)for(let i=0;i<frames;i++)fs.rmSync(dir+'/media/v'+i+'.jpg',{force:true});
 const sidecar=words.length&&o.captions?file.replace('.mp4','.srt'):null;
 if(sidecar)fs.writeFileSync(d+'/'+sidecar,subtitles.srt(words));
 j.outputs.unshift({file,sidecar,title,style:o.style,template:o.template??0,removed:rawLength-len,start:c.start,end:c.end,hd:o.hd});save(d+'/state.json',j)
 }
 fs.rmSync(dir+'/media/clip.mp4');fs.rmSync(dir+'/silent.mp4')
}
for(const id of fs.readdirSync('jobs')){
 const dir='jobs/'+id;if(fs.existsSync(dir+'/state.json')){let j=read(dir+'/state.json');if(j.busy){j.busy=false;j.status='Interrupted'}jobs.set(id,j)}
 else if(id==='demo'){let j={dir,id,name:'premium-intro.mp4',outputs:[]};jobs.set(id,j);enqueue(j,()=>analyze(j))}
}
function sendFile(req,res,file,type){
 const size=fs.statSync(file).size,range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
 let a=range?+range[1]:0,b=range&&range[2]?Math.min(+range[2],size-1):size-1;
 if(a>b)return res.writeHead(416).end();
 res.setHeader('Content-Type',type);res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',b-a+1);
 if(range){res.statusCode=206;res.setHeader('Content-Range','bytes '+a+'-'+b+'/'+size)}
 fs.createReadStream(file,{start:a,end:b}).pipe(res)
}
async function waveform(j){
 const file=j.dir+'/wave.json';if(fs.existsSync(file))return read(file);
 if(!j.audio)return [];
 const arr=Array(1600).fill(0);let count=0;
 await new Promise((ok,no)=>{
 const p=spawn(ff,['-loglevel','error','-i',j.dir+'/source.mp4','-vn','-ac','1','-ar','8000','-f','u8','-'],{windowsHide:true});
 p.stdout.on('data',b=>{for(const n of b){const i=Math.min(1599,Math.floor(count++*1600/(8000*j.duration)));arr[i]=Math.max(arr[i],Math.abs(n-128))}});
 p.on('error',no);p.on('close',v=>v?no(Error('Audio unavailable')):ok())
 });save(file,arr);return arr
}
module.exports={render,analyze};if(require.main===module)http.createServer(async(req,res)=>{
 try{
 if(req.headers.host!=='127.0.0.1:'+port||req.method==='POST'&&req.headers['x-studio']!=='1')return res.writeHead(403).end();
 const [_,route,id,file]=req.url.split('?')[0].split('/'),j=jobs.get(id);
 res.setHeader('Cache-Control','no-store');
 const json=v=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(v))};
 if((route==='pexels'||route==='pixabay')&&req.method==='POST'){
 let body='';for await(const chunk of req){body+=chunk;if(body.length>4096)throw Error('Search request too large')}
 return json(await require('./pexels.cjs').run({...JSON.parse(body),provider:route},video))
 }
 if(route==='library'){
 if(req.method==='POST')return json(await library.add(req,video));
 return json(library.items())
 }
 if(route==='asset'){
 const item=library.items().find(x=>x.id===id);
 if(item)return item.sound?sendFile(req,res,'assets/'+id+'.wav','audio/wav'):sendFile(req,res,'library/'+id+'.mp4','video/mp4')
 }
 if(!route||route==='director')return sendFile(req,res,'director.html','text/html; charset=utf-8');
 if(route==='motion')return sendFile(req,res,'director.js','application/javascript');
 if(route==='desktop-status')return json({busy:[...jobs.values()].some(j=>j.busy)});
 if(route==='wave'&&j)return json(await waveform(j));
 if(route==='stories'||route==='timeline')return sendFile(req,res,route+'.js','application/javascript');
 if(route==='visuals')return json({icons:art.icons,rules:art.rules});
 if(route==='symbol'){res.setHeader('Content-Type','image/svg+xml');return res.end(art.svg(id,file))}
 if(route==='panel')return sendFile(req,res,'panel.js','application/javascript');
 if(route==='bank')return json(soundmap.bank);
 if(route==='sound'&&soundmap.bank.some(x=>x.id===id))return sendFile(req,res,'assets/'+id+'.wav','audio/wav');
 if(route==='classic')return sendFile(req,res,'index.html','text/html; charset=utf-8');
 if(route==='list')return json([...jobs.values()].map(({id,name})=>({id,name})));
 if(route==='job'&&j)return json({...j,lines:subtitles.groups(j.words||[])});
 if(route==='sub'&&j&&file&&j.outputs.some(x=>x.sidecar===file))return sendFile(req,res,j.dir+'/'+file,'application/x-subrip');
 if(route==='transcript'&&j){res.setHeader('Content-Type','text/plain; charset=utf-8');return res.end(subtitles.srt(j.words||[]))}
 if(route==='media'&&j&&(file==='source.mp4'||j.outputs.some(o=>o.file===file)))return sendFile(req,res,j.dir+'/'+file,'video/mp4');
 if(req.method!=='POST')return res.writeHead(404).end();
 if(route==='upload'){
 const id=randomUUID(),dir='jobs/'+id;fs.mkdirSync(dir);
 await pipeline(req,fs.createWriteStream(dir+'/source.mp4'));
 let x={id,dir,name:decodeURIComponent(req.headers['x-name']),outputs:[]};jobs.set(id,x);enqueue(x,()=>analyze(x));return json({id})
 }
 if(!j||j.busy)throw Error('Project unavailable or busy');
 if(['music','effect'].includes(route)){await pipeline(req,fs.createWriteStream(j.dir+'/'+route));return json(true)}
 if(route==='transcribe'){enqueue(j,()=>subtitles.transcribe(j,run,video));return json(true)}
 if(route==='retry'){enqueue(j,()=>analyze(j));return json(true)}
 if(!['render','lines','plan'].includes(route))throw Error('Invalid route');
 let data='';req.setEncoding('utf8');for await(let b of req){data+=b;if(data.length>2000000)throw Error('Request too large')}
 let o=JSON.parse(data);
 if(route==='plan')return json(await require('./planner.cjs').plan(j,o,library.items()));
 if(route==='lines'){
 const next=[];let end=0;
 for(const [i,r] of o.lines.entries()){
 const tokens=r.text.trim().split(/\s+/);
 if(!r.text.trim()||!Number.isFinite(r.a)||!Number.isFinite(r.b)||r.a<end-.001||r.b<=r.a||r.b>j.duration+.05)throw Error('Check text, timing or overlap in line '+(i+1));
 const old=j.words.filter(w=>w.a>=r.a-.0001&&w.b<=r.b+.0001);
 tokens.forEach((text,k)=>{const timed=old.length===tokens.length&&old[0].a===r.a&&old.at(-1).b===r.b;
 next.push({text,a:timed?old[k].a:r.a+(r.b-r.a)*k/tokens.length,b:timed?old[k].b:r.a+(r.b-r.a)*(k+1)/tokens.length,line:i})});
 end=r.b
 }
 j.words=next;j.captionVersion=Date.now();save(j.dir+'/state.json',j);return json({version:j.captionVersion,words:j.words})
 }
 if(o.cuts&&(!Array.isArray(o.cuts)||o.cuts.length>80||o.cuts.some(c=>!Array.isArray(c)||c.length!==2||!c.every(Number.isFinite)||c[1]<=c[0])))throw Error('Invalid cuts');
 if(!Number.isInteger(o.count)||o.count<1||o.count>20||!(o.start>=0&&o.start<j.duration)||!(o.seconds>=0.5&&o.seconds<=120)||!['auto','cover','contain'].includes(o.fit))throw Error('Check duration, start and count.');
 if(o.text.length!==j.words.length)throw Error('Keep the same number of words when correcting the transcript.');
 j.words.forEach((w,i)=>w.text=o.text[i]);
 let sourceWords=o.manual?.trim()?pace.manual(o.manual,j.duration):j.words;
 if(o.style==='Director'){
 const D=require('./director.js'),scenes=D.plan(sourceWords);
 const template=D.styles[o.template]?.id??0;
 if(!scenes.length||o.scenes?.length!==scenes.length)throw Error('Refresh the scene list first');
 const assets=library.items();
 const fxIds=new Set(['off','auto',...soundmap.bank.map(x=>x.id),...assets.filter(x=>x.sound).map(x=>x.id)]);
 const graphics=new Set([...D.kinds,...assets.filter(x=>!x.sound).map(x=>x.id)]);
 sourceWords=scenes.flatMap((s,i)=>{
 const kind=o.scenes[i];const fx=o.effects?.[i]??'auto';if(!fxIds.has(fx))throw Error('Invalid effect');if(!graphics.has(kind))throw Error('Invalid scene');
 return s.words.map(w=>({...w,scene:i,kind,fx,template}))
 });
 }
 if(o.captions&&!sourceWords.length)throw Error('Generate English captions, paste your script or import SRT.');
 enqueue(j,()=>render(j,{...o,sourceWords}));json(true)
 }catch(e){res.writeHead(400);res.end(e.message)}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));




