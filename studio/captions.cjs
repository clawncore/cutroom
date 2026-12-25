const fs=require('fs');
async function transcribe(j,run,video){
 const d=j.dir;
 if(!j.audio)throw Error('This source has no audio track.');
 j.status='Extracting mono speech';
 await video('-i',d+'/source.mp4','-vn','-ac','1','-ar','16000',d+'/voice.wav');
 j.status='Recognizing English locally';
 try{
 await run('tools/Release/whisper-cli.exe',['-m','tools/tiny.bin','-f',d+'/voice.wav','-oj','-of',d+'/auto','-ml','1','-sow','-t','3','-bs','1','-bo','1']);
 const data=JSON.parse(fs.readFileSync(d+'/auto.json','utf8'));
 const words=data.transcription.filter(x=>x.text.trim()&&x.offsets.to>x.offsets.from).map(x=>({text:x.text.trim(),a:x.offsets.from/1000,b:Math.min(j.duration,x.offsets.to/1000)})).filter(w=>w.b>w.a);
 if(!words.length)throw Error('No English speech detected. Try importing SRT.');
 if(j.words?.length)fs.writeFileSync(d+'/before-auto-'+Date.now()+'.json',JSON.stringify(j.words));
 j.words=words;j.captionVersion=Date.now();
 }finally{fs.rmSync(d+'/voice.wav',{force:true})}
}
function groups(words){
 const out=[];let p=[];
 for(const w of words){
 if(p.length&&(p.at(-1).line!==w.line||p.length>=4||p.map(x=>x.text).join(' ').length+1+w.text.length>18||w.a-p.at(-1).b>.32||/[.!?,]$/.test(p.at(-1).text))){out.push(p);p=[]}
 p.push(w)
 }
 if(p.length)out.push(p);return out
}
function srt(words){
 function stamp(t){return new Date(Math.round(1000*t)).toISOString().slice(11,23).replace('.',',')}
 return groups(words).map((g,i)=>[i+1,stamp(g[0].a)+' --> '+stamp(g.at(-1).b),g.map(w=>w.text).join(' ')].join('\n')).join('\n\n')+'\n'
}
function styleWords(words,style,color,draw,clean,end,len){
 const hex=/^#[a-f0-9]{6}$/i.test(color)?color:'#ffe851';
 const accent='\\1c&H'+hex.slice(5)+hex.slice(3,5)+hex.slice(1,3)+'&';
 const sets=style==='solo'?words.map(w=>[w]):groups(words);
 for(const g of sets){
 const line=g.map(w=>clean(w.text)).join(' ');
 const size=Math.min(style==='solo'?150:99,Math.floor(1440/Math.max(1,line.length)));
 for(let i=0;i<g.length;i++){
 const w=g[i],a=w.a,b=Math.min(len,g[i+1]?.a??w.b);
 const y=a<end?1430:1300;
 const tags='\\pos(540,'+y+')\\fs'+size+'\\bord7\\shad3';
 const phrase=g.map((x,k)=>'{'+(k===i?accent:'\\1c&HFFFFFF&')+'}'+clean(x.text)).join(' ');
 if(style==='solo')draw(a,b,clean(w.text).toUpperCase(),tags+accent+'\\fscx79\\fscy79\\t(0,85,\\fscx106\\fscy106)\\t(85,145,\\fscx100\\fscy100)');
 else if(style==='plain'){if(!i)draw(a,Math.min(len,g.at(-1).b),line,tags)}
 else draw(a,b,phrase,tags)
 }
 }
}
module.exports={transcribe,srt,groups,styleWords};
