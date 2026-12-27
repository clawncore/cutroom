const fs=require('fs'),{randomUUID}=require('crypto'),{pipeline}=require('stream/promises');
fs.mkdirSync('library',{recursive:true});
const items=()=>fs.readdirSync('library').filter(n=>n.endsWith('.json')).map(n=>JSON.parse(fs.readFileSync('library/'+n)));
async function add(req,video){
 const sound=req.headers['x-type']==='sound',id='lib-'+randomUUID(),file='library/'+id;
 const name=decodeURIComponent(req.headers['x-name']||'Asset').slice(0,100),keys=decodeURIComponent(req.headers['x-keys']||'').slice(0,400);
 try{
 await pipeline(req,fs.createWriteStream(file+'.input'));
 if(sound){
 await video('-i',file+'.input','-t','3','-vn','-ac','1','-ar','48000','-f','s16le',file+'.pcm');
 const b=fs.readFileSync(file+'.pcm');if(!b.length)throw Error('No audio');
 require('./pack.cjs').wav('assets/'+id+'.wav',b.length/2,(_,i)=>b.readInt16LE(i*2)/32768);
 }else{
 const offset=Math.min(86400,Math.max(0,Number(req.headers['x-offset'])||0));
 await video(...(offset?['-ss',String(offset)]:[]),'-i',file+'.input','-an','-vf','scale=540:960:force_original_aspect_ratio=decrease,pad=540:960:(ow-iw)/2:(oh-ih)/2:color=0x101114,setsar=1,fps=25,tpad=stop_mode=clone:stop_duration=5','-t','5','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p',file+'.mp4');
 if(fs.statSync(file+'.mp4').size<500)throw Error('No video frames')
 }
 const item={name,keys,id,sound};
 try{const u=new URL(req.headers['x-source']);if(u.protocol==='https:'&&['pixabay.com','www.pexels.com'].includes(u.hostname)&&!u.username&&!u.password&&!u.port)item.source=u.href;}catch{}fs.writeFileSync(file+'.json',JSON.stringify(item));return item
 }finally{for(const ext of ['.input','.pcm'])fs.rmSync(file+ext,{force:true})}
}
module.exports={items,add}
