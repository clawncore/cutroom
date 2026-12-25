const Director=(()=>{
const kinds=['speaker','clean','basket','miss','headline','crowd','rise','fall','path','clock','network','draft','degree','growth'];
const rules=[
 ['miss',/missed shot|missed the shot|missed free throw/],['basket',/basketball|hoop|slam dunk|free throw|three.pointer/],
 ['degree',/graduat|university|degree|college/],['draft',/research|writing|draft|paper|essay/],['growth',/revenue|profit|business growth/],
 ['crowd',/hundred|thousand|million|unlimited|employees|people|crowd/],['fall',/lost|fail|drop|decreas|missed/],['rise',/succeed|grow|increas|progress|win\b/],['clock',/\b(time|minutes?|hours?|days?|years?|seconds?)\b/],['network',/team|connect|system|network|together|community/],['path',/steps?|journey|process|strategy|goals?|road/]];
const clean=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'');
function plan(words){
 let scenes=[],group=[];
 function flush(){
 if(!group.length)return;
 const text=group.map(w=>w.text).join(' '),match=rules.find(r=>r[1].test(clean(text)));
 const focus=group.find(w=>match&&match[1].test(clean(w.text)))||group.reduce((a,b)=>a.text.length>b.text.length?a:b);
 const kind=match?.[0]||(scenes.length%3===1?'headline':'speaker');
 scenes.push({a:group[0].a,b:group.at(-1).b,text,focus:focus.text,kind,words:group,skip:false});group=[]
 }
 for(const w of words){
 if(group.length&&(w.a-group.at(-1).b>.45||w.a-group[0].a>2.7||group.length>=8))flush();
 group.push(w);if(/[.?!]$/.test(w.text)||group.length>=4&&/[,;:]$/.test(w.text))flush()
 }flush();return scenes
}
function hook(scenes,limit){
 let best=-Infinity,index=0;
 scenes.forEach((s,i)=>{
 if(i&&(!/[.!?]$/.test(scenes[i-1].text)&&s.a-scenes[i-1].b<.5||scenes.at(-1).b-s.a<limit*.7))return;
 let score=(/\?|\d|\b(why|how|never|mistake|secret|imagine|what|stop|problem)\b/i.test(s.text)?5:0)+(rules.some(r=>r[1].test(clean(s.text)))?2:0)-i*.04;
 if(score>best){index=i;best=score}
 });return index
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const styles=[
 ['Director Original','Keep the green paired words and full-screen story graphics.','boom','problem|why|how','SHS'],
 ['Punch Cut','Open on a bold claim. Alternate fast full-screen type with speaker reactions.','thud','never|stop|biggest|mistake|really','HSHG'],
 ['Field Notes','Start on a place or event. Use documentary cutaways and quiet chapter titles.','flash','when|where|first|years|story','SGSSH'],
 ['Playbook','Lead with a how-to. Map actions to steps and process diagrams.','click','how|step|learn|start|way','HSGS'],
 ['Scoreboard','Start on a number. Illustrate quantities and changes with charts.','coin','[0-9]|money|growth|percent|million','GSSH'],
 ['After Hours','Open with a reflection. Use long speaker runs and sparse cinematic titles.','swipe','remember|dream|believe|life|think','SSSHSS'],
 ['Quick Take','Start with a question. Cut to comic reactions and oversized angled quotes.','spring','why|what|really|wait|actually','SHGS'],
 ['Studio Talk','Open on a strong opinion. Keep faces visible and minimize cutaways.','pop','think|believe|disagree|problem|because','SSSSG'],
 ['Blueprint','Lead with a system or mechanism. Draw connections and technical diagrams.','glitch','system|work|build|team|design|connect','GSHG'],
 ['Comeback','Start with adversity. Carry one motif from setback to payoff.','boom','failed|failure|lost|miss|hard|challenge','HSGSS'],
 ['News Flash','Lead with a fact or change. Use lower thirds and evidence cutaways.','flash','new|today|change|now|[0-9]','SGSH']
].map(([name,guide,sound,pattern,rhythm],id)=>({id,name,guide,sound,pattern,rhythm}));
function opening(sc,len,id){
 if(!id)return hook(sc,len);
 let best=-Infinity,at=0;
 sc.forEach((s,i)=>{
 if(i&&(!/[.!?]$/.test(sc[i-1].text)&&s.a-sc[i-1].b<.42||sc.at(-1).b-s.a<len*.75))return;
 const score=(new RegExp(styles[id].pattern,'i').test(s.text)?9:0)+(/[?!]/.test(s.text)?2:0)-i*.035;
 if(score>best){best=score;at=i}
 });return at
}
function arrange(sc,id,first=0){
 if(!id)return;
 const profile=styles[id],sports=sc.some(s=>/basketball|hoop|free throw|jordan|dunk/i.test(s.text));
 sc.forEach((s,i)=>{
 const n=Math.max(0,i-first),beat=profile.rhythm[n%profile.rhythm.length];
 if(s.kind.startsWith('lib-'))return;
 const graphic=!['speaker','headline'].includes(s.kind);
 if(sports&&/miss|failed|lost/i.test(s.text))s.kind='miss';
 else if(sports&&/succeed|scored|won|made it/i.test(s.text))s.kind='basket';
 else if(id===4&&/\d|hundred|thousand|million/i.test(s.text))s.kind='crowd';
 else if(id===9&&/fail|lost|win|success|succeed/i.test(s.text))s.kind=/fail|lost/i.test(s.text)?'fall':'rise';
 else if(graphic&&(![5,7].includes(id)||beat==='G')){}
 else if(beat==='H')s.kind='headline';
 else if(beat==='G'&&id===3)s.kind='path';
 else if(beat==='G'&&id===8)s.kind='network';
 else s.kind='speaker';
 if(s.fx==='auto'&&i===first)s.fx=profile.sound;
 else if(s.fx==='auto'&&[5,7].includes(id))s.fx='off';
 else if(s.fx==='auto'&&s.kind==='headline')s.fx=profile.sound
 })
}
function styled(id,g,w,k,t,art){
 const lime='#c8fa75',ink='#101114',paper='#faf8ed',white='#fff',j=g.indexOf(w),dt=t-g[0].a;
 const ease=Math.min(1,Math.max(0,(t-w.a+.04)*7)),pop=1-(1-ease)**3;
 const speaker=k==='speaker'||k.startsWith('lib-'),y=art?280: speaker?1300:830;
 const pair=g.slice(j-j%2,j-j%2+2).map(v=>v.text).join(' '),word=w.text,upper=word.toUpperCase();
 const code=String(w.scene+1).padStart(2,'0');
 const rect=(x,y,b,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const tx=(s,x,y,size,c,face='Arial',align='middle',weight=800,max=920)=>'<text x="'+x+'" y="'+y+'" font-family="'+face+'" text-anchor="'+align+'" font-size="'+Math.min(size,max/(Math.max(1,s.length)*.76))+'" font-weight="'+weight+'" fill="'+c+'">'+esc(s)+'</text>';
 const light=id===2||id===3||id===6;
 let bg=speaker?'':rect(0,0,1080,1920,art?ink:light?paper:id===8?'#0c2530':ink),a='';
 const base=light&&!speaker&&!art?ink:white;
 if(id===1)a='<g transform="rotate(-5 540 '+y+')">'+rect(24,y-175,1032,240,lime)+tx(upper,540,y,165+29*pop,ink)+'</g>';
 if(id===2)a=rect(54,y-166,972,298,paper)+rect(54,y-166,12,298,'#577a30')+tx('FIELD NOTES   /   '+code,104,y-92,37,'#416127','Courier New','start')+tx(pair,100,y+50,105,ink,'Georgia','start',400,865)+rect(100,y+83,800*pop,5,'#577a30');
 if(id===3)a=rect(65,y-142,950,252,ink,44)+rect(84,y-119,173,205,lime,32)+tx(code,170,y+17,85,ink)+tx(word,290,y+15,116,white,'Arial','start',800,670)+rect(290,y+55,620*(j+1)/g.length,8,lime);
 if(id===4)a=rect(78,y-196,924,336,'#17211f',26)+tx('●   '+code+'   /   '+String(g.length)+' WORDS',129,y-125,33,lime,'Courier New','start')+tx(upper,540,y+32,140,white,'Courier New')+g.map((v,i)=>rect(129+i*820/g.length,y+77,790/g.length,16,i<=j?lime:'#495655')).join('');
 if(id===5)a=rect(0,0,1080,115,ink)+rect(0,1710,1080,210,ink)+rect(0,y-120,1080,220,'#101114c9')+tx(pair,540,y+22,100,paper,'Georgia','middle',400)+rect(540-170*pop,y+65,340*pop,4,lime);
 if(id===6)a='<g transform="rotate('+(j%2?5:-5)+' 540 '+y+')">'+rect(77,y-132,965,258,ink,90)+rect(53,y-152,965,258,lime,90)+tx(upper+( /[!?]$/.test(upper)?'':'!'),535,y+22,160,ink,'Impact')+'</g>';
 if(id===7)a=rect(57,y-100,966,214,'#121214ed',38)+Array.from({length:9},(_,i)=>{let h=40+80*Math.abs(Math.sin(dt*12+i));return rect(96+i*16,y-h/2,10,h,lime,5)}).join('')+tx(pair,275,y+27,87,white,'Arial','start',700,703);
 if(id===8)a=rect(45,y-150,990,270,'#0c2530')+tx('INPUT_'+code,85,y-80,42,'#8cd9ff','Courier New','start')+tx('> '+word+'_',85,y+48,105,lime,'Courier New','start',700,910)+rect(45,y+114,990*pop,6,'#8cd9ff');
 if(id===9)a=rect(0,y-203,1080,370,'#101114e8')+tx(upper,540,y+55-50*(1-pop),193,lime,'Impact')+rect(100,y+103,880*pop,14,white);
 if(id===10)a=rect(0,y-152,1080,263,white)+rect(0,y-222,390,76,lime)+tx('BRIEF   /   '+code,44,y-170,44,ink,'Arial','start')+tx(pair,54,y+21,108,ink,'Arial','start',900)+rect(0,y+99,1080*pop,12,lime);

 const pulse=Math.min(1,Math.max(0,dt*2)),turn=dt*18;
 const stack=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const ring=(r,c,b)=>'<circle cx="540" cy="940" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+b+'"/>';
 let backdrop='';
 if(!speaker&&!art){
 if(id===1)backdrop='<g transform="rotate(-5 540 930)" opacity=".13">'+stack(7,i=>tx(upper,540+(i%2?1:-1)*(1-pulse)*340,230+i*260,200,lime))+'</g>';
 if(id===2)backdrop=stack(28,i=>rect(45,100+i*64,990,2,'#d8dbcd'))+rect(101,0,2,1920,'#b4c599')+tx(code,940,1510,490,'#d9decf','Georgia','end');
 if(id===3)backdrop='<path d="M540 120V1650" stroke="#a9bca1" stroke-dasharray="18 18" stroke-width="7"/>'+[320,1320,1550].map((y,i)=>'<circle cx="540" cy="'+y+'" r="'+(44+12*Math.sin(dt*4+i))+'" fill="#15302b"/>'+tx(['✓','↓','•'][i],540,y+18,52,lime)).join('');
 if(id===4)backdrop=stack(20,i=>{let h=120+Math.abs(Math.sin(i*.43+dt))*(i+4)*19;return rect(52+i*49,1630-h,37,h,'#385441',6)})+tx(code,540,535,456,'#23392e','Courier New');
 if(id===5)backdrop='<g opacity=".33">'+stack(10,i=>ring(180+i*85+dt*9,'#838669',1))+'</g>'+tx('—   '+code+'   —',540,630,42,lime,'Georgia');
 if(id===6)backdrop='<g transform="rotate('+turn+' 540 900)">'+stack(28,i=>'<path d="M525 450L555 450L580 -400H500Z" fill="#e1e9c8" transform="rotate('+i*360/28+' 540 900)"/>')+'</g>';
 if(id===7)backdrop=stack(34,i=>{let h=40+Math.abs(Math.sin(i*.35+dt*6))*330;return rect(43+i*30,930-h,17,h*2,'#344e36',8)});
 if(id===8)backdrop=stack(27,i=>rect(i*72,0,2,1920,'#1b4152')+rect(0,i*72,1080,2,'#1b4152'))+ring(390*pulse,'#639399',3)+ring(360*pulse,lime,2);
 if(id===9)backdrop=stack(8,i=>'<path d="M120 1520L540 1220L960 1520" fill="none" stroke="#35432c" stroke-width="18" transform="translate(0 '+(i*155-830-dt*80)+')"/>');
 if(id===10)backdrop=stack(4,i=>ring(200+150*i+pulse*40,'#314039',5))+rect(0,1480,1080,100,lime)+tx(upper+'    /    '+upper,540-190*dt,1550,65,ink,'Arial','middle',800,1600);
 }
 return bg+backdrop+art+'<g transform="translate(0 '+Math.round((1-pop)*28)+')">'+a+'</g>'
}

function natural(g,w){
 const at=g.indexOf(w),chunk=Math.floor(at/3)*3,phrase=g.slice(chunk,chunk+3);
 const count=phrase.reduce((n,x)=>n+x.text.length+1,0);
 const size=Math.min(80,1360/count);
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><text x="540" y="1370" text-anchor="middle" font-family="Arial" font-weight="700" font-size="'+size+'" stroke="#080a0bd9" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill">'+phrase.map(x=>'<tspan fill="'+(x===w?'#c8fa75':'#fff')+'">'+esc(x.text)+'</tspan>').join(' ')+'</text></svg>'
}
function svg(words,t,stories){
 const i=words.findLastIndex(w=>w.a<=t+.025);
 if(i<0||t-words[i].b>.45)return '';
 const w=words[i],g=words.filter(x=>x.scene===w.scene),k=w.kind;
 if(w.template===7&&(k==='speaker'||k.startsWith('lib-')))return natural(g,w);
 const clamp=x=>Math.max(0,Math.min(1,x)),p=1-(1-clamp((t-g[0].a+.04)/.95))**3;
 const red='#c8fa75',white='#fffaf2',dark='#101114',fg=k==='headline'?dark:white;
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 if(k==='clean')return '';let art=['basket','miss'].includes(k)?hoop((t-g[0].a)/Math.min(1.24,Math.max(.4,g.at(-1).b-g[0].a)),k==='miss'):'';
 if(k==='crowd')art=many(72,i=>'<circle cx="'+(540+(i%9-4)*101*p)+'" cy="'+(1160+(Math.floor(i/9)-3.5)*103*p)+'" r="'+(44*clamp(p*2-i/72))+'" fill="'+(i%11?'url(#sphere)':red)+'"/>');
 if(['rise','fall'].includes(k))art=many(9,i=>{let h=70+(k==='rise'?i:8-i)**2*9*clamp(p*2-i/9);return '<rect x="'+(104+i*99)+'" y="'+(1510-h)+'" width="75" height="'+h+'" rx="10" fill="'+(i===8?red:white)+'"/>'});
 if(k==='path')art='<path d="M120 1480 C900 1470 110 820 960 830" fill="none" stroke="'+red+'" stroke-width="22" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(1-p)+'"/><circle cx="960" cy="830" r="42" fill="white"/>';
 if(k==='clock'||k==='network')art='<circle cx="540" cy="1160" r="342" fill="none" stroke="#555" stroke-width="4"/>'+many(12,i=>'<g transform="rotate('+i*30+' 540 1160)"><path d="M540 818V'+(k==='clock'?865:818+342*p)+'" stroke="white" stroke-width="6"/><circle cx="540" cy="818" r="'+(k==='clock'?10:36*p)+'" fill="white"/></g>')+'<path d="M540 1160V875" stroke="'+red+'" stroke-width="24" transform="rotate('+p*300+' 540 1160)"/><circle cx="540" cy="1160" r="42" fill="'+red+'"/>';
 if(['degree','draft','growth'].includes(k))art=stories.svg(k,Math.min(2,t-g[0].a+.12)).replace('<svg ','<svg x="140" y="940" ');
 const pair=Math.floor(g.indexOf(w)/2)*2;
 const lines=g.slice(pair,pair+2).map((x,j)=>{
 const active=x===w,size=Math.min(active?164:98,1450/Math.max(1,x.text.length));
 return '<text x="540" y="'+((k==='speaker'?1270:k==='headline'?856:410)+j*180+38*(1-clamp((t-x.a)*10)))+'" text-anchor="middle" font-family="Arial" font-weight="'+(active?900:500)+'" font-size="'+size+'" fill="'+(active?(k==='headline'?'#397100':red):fg)+'" stroke="'+(k==='speaker'?'#111':'none')+'" stroke-width="10" paint-order="stroke">'+esc(x.text)+'</text>'
 }).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><defs><radialGradient id="sphere" cx=".3" cy=".2" r=".8"><stop stop-color="white"/><stop offset="1" stop-color="#474747"/></radialGradient></defs>'+(w.template?styled(w.template,g,w,k,t,art):(k==='speaker'||k.startsWith('lib-')?'':'<rect width="1080" height="1920" fill="'+(k==='headline'?white:dark)+'"/>')+art+lines)+'</svg>'
}
function hoop(p,miss){
 const t=Math.min(1,p),x=540-380*(1-Math.min(1,t*2))**2+(miss?Math.max(0,t-.44)*820:0);
 const y=570+Math.min(t,.45)**2*2400+(miss?Math.max(0,t-.45)*(2400*(t-.45)-920):Math.max(0,t-.45)*1410);
 const flex=miss?0:Math.max(0,1-Math.abs(t-.63)*7);
 let net='';
 for(let i=0;i<=12;i++){
 const a=260+i*46.67,b=540+(i-6)*(29+flex*7);
 for(const d of [-1,1])net+='<path d="M'+a+' 1070 Q'+(a+65*d)+' 1220 '+(b+36*d)+' '+(1450+flex*80)+'" fill="none" stroke="#ffffffb0" stroke-width="6"/>'
 }
 return '<defs><radialGradient id="ball" cx=".33" cy=".2" r=".8"><stop stop-color="#fff"/><stop offset=".6" stop-color="#85858b"/><stop offset="1" stop-color="#16161a"/></radialGradient></defs><rect x="161" y="665" width="758" height="455" rx="27" fill="#26282b" stroke="#fafafa" stroke-width="13"/><rect x="345" y="826" width="390" height="250" fill="none" stroke="#eee" stroke-width="10"/><ellipse cx="540" cy="1070" rx="280" ry="65" fill="#111" stroke="#c8fa75" stroke-width="18"/><g transform="translate('+x+' '+y+') rotate('+t*320+')"><circle r="150" fill="url(#ball)"/><path d="M-150 0H150M0-150V150M-100-111Q40 0-100 111M100-111Q-40 0 100 111" fill="none" stroke="#18191a" stroke-width="8"/></g>'+net+'<path d="M260 1070A280 65 0 0 0 820 1070" fill="none" stroke="#c8fa75" stroke-width="18"/>'
}
function soundFor(s){
 return ({basket:'swipe',miss:'thud',crowd:'pop',rise:'sparkle',fall:'tumble',network:'click',path:'swipe',degree:'sparkle',draft:'paper',growth:'coin',headline:'boom',clock:'click',speaker:'',clean:''})[s.kind]??'swipe'
}
function events(words,len,level){
 const out=[];let last=-1;
 for(let i=0;i<words.length;i++){
 let w=words[i];if(w.scene===last)continue;last=w.scene;
 const id=w.fx==='auto'||!w.fx?soundFor(w):w.fx;
 const add=(id,at)=>{if(id&&id!=='off'&&at<len-.04)out.push({id,at,volume:level,reason:w.kind})};
 add(id,Math.max(0,w.a));
 if(w.kind==='basket'&&w.fx==='auto')add('thud',w.a+.55)
 }return out
}

return {plan,hook,svg,kinds,events,soundFor,styles,opening,arrange}
})();
if(typeof module!=='undefined')module.exports=Director;
