const {randomUUID}=require('crypto'),{Readable}=require('stream');
const clips=new Map();
function safe(url,site){
 try{const u=new URL(url);return u.protocol==='https:'&&u.hostname===site&&!u.port&&!u.username&&!u.password}catch{return false}
}
async function run(o,video,request=fetch){
 if(o.token){
 const clip=clips.get(o.token);
 if(!clip||Date.now()>clip.exp)throw Error('Search again to refresh this clip.');
 const r=await request(clip.src,{redirect:'error',signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error('Clip unavailable. Try another result.');
 const stream=Readable.from((async function*(){
 let size=0;for await(const chunk of r.body){size+=chunk.length;if(size>(clip.media==='photo'?20:100)*1024*1024)throw Error('Choose a smaller stock asset.');yield chunk}
 })());
 stream.headers={'x-name':encodeURIComponent(clip.credit),'x-keys':encodeURIComponent(clip.query),'x-offset':clip.media==='photo'?0:o.offset,'x-source':clip.page||''};
 return require('./library.cjs').add(stream,video)
 }
 if(o.provider==='pixabay'){
 const query=String(o.query||'').trim().slice(0,90);
 const rows=await require('./pixabay.cjs').search(query,o.key,request,o.media==='photo'?'photo':'video');
 const result=rows.map(row=>{
 const token=randomUUID();
 clips.set(token,{...row,query,exp:Date.now()+1800000});
 return {...row,token}
 });
 while(clips.size>120)clips.delete(clips.keys().next().value);
 return result
 }
 const query=String(o.query||'').trim().slice(0,90),key=String(o.key||process.env.PEXELS_API_KEY||'').trim();
 if(!query)throw Error('Enter a search phrase.');
 if(!key)throw Error('No API key. Use Open Pexels and import the downloaded file below.');
 const media=o.media==='photo'?'photo':'video',url=new URL(media==='photo'?'https://api.pexels.com/v1/search':'https://api.pexels.com/videos/search');
 url.search=new URLSearchParams({query,orientation:'portrait',per_page:6});
 const r=await request(url,{headers:{Authorization:key},redirect:'error',signal:AbortSignal.timeout(18000)});
 if(!r.ok)throw Error(r.status===401?'Pexels rejected the key.':'Pexels search unavailable ('+r.status+'). Try Open Pexels.');
 const results=[];
 const data=await r.json();if(media==='photo')for(const photo of data.photos||[]){const src=photo.src?.portrait||photo.src?.large||photo.src?.medium;if(!safe(src,'images.pexels.com')||!safe(photo.url,'www.pexels.com'))continue;const token=randomUUID(),credit='Pexels · '+photo.photographer+' · '+photo.id,row={src,credit,page:photo.url,media:'photo'};clips.set(token,{...row,query,exp:Date.now()+1800000});results.push({...row,token});}
 for(const v of data.videos||[]){
 const f=(v.video_files||[]).filter(x=>x.file_type==='video/mp4'&&safe(x.link,'videos.pexels.com')).sort((a,b)=>Math.abs(a.width-720)-Math.abs(b.width-720))[0];
 if(!f||!safe(v.url,'www.pexels.com'))continue;
 const token=randomUUID(),credit='Pexels · '+v.user.name+' · '+v.id;
 clips.set(token,{src:f.link,credit,query,exp:Date.now()+1800000});
 results.push({token,credit,page:v.url,src:f.link})
 }
 while(clips.size>120)clips.delete(clips.keys().next().value);
 return results
}
module.exports={run}
