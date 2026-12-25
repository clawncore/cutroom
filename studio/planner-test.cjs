const assert=require('node:assert/strict'),{plan}=require('./planner.cjs');
(async()=>{
 const job={duration:6,words:['I missed.','I tried.','Finally succeeded.'].map((text,i)=>({text,a:i*2,b:i*2+1}))};
 const o={mode:'local',brief:'basketball',start:0,end:6};
 const local=await plan(job,o,[]);assert.deepEqual(local.rows.map(s=>s.kind),['miss','speaker','basket']);
 const ai={...o,mode:'ai',key:'dummy',end:4};
 const reply=rows=>async(url,opt)=>{assert(!opt.body.includes('Finally succeeded'));assert(!opt.body.includes('dummy'));return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({scenes:rows})}}]})}};
 const rows=local.rows.slice(0,2);rows[1].kind='asset0';rows[0].cut=true;
 const result=await plan(job,ai,[{name:'Film',keys:'tried',id:'lib-test'}],reply(rows));
 assert.equal(result.rows[1].kind,'lib-test');assert(result.rows[0].cut);
 await assert.rejects(plan(job,ai,[],reply(rows)),/Invalid scene/);
 await assert.rejects(plan(job,ai,[],reply(local.rows)),/Invalid scene/);
 console.log('Local story, mock AI request, range isolation, asset mapping and validation passed')
})()
