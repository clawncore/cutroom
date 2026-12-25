const fs=require('fs');
const stamp=t=>{const n=Math.max(0,Math.round(100*t));return Math.floor(n/360000)+':'+[Math.floor(n/6000)%60,Math.floor(n/100)%60].map(v=>String(v).padStart(2,'0')).join(':')+'.'+String(n%100).padStart(2,'0')};
function manual(text,seconds){
 if(!text?.trim())return [];
 const rows=text.trim().replace(/\r/g,'').split(/\n\s*\n/);
 if(text.includes('-->')){
 const out=[];
 for(const row of rows){
 const m=row.match(/(\d+):(\d\d):(\d\d)[.,](\d+)\s*-->\s*(\d+):(\d\d):(\d\d)[.,](\d+)[^\n]*\n([\s\S]+)/);
 if(!m)continue;
 const time=i=>3600*m[i]+60*m[i+1]+Number(m[i+2])+Number('0.'+m[i+3]);
 const a=time(1),b=time(5);
 if(b>a)out.push(...distribute(m[9].replace(/<[^>]*>/g,''),a,b))
 }
 if(!out.length)throw Error('No valid SRT cues found');return out
 }
 return distribute(text,0,seconds)
}
function distribute(text,a,b){
 const tokens=text.trim().split(/\s+/).filter(Boolean),total=tokens.reduce((s,w)=>s+w.length+2,0);let p=a;
 return tokens.map(text=>{let start=p;p+=(text.length+2)*(b-a)/total;return {text,a:start,b:p}})
}
function pacing(log,len,manualCuts=[],offset=0){
 const cuts=[];let a;
 for(const m of log.matchAll(/silence_(start|end):\s*([0-9.]+)/g)){
 if(m[1]==='start'){a=+m[2];continue}
 if(a===undefined)continue;
 const from=Math.ceil((a+(a<.04?0:.08))*25),to=Math.floor((Math.min(len,+m[2])-.09)*25);
 if(to-from>=3)cuts.push([from,to]);a=undefined
 }
 for(const [lo,hi] of manualCuts){
 const start=Math.max(0,Math.round((lo-offset)*25)),stop=Math.min(Math.ceil(len*25),Math.round((hi-offset)*25));
 if(stop>start)cuts.push([start,stop])
 }
 cuts.sort((a,b)=>a[0]-b[0]);
 for(let i=1;i<cuts.length;i++)if(cuts[i][0]<=cuts[i-1][1]){
 cuts[i-1][1]=Math.max(cuts[i][1],cuts[i-1][1]);cuts.splice(i--,1)
 }
 const project=t=>Math.max(0,t-cuts.reduce((s,[a,b])=>s+Math.max(0,Math.min(b,t*25)-a)/25,0));
 const expr=cuts.map(([a,b])=>'between(n,'+a+','+(b-1)+')').join('+');
 return {cuts,project,video:expr?",select='not("+expr+")',setpts=N/(25*TB)":'',audio:expr?"aresample=48000,asetnsamples=n=1920:p=0,aselect='not("+expr+")',asetpts=N/SR/TB":'anull'}
}
function hook(words,custom){
 if(custom?.trim())return custom.trim().slice(0,68);
 const all=words.map(w=>w.text).join(' ');
 if(/research/i.test(all)&&/draft|writ/i.test(all))return 'When should you|start writing?';
 if(/unlimited/i.test(all)&&/employee/i.test(all))return 'What if your team|had no limit?';
 if(/mistake/i.test(all))return 'Are you making|this mistake?';
 const q=all.match(/(?:^|[.!]\s+)([^.!?]{6,55}\?)/);
 if(q)return q[1];
 const phrase=all.split(/[.!?]/)[0];return phrase.length<=46?phrase:''
}
function ass(file,words,len,title,captions,graphics,style='follow',color){
 let out=String.raw`[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Arial,90,&H00FFFFFF,&H000000FF,&H00111116,&H75000000,-1,0,0,0,100,100,0,0,1,5,3,5,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
 const clean=s=>s.replace(/[{}\\\r\n]/g,' ').trim();
 const draw=(a,b,text,tags,layer=1)=>{if(b>a)out+='Dialogue: '+layer+','+stamp(a)+','+stamp(b)+',Main,,0,0,0,,{'+tags+'}'+text+'\n'};
 const size=(s,max=99)=>Math.min(max,Math.floor(1470/Math.max(1,s.length)));
 const yellow='\\1c&H51E8FF&';
 function pill(a,b,s,y){
 const w=Math.min(950,Math.max(330,s.length*37+70)),x=Math.round(540-w/2);
 draw(a,b,'m 0 0 l '+w+' 0 '+w+' 88 0 88','\\an7\\pos('+x+','+(y-44)+')\\p1\\bord0\\shad0'+yellow+'\\fad(40,85)',0);
 draw(a,b,clean(s),'\\pos(540,'+y+')\\fs'+Math.min(57,size(s))+'\\bord0\\shad0\\1c&H151315&\\fad(40,85)')
 }
 const end=title?Math.min(len,2.22):0;
 if(title){
 let lines=clean(title).toUpperCase().split('|');
 if(lines.length===1){const tokens=lines[0].split(' ');if(tokens.length>1){const split=Math.ceil(tokens.length/2);lines=[tokens.slice(0,split).join(' '),tokens.slice(split).join(' ')]}}
 const top=lines.length>1?lines.shift():'',bottom=lines.join(' ');
 if(top)draw(0,end,top,'\\move(540,1155,540,1115,0,160)\\fs'+size(top,83)+'\\fad(0,100)');
 draw(.13,end,bottom,'\\pos(540,1230)\\fs'+size(bottom,133)+yellow+'\\fscx80\\fscy80\\t(0,145,\\fscx104\\fscy104)\\t(145,225,\\fscx100\\fscy100)\\fad(0,100)');
 }
 let group=[];
 function emit(next=len){
 if(!group.length)return;
 const s=group.map(w=>clean(w.text)).join(' '),a=Math.max(end,group[0].a),b=Math.min(next,len,group.at(-1).b+.03);
 const focus=group.filter(w=>! /^(their|actually|this|that|instead|what|about|these|before|without|which|your|they|there|them|have|with|just|then|those|will|does|were|when|very|from|been|where|also|into|than|after|more|some|only|other|much|really|would|could|should|because|every|even|most|many|doing|actual|process)[.,?!]?$/i.test(w.text)&&w.text.length>3).sort((a,b)=>b.text.length-a.text.length)[0];
 const line=group.map(w=>w===focus?'{'+yellow+'}'+clean(w.text)+'{\\1c&HFFFFFF&}':clean(w.text)).join(' ');
 draw(a,b,line,'\\move(540,1290,540,1260,0,105)\\fs'+size(s,94)+'\\fad(25,38)');
 group=[]
 }
 if(captions&&style!=='emphasis')require('./captions.cjs').styleWords(words,style,color,draw,clean,end,len);
 else if(captions)for(const w of words.filter(x=>x.a>=end-.07)){
 if(group.length&&(group.length>=4||group.map(x=>x.text).join(' ').length+w.text.length>19||w.a-group.at(-1).b>.32||/[.!?,]$/.test(group.at(-1).text)))emit(w.a);
 group.push(w)
 }
 emit();
 if(graphics){
 const gather=words.find(w=>/^gather$/i.test(w.text)),draft=words.find(w=>/^drafting$/i.test(w.text));
 if(gather&&draft&&draft.a>gather.a&&gather.a>end){
 const a=gather.a,b=Math.min(len,a+1.63);
 for(let i=0;i<5;i++){
 const x=100+i*147,y=938+Math.abs(2-i)*29,r=12-i*6;
 const move='\\move('+x+','+(y+300)+','+x+','+y+',0,155)\\frz'+r+'\\an7\\p1\\bord0\\shad0\\fad(30,100)';
 draw(a+i*.115,b,'m 0 0 l 177 0 177 220 0 220',move+'\\1c&H16151C&\\bord5\\3c&H16151C&',i+1);
 draw(a+i*.115,b,'m 0 0 l 177 0 177 220 0 220',move+'\\1c&HFAFAFA&',i+1);
 draw(a+i*.115,b,'m 0 0 l 92 0 92 18 0 18 m 0 43 l 125 43 125 52 0 52 m 0 66 l 125 66 125 75 0 75 m 0 89 l 99 89 99 98 0 98',move.replace('('+x+',','('+(x+24)+',').replace(','+x+',',','+(x+24)+',').replace(''+(y+300),''+(y+330)).replace(','+y+',',','+(y+30)+',')+'\\1c&H4F4841&',i+1);
 }
 pill(draft.a,Math.min(len,draft.a+1.21),'FIRST DRAFT',1040)
 }
 const polish=words.find(w=>/^polish$/i.test(w.text));
 if(polish&&polish.a>end&&draft&&polish.a>draft.a+1.5) pill(polish.a,Math.min(len,polish.a+1.36),'TIME LOST',1040)
 }
 fs.writeFileSync(file,out)
}
module.exports={manual,pacing,hook,ass};
