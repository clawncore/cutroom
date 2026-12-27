const bank=[
['boom','Bass drop','Hook / big reveal',36,'expensive,huge,shocking,secret'],
['rewind','Record pull','Correction',28,'actually,wait,stop,back'],
['squeak','Double take','Disbelief',19,'really,seriously,what'],
['glitch','Glitch cut','Mistake',18,'mistake,mistakes,fail,failed,error'],
['tumble','Comic fall','Bad outcome',21,'wrong,lost,never,unfortunately'],
['flash','Camera snap','Evidence',32,'proof,example,show,look'],
['suction','Vacuum pull','Build-up',32,'gather,collect,before'],
['sparkle','Lightbulb','Solution',15,'idea,solution,success,win'],
['pop','Pop','Search / card',30,'research,researcher,search,find'],
['thud','Impact','Start / action',32,'start,go,begin'],
['click','Key tap','Writing',39,'drafting,draft,writing,write,type'],
['buzz','Buzzer','Warning',20,'bad,no,problem,avoid'],
['coin','Cash ring','Money',16,'money,cost,price,profit,spending'],
['paper','Page shuffle','Document pile',32,'everything,papers,notes,documents'],
['spring','Boing','Surprise',23,'wow,crazy,funny,surprise'],
['swipe','Whoosh','Transition',24,'then,next,finally'],
['airrise','Air rise','Reveal / build-up',19,'reveal,imagine,discover'],
['deepimpact','Deep impact','Emphasis',27,'power,impact,breakthrough'],
['softtap','Soft tap','Minimal UI / title',16,'create,design,brand'],
['datapulse','Data pulse','Tech / interface',18,'digital,software,code']
].map(([id,name,label,level,words],i)=>({id,name,label,level,words,viral:i<8})).concat(require('./sfx-packs.cjs').bank);
function schedule(words,cards,cues,len,options={}){
 const out=[],used=new Map(),rows=bank.map(x=>{
 const val=options.settings?.[x.id]||{};
 return {...x,on:val.on!==false,level:Number.isFinite(val.level)?Math.min(100,Math.max(0,val.level)):x.level,keys:(typeof val.words==='string'?val.words:x.words).slice(0,500).toLowerCase().split(',').map(k=>k.trim()).filter(Boolean)}
 });
 const add=(row,t,reason,priority=1)=>{
 if(row.on&&row.level&&t<len-.08&&Number.isFinite(t))out.push({id:row.id,at:Math.max(0,t),volume:row.level/100,reason,priority})
 };
 const by=id=>rows.find(r=>r.id===id);
 add(by('boom'),0,'Opening',0);
 for(const w of words){
 const key=w.text.toLowerCase().replace(/[^a-z0-9]/g,'');
 const r=rows.find(x=>x.on&&x.keys.includes(key));
 if(r)add(r,w.a-(r.id==='suction'?.29:r.id==='swipe'?.13:0),w.text,2)
 }
 for(const x of cards)add(by('pop'),x.at,'Graphic card');
 for(const x of cues)if(x.kind==='punch')add(by('swipe'),x.at-.13,'Zoom');
 const chosen=[];
 for(const x of out.sort((a,b)=>b.priority-a.priority||a.at-b.at)){
 if(chosen.some(y=>Math.abs(x.at-y.at)<.54||x.id===y.id&&Math.abs(x.at-y.at)<3))continue;
 chosen.push(x)
 }
 return chosen.sort((a,b)=>a.at-b.at)
}
function mix(file,len,plan){
 const events=plan.flatMap(x=>x.id==='paper'?[0,.13,.27].map((dt,i)=>[x.at+dt,x.id,x.volume*(1-i*.2)]):[[x.at,x.id,x.volume]]);
 require('./pack.cjs').track(file,len,events)
}
module.exports={bank,schedule,mix};

