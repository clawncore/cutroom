const fs=require('fs'),{createHash}=require('crypto');
const dir='.pixabay-cache';
function trusted(link,host){
 try{const u=new URL(link);return u.protocol==='https:'&&u.hostname===host&&!u.port&&!u.username&&!u.password}catch{return false}
}
async function search(query,key,request=fetch,media='video'){
 key=String(key||process.env.PIXABAY_API_KEY||'').trim();
 if(!key)throw Error('Enter your Pixabay key or use Open Pixabay to download a clip.');
 const q=query.trim().toLowerCase();
 if(!q)throw Error('Enter a search phrase.');
 const name=dir+'/'+createHash('sha256').update(key+'\n'+media+'\n'+q).digest('hex')+'.json';
 let hits;
 try{if(Date.now()-fs.statSync(name).mtimeMs<86400000)hits=JSON.parse(fs.readFileSync(name))}catch{}
 if(!hits){
 const url=new URL(media==='photo'?'https://pixabay.com/api/':'https://pixabay.com/api/videos/');
 url.search=new URLSearchParams({key,q,per_page:15,safesearch:true,...(media==='photo'?{image_type:'photo',orientation:'vertical'}:{})});
 let res;
 try{res=await request(url,{redirect:'error',signal:AbortSignal.timeout(20000)})}catch{throw Error('Cannot reach Pixabay. Try Open Pixabay.')}
 if(!res.ok)throw Error([400,401,403].includes(res.status)?'Pixabay rejected the search. Check your key and search phrase.':res.status===429?'Pixabay rate limit reached. Wait a minute and retry.':'Pixabay search unavailable.');
 try{hits=(await res.json()).hits;if(!Array.isArray(hits))throw Error()}catch{throw Error('Unexpected response from Pixabay.')}
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(name,JSON.stringify(hits));
 }
 if(media==='photo')return hits.flatMap(v=>{const src=[v.largeImageURL,v.webformatURL].find(x=>trusted(x,'pixabay.com')||trusted(x,'cdn.pixabay.com'));if(!src||!trusted(v.pageURL,'pixabay.com'))return [];return [{credit:'Pixabay · '+v.user+' · '+v.id,page:v.pageURL,src,media:'photo'}]}).slice(0,6);
 return hits.flatMap(v=>{
 const f=['medium','small','large','tiny'].map(k=>v.videos?.[k]).find(x=>x&&trusted(x.url,'cdn.pixabay.com')&&x.size<100*1024*1024);
 if(!f||!trusted(v.pageURL,'pixabay.com'))return [];
 const matches=q.split(/\s+/).filter(x=>String(v.tags).toLowerCase().includes(x)).length;
 return [{credit:'Pixabay · '+v.user+' · '+v.id,page:v.pageURL,src:f.url,duration:v.duration,score:matches*5+(f.height>f.width?4:0)+(v.duration>=5?1:0)}]
 }).sort((a,b)=>b.score-a.score).slice(0,6)
}
module.exports={search}
