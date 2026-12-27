
const fs=require('fs'),{randomUUID}=require('crypto');
const D=require('./director.js'),Audio=require('./audio.cjs');
function validate(input,jobs){
 const ids=Array.isArray(input.ids)?[...new Set(input.ids)]:[];
 if(!ids.length||ids.length>50)throw Error('Select 1 to 50 source videos.');
 if(!['long','short'].includes(input.mode))throw Error('Choose long or short footage.');
 if(!Number.isInteger(input.template)||!D.styles[input.template])throw Error('Choose a valid template.');
 const seconds=Number(input.seconds),count=Number(input.count);
 if(!Number.isInteger(seconds)||seconds<5||seconds>120||!Number.isInteger(count)||count<1||count>20)throw Error('Choose 5–120 seconds and 1–20 reels per source.');
 if(input.mode==='long'&&ids.length*count>200)throw Error('Limit each batch to 200 requested reels.');
 for(const id of ids){const j=jobs.get(id);if(!j||j.busy||!Number.isFinite(j.duration)||j.duration<.5)throw Error('Wait until each source finishes importing.');if(input.mode==='short'&&j.duration>120)throw Error('Longer than 120 seconds: '+j.name+'. Use Long footage mode.');}
 const sceneSeconds=Number(input.sceneSeconds??2.7);if(!Number.isFinite(sceneSeconds)||sceneSeconds<.8||sceneSeconds>6)throw Error('Scene cadence must be 0.8–6 seconds.');
 const captionStyle=D.captionStyles.some(x=>x.id===input.captionStyle)?input.captionStyle:'template',captionPosition=['top','center','bottom'].includes(input.captionPosition)?input.captionPosition:'bottom',filter=D.filters.some(x=>x.id===input.filter)?input.filter:'none',assetLayout=D.assetLayouts.some(x=>x.id===input.assetLayout)?input.assetLayout:'full';
 return {ids,mode:input.mode,template:input.template,seconds,count,sceneSeconds,captionStyle,captionPosition,filter,assetLayout,audio:Audio.settings(input.audio),hd:input.hd===true,graphics:input.graphics!==false,trim:input.trim===true,sound:input.sound!==false};
}
function options(j,settings){
 const words=(j.words||[]).map(x=>({...x}));
 let scenes=D.plan(words,{sceneSeconds:settings.sceneSeconds});scenes.forEach(s=>s.fx='auto');
 const template=settings.graphics?settings.template:7;
 D.arrange(scenes,template,0);
 const sourceWords=scenes.flatMap((s,i)=>s.words.map(w=>({...w,scene:i,kind:settings.graphics?s.kind:'speaker',template,captionStyle:settings.captionStyle,captionPosition:settings.captionPosition,fx:settings.sound?(settings.graphics?s.fx:'off'):'off'})));
 return {style:'Director',template,sourceWords,filter:settings.filter,assetLayout:settings.assetLayout,audio:settings.audio,level:.4,cuts:[],start:0,seconds:settings.mode==='short'?Math.max(.5,j.duration):settings.seconds,count:settings.mode==='short'?1:settings.count,fit:'auto',exact:settings.mode==='short',captions:sourceWords.length>0,graphics:false,auto:settings.sound,trim:settings.trim,hd:settings.hd};
}
function store(file){
 let batches=[];
 if(fs.existsSync(file)){batches=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(batches))throw Error('Batch history is invalid.');let changed=false;for(const b of batches)for(const r of b.rows)if(r.status==='queued'||r.status==='running'){r.status='interrupted';r.error='Editor stopped before this source finished. Check its exports before retrying.';changed=true;}if(changed)save();}
 function save(){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(batches,null,2));fs.renameSync(tmp,file);}
 function create(settings,jobs){const b={id:randomUUID(),created:new Date().toISOString(),settings,rows:settings.ids.map(id=>({id,name:jobs.get(id).name,status:'queued',error:'',outputs:[],before:jobs.get(id).outputs.length}))};batches.unshift(b);save();return b;}
 function update(row,fields){Object.assign(row,fields);save();}
 return {create,update,all:()=>batches};
}
module.exports={validate,options,store};
