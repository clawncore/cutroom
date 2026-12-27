
const fs=require('fs'),os=require('os'),path=require('path'),net=require('net'),assert=require('assert'),{spawn,spawnSync}=require('child_process');
const {once}=require('events');
const cwd=__dirname,ff=require('./ffmpeg.cjs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cutroom-batch-test-')),jobs=path.join(tmp,'jobs'),sample=path.join(tmp,'sample.mp4');
 let server,logs='';
 try{
 const gen=spawnSync(ff,['-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=red:s=320x568:r=25:d=1.2','-c:v','libx264','-pix_fmt','yuv420p',sample],{windowsHide:true});assert.equal(gen.status,0,String(gen.stderr));
 const sock=net.createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;sock.close();await once(sock,'close');
 const base='http://127.0.0.1:'+port;
 server=spawn(process.execPath,[path.join(cwd,'server.cjs')],{cwd,windowsHide:true,env:{...process.env,CUTROOM_PORT:String(port),CUTROOM_JOB_ROOT:jobs}});
 const note=b=>logs=(logs+String(b)).slice(-6000);server.stdout.on('data',note);server.stderr.on('data',note);
 const api=async(route,body,headers={})=>{const r=await fetch(base+'/'+route,body===undefined?{}:{method:'POST',headers:{'x-studio':'1',...headers},body});if(!r.ok)throw Error(await r.text());return r.json();};
 let ready=false;for(let i=0;i<100;i++){try{await api('batch');ready=true;break;}catch{}if(server.exitCode!==null)break;await sleep(150);}
 assert(ready,'server did not start '+logs);
 const page=await (await fetch(base)).text();assert(page.includes('Batch Studio')&&page.includes('Reference Lab')&&page.includes('104 template'));
 const clip=fs.readFileSync(sample);
 const measured=await api('reference',clip);assert(measured.measured.analyzedSeconds>=1);assert(measured.recommendations.templateId>=0);console.log('Reference route returned measured blueprint.');
 const j=await api('upload',clip,{'x-name':'Synthetic%20batch%20test.mp4'});
 let item;for(let i=0;i<100;i++){item=await api('job/'+j.id);if(!item.busy)break;await sleep(200);}assert(item.duration>=1&&!item.busy,item.error);
 const batch=await api('batch',JSON.stringify({ids:[j.id],mode:'short',template:14,seconds:15,count:1,sceneSeconds:2.7,graphics:true,sound:false,trim:false,hd:false,filter:"mono",captionStyle:"academic",captionPosition:"top"}));
 let row;
 for(let i=0;i<300;i++){const list=await api('batch');row=list.find(x=>x.id===batch.id).rows[0];if(['complete','failed'].includes(row.status))break;await sleep(1000);}
 assert.equal(row?.status,'complete',JSON.stringify(row)+' '+logs);
 assert.equal(row.outputs.length,1);const r=await fetch(base+'/media/'+j.id+'/'+row.outputs[0].file,{headers:{Range:'bytes=0-31'}});assert.equal(r.status,206);const data=Buffer.from(await r.arrayBuffer());assert(data.includes(Buffer.from('ftyp')));console.log('Batch Studio exported a real synthetic MP4 and served it.');const pixel=spawnSync(ff,['-v','error','-i',path.join(jobs,j.id,row.outputs[0].file),'-ss','0.5','-vf','scale=1:1','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{windowsHide:true});assert.equal(pixel.status,0,String(pixel.stderr));const [r0,g0,b0]=pixel.stdout;assert(r0>5&&Math.max(r0,g0,b0)-Math.min(r0,g0,b0)<13,'Monochrome filter did not render: '+[r0,g0,b0]);console.log('Color filter is present in rendered pixels.');
 const disk=JSON.parse(fs.readFileSync(path.join(jobs,'batch-state.json'),'utf8'));assert.equal(disk[0].rows[0].status,'complete');console.log('Persistent batch history verified.');
 await api('render/'+j.id,JSON.stringify({style:'Director',template:7,scenes:['speaker'],effects:['off'],cuts:[[.2,.4]],exact:true,count:1,start:0,seconds:1.2,fit:'contain',captions:false,auto:false,trim:false,hd:false,text:[],filter:'none'}));
 let manual;for(let i=0;i<200;i++){manual=await api('job/'+j.id);if(!manual.busy)break;await sleep(800);}assert(!manual.busy&&!manual.error,JSON.stringify(manual.error));assert.equal(manual.outputs.length,2);assert(manual.outputs[0].removed>.1);console.log('Manual Studio exported a silent clip with a precise non-destructive cut.');
 const spoken=path.join(tmp,'audio-test.mp4'),g=spawnSync(ff,['-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=gray:s=320x568:r=25:d=2','-f','lavfi','-i','sine=frequency=450:duration=2','-shortest','-c:v','libx264','-c:a','aac','-pix_fmt','yuv420p',spoken],{windowsHide:true});assert.equal(g.status,0,String(g.stderr));
 const x=await api('upload',fs.readFileSync(spoken),{'x-name':'Synthetic%20audio%20test.mp4'});let audioJob;for(let i=0;i<100;i++){audioJob=await api('job/'+x.id);if(!audioJob.busy)break;await sleep(200);}assert(audioJob.audio&&!audioJob.busy);
 const ar=await fetch(base+'/audio-preview/'+x.id,{method:'POST',headers:{'x-studio':'1'},body:JSON.stringify({start:0,audio:{preset:'podcast',gain:100}})});assert.equal(ar.status,200);const wav=Buffer.from(await ar.arrayBuffer());assert.equal(wav.toString('ascii',0,4),'RIFF');assert(wav.length>32000);console.log('Audio enhancement route streamed a real processed WAV preview.');
 await api('projects',JSON.stringify({ids:[x.id],archived:true}));assert(!(await api('list')).some(p=>p.id===x.id));assert((await api('projects')).find(p=>p.id===x.id).archived);await api('projects',JSON.stringify({ids:[x.id],archived:false}));assert((await api('list')).some(p=>p.id===x.id));console.log('Archive and restore preserve the synthetic project.');

 }finally{if(server&&server.exitCode===null){server.kill();await once(server,'exit').catch(()=>{});}const resolved=fs.realpathSync(tmp);if(path.dirname(resolved).toLowerCase()===fs.realpathSync(os.tmpdir()).toLowerCase()&&path.basename(resolved).startsWith('cutroom-batch-test-'))fs.rmSync(resolved,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
