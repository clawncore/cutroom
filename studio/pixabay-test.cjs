const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{run}=require('./pexels.cjs'),{execFileSync}=require('child_process');
const ff=path.resolve('../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const dir=fs.mkdtempSync(path.resolve('stock-test-'));process.chdir(dir);const f='test.mp4';execFileSync(ff,['-loglevel','error','-f','lavfi','-i','color=c=blue:s=180x320:d=2','-c:v','libx264',f]);
(async()=>{
 const o={provider:'pixabay',key:'mock-key',query:'basketball'};let count=0;
 const mock=async url=>{count++;assert.equal(url.searchParams.get('q'),'basketball');return {ok:true,json:async()=>({hits:[1,2].map(id=>({pageURL:'https://pixabay.com/videos/'+id+'/',user:'test',tags:'basketball',id,duration:8,videos:{medium:{url:'https://cdn.pixabay.com/video/'+id+'.mp4',width:720,height:id*600,size:500000}}}))})}};
 const rows=await run(o,null,mock);await run(o,null,mock);assert.equal(count,1);assert(rows[0].credit.endsWith('2'));assert(!JSON.stringify(rows).includes(o.key));
 const asset=await run({token:rows[0].token,offset:.4},(...args)=>execFileSync(ff,['-loglevel','error',...args]),async()=>({ok:true,body:fs.createReadStream(f)}));
 assert.equal(asset.source,rows[0].page);assert.equal(asset.keys,'basketball');assert(fs.statSync('library/'+asset.id+'.mp4').size>1000);console.log('Mock Pixabay search, cache, ranking, FFmpeg cut and library import passed')
})()
