const Director=(()=>{
const kinds=['speaker','clean','basket','miss','headline','crowd','rise','fall','path','clock','network','draft','degree','growth'];
const rules=[
 ['miss',/missed shot|missed the shot|missed free throw/],['basket',/basketball|hoop|slam dunk|free throw|three.pointer/],
 ['degree',/graduat|university|degree|college/],['draft',/research|writing|draft|paper|essay/],['growth',/revenue|profit|business growth/],
 ['crowd',/hundred|thousand|million|unlimited|employees|people|crowd/],['fall',/lost|fail|drop|decreas|missed/],['rise',/succeed|grow|increas|progress|win\b/],['clock',/\b(time|minutes?|hours?|days?|years?|seconds?)\b/],['network',/team|connect|system|network|together|community/],['path',/steps?|journey|process|strategy|goals?|road/]];
const clean=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'');
function plan(words,options={}){
 const cadence=Number.isFinite(options.sceneSeconds)?Math.min(6,Math.max(.8,options.sceneSeconds)):2.7,maxWords=Math.max(3,Math.min(18,Math.round(8*cadence/2.7)));
 let scenes=[],group=[];
 function flush(){
 if(!group.length)return;
 const text=group.map(w=>w.text).join(' '),match=rules.find(r=>r[1].test(clean(text)));
 const focus=group.find(w=>match&&match[1].test(clean(w.text)))||group.reduce((a,b)=>a.text.length>b.text.length?a:b);
 const kind=match?.[0]||(scenes.length%3===1?'headline':'speaker');
 scenes.push({a:group[0].a,b:group.at(-1).b,text,focus:focus.text,kind,words:group,skip:false});group=[]
 }
 for(const w of words){
 if(group.length&&(w.a-group.at(-1).b>.45||w.a-group[0].a>cadence||group.length>=maxWords))flush();
 group.push(w);if(/[.?!]$/.test(w.text)||group.length>=4&&/[,;:]$/.test(w.text))flush()
 }flush();return scenes
}
function scenesFor(words,duration,options={}){if(words?.length)return plan(words,options);const end=Math.max(0,Number(duration)||0),step=Math.max(5,Math.ceil(end/300)),scenes=[];for(let a=0;a<end;a+=step){const b=Math.min(end,a+step);scenes.push({a,b,text:'Video section '+(scenes.length+1),focus:'',kind:'speaker',words:[{text:'',a,b,synthetic:true}],skip:false,fx:'off'});}return scenes;}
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
 ['News Flash','Lead with a fact or change. Use lower thirds and evidence cutaways.','flash','new|today|change|now|[0-9]','SGSH'],
 ['Creator Clean','Premium lower thirds, clean typography and subtle accent motion.','softtap','show|create|make|design|brand','SSHSG'],
 ['Neon Tech','Electric cyan captions and animated circuit grids for technology reels.','datapulse','ai|tech|code|digital|software|system','HSGH'],
 ['Cinema Slate','Warm editorial typography, cinematic framing and reveal accents.','airrise','story|imagine|film|journey|moment','SHSSG']
].map(([name,guide,sound,pattern,rhythm],id)=>({id,name,guide,sound,pattern,rhythm}));

const designPalettes=[
 ['Obsidian','#101114','#22242c','#fff6e8','#c8fa75','#687b58','#101114'],
 ['Ocean','#081923','#143447','#e6fbff','#45d9ee','#467a8d','#081923'],
 ['Ivory','#f6f1e8','#ffffff','#21252b','#31685a','#b0c6b8','#ffffff'],
 ['Sunset','#291614','#49241d','#fff5e7','#ff9b6d','#ae624a','#291614'],
 ['Lavender','#1d1936','#373052','#faf3ff','#c6b2ff','#7f6cb9','#1d1936'],
 ['Graphite','#202127','#383941','#f2f2f2','#ffcc52','#777986','#202127'],
 ['Rose','#fff0eb','#fffafa','#312120','#b13e56','#c7969d','#ffffff'],
 ['Electric','#111624','#222e4c','#eef5ff','#8b9dff','#635bb7','#111624'],
 ['Sand','#241f17','#3c3326','#fff6d8','#e7be7c','#8d7b59','#241f17']
].map(([name,bg,card,ink,accent,muted,onAccent])=>({name,bg,card,ink,accent,muted,onAccent}));
const designFamilies=[
 ['Minimal','Clean lower-third cards and understated motion.','softtap','show|make|design|create','SSHSG','Minimal'],
 ['Cinematic','Wide framing, dramatic type and restrained reveals.','airrise','story|journey|imagine|remember','SHSSG','Cinema'],
 ['Broadcast','Fast news-style tickers and strong information hierarchy.','flash','new|today|breaking|fact|now','SGSH','Ticker'],
 ['Kinetic','Animated angled captions, punchy shapes and emphasis.','deepimpact','why|never|stop|big|what','HSHG','Kinetic'],
 ['Tech','Monospace labels, circuitry and digital pulse cues.','datapulse','code|system|technology|ai|build','GHSH','Terminal'],
 ['Education','Step-by-step cards, clear labels and progress indicators.','click','how|step|learn|tip|way','HSGS','Steps'],
 ['Data','Charts, numeric emphasis and visualized progress.','coin','[0-9]|money|growth|percent','GSSH','Metrics'],
 ['Editorial','Magazine-inspired serif typography and spacious layering.','paper','story|think|research|write','SGSSH','Editorial'],
 ['Podcast','Speaker-forward waveform panels and conversation titles.','pop','think|talk|believe|listen|because','SSSHS','Wave'],
 ['Creator','Bold social-friendly stacked cards, stickers and rings.','sparkle','idea|make|create|best|success','SHGH','Focus']
].map(([family,guide,sound,pattern,rhythm,layout])=>({family,guide,sound,pattern,rhythm,layout}));
for(const f of designFamilies)for(const palette of designPalettes){
 styles.push({...f,palette,id:styles.length,name:f.family+' · '+palette.name,guide:f.guide+' '+palette.name+' color scheme.'});
}
function recipeStyle(profile,g,w,k,t,art){
 const p=profile.palette,j=g.indexOf(w),dt=Math.max(0,t-g[0].a),ease=Math.min(1,Math.max(0,(t-w.a+.04)*8)),pop=1-(1-ease)**3;
 const speaker=k==='speaker'||k.startsWith('lib-'),y=art?300:speaker?1320:825,word=w.text.toUpperCase(),pair=g.slice(j-j%2,j-j%2+2).map(x=>x.text).join(' '),number=String(w.scene+1).padStart(2,'0');
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const line=(x1,y1,x2,y2,c,w=4)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const tx=(s,x,y,size,c,face='Arial',align='middle',weight=800,max=900)=>'<text x="'+x+'" y="'+y+'" font-family="'+face+'" text-anchor="'+align+'" font-size="'+Math.min(size,max/(Math.max(1,s.length)*.72))+'" font-weight="'+weight+'" fill="'+c+'">'+esc(s)+'</text>';
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const circle=(x,y,r,c,stroke='none',width=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 let bg=speaker?'':rect(0,0,1080,1920,art?'#101114':p.bg),back='',a='',panel=p.card;
 switch(profile.layout){
 case 'Minimal':
  a=rect(55,y-112,970,222,panel,32)+rect(55,y-112,12,222,p.accent,6)+tx(profile.family.toUpperCase()+'  /  '+number,106,y-45,33,p.accent,'Arial','start',700)+tx(pair,106,y+42,108,p.ink,'Arial','start',800,850);
  back=many(8,i=>line(86,160+i*215,994,160+i*215,p.muted,1))+tx(number,950,1610,500,p.muted,'Arial','end',700);break;
 case 'Cinema':
  a=rect(0,y-173,1080,345,panel)+tx('S C E N E   '+number,540,y-95,32,p.accent,'Georgia','middle',400)+tx(pair,540,y+28,132,p.ink,'Georgia','middle',400)+rect(540-250*pop,y+92,500*pop,4,p.accent);
  back=rect(0,0,1080,170,panel)+rect(0,1750,1080,170,panel)+many(6,i=>rect(122+i*151,210,60,3,p.accent))+tx('CUTROOM',540,1500,54,p.muted,'Georgia');break;
 case 'Ticker':
  a=rect(0,y-144,1080,251,panel)+rect(0,y-218,475,78,p.accent)+tx('LIVE BRIEF  '+number,38,y-167,43,p.onAccent,'Arial','start')+tx(pair,45,y+22,120,p.ink,'Arial','start',900,970)+rect(0,y+101,1080*pop,10,p.accent);
  back=rect(0,1500,1080,110,p.accent)+tx('UPDATE  /  '+word,540,1575,55,p.onAccent)+many(3,i=>circle(540,900,220+i*170,'none',p.muted,4));break;
 case 'Kinetic':
  a='<g transform="rotate('+(j%2?5:-5)+' 540 '+y+')">'+rect(78,y-154,960,276,panel,12)+rect(35+(1-pop)*45,y-170,950,276,p.accent,12)+tx(word,510,y+28,170,p.onAccent,'Impact')+'</g>';
  back='<g opacity=".65" transform="rotate(-8 540 960)">'+many(6,i=>tx(word,540+(i%2?100:-100),260+i*280,175,p.muted,'Impact'))+'</g>';break;
 case 'Terminal':
  a=rect(50,y-160,980,290,panel,14)+rect(50,y-160,980,5,p.accent)+tx('INPUT_'+number+'  >',86,y-84,45,p.accent,'Courier New','start')+tx('> '+word+'_',86,y+44,120,p.ink,'Courier New','start',700,900)+rect(86,y+95,900*pop,6,p.accent);
  back=many(16,i=>line(i*72,0,i*72,1920,p.muted,2)+line(0,i*120,1080,i*120,p.muted,2))+'<g opacity=".7">'+circle(540,900,340*pop,'none',p.accent,5)+'</g>';break;
 case 'Steps':
  a=rect(55,y-146,970,258,panel,32)+rect(75,y-127,170,220,p.accent,24)+tx(number,160,y+18,82,p.onAccent)+tx(word,285,y+12,119,p.ink,'Arial','start',800,680)+rect(285,y+60,640*(j+1)/g.length,8,p.accent,4);
  back=line(540,260,540,1600,p.muted,12)+[340,1420,1580].map((cy,i)=>circle(540,cy,34+pop*12,p.accent)+tx(String(i+1),540,cy+17,42,p.onAccent)).join('');break;
 case 'Metrics':
  a=rect(66,y-163,948,285,panel,28)+tx('METRIC  /  '+number,108,y-82,34,p.accent,'Courier New','start')+tx(word,540,y+33,145,p.ink,'Courier New')+many(g.length,i=>rect(106+i*850/g.length,y+82,820/g.length,12,i<=j?p.accent:p.muted,3));
  back=many(18,i=>{let h=70+(i+2)*32*pop;return rect(52+i*55,1630-h,38,h,i%4===0?p.accent:p.muted,4)});break;
 case 'Editorial':
  a=rect(48,y-161,984,320,panel)+rect(48,y-161,12,320,p.accent)+tx('NOTES  /  '+number,103,y-75,32,p.accent,'Courier New','start')+tx(pair,100,y+52,122,p.ink,'Georgia','start',400,880)+rect(101,y+95,830*pop,3,p.accent);
  back=many(25,i=>line(75,120+i*72,1005,120+i*72,p.muted,1))+tx(number,950,1550,410,p.muted,'Georgia','end',400);break;
 case 'Wave':
  a=rect(53,y-110,974,224,panel,40)+many(11,i=>{const h=28+80*Math.abs(Math.sin(dt*7+i));return rect(90+i*14,y-h/2,8,h,p.accent,4)})+tx(pair,292,y+23,104,p.ink,'Arial','start',700,680);
  back=many(27,i=>{const h=70+Math.abs(Math.sin(i*.44+dt*4))*260;return rect(54+i*36,920-h,20,h*2,p.muted,8)});break;
 case 'Focus':
  a=rect(116,y-181,850,288,panel,36)+rect(66,y-132,948,252,p.accent,32)+tx(word,540,y+32,150,p.onAccent,'Arial')+circle(972,y-153,58,p.ink)+tx(number,972,y-136,34,p.bg);
  back=many(6,i=>circle(540,920,100+i*110+pop*30,'none',i%2?p.muted:p.accent,4))+tx('FOCUS',540,1500,80,p.muted);break;
 }
 return bg+(!speaker&&!art?'<g opacity=".34">'+back+'</g>':'')+art+'<g transform="translate(0 '+Math.round((1-pop)*35)+')">'+a+'</g>';
}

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
 if(styles[id]?.palette)return recipeStyle(styles[id],g,w,k,t,art);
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

 if(id===11)a=rect(64,y-105,952,206,'#13191eed',20)+rect(64,y-105,12,206,'#65e8c8')+tx('CREATOR  /  '+code,108,y-37,31,'#65e8c8','Arial','start',600)+tx(pair,108,y+50,105,white,'Arial','start',800,854)+rect(108,y+73,810*pop,5,'#65e8c8',2);
 if(id===12)a=rect(52,y-150,976,286,'#071827e8',12)+rect(52,y-150,976,7,'#40d9fb')+tx('SIGNAL / '+code,85,y-69,38,'#40d9fb','Courier New','start')+tx(upper,540,y+46,154,white,'Arial')+rect(85,y+95,910*pop,9,'#a18cff');
 if(id===13)a=rect(0,y-160,1080,306,'#1a1513ed')+tx('S C E N E   '+code,540,y-85,36,'#eabf90','Arial','middle',500)+tx(pair,540,y+28,126,'#fff1dc','Georgia','middle',400)+rect(540-300*pop,y+88,600*pop,3,'#eabf90');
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
 if(id===11)backdrop=stack(8,i=>rect(72,170+i*202,936,2,'#243432'))+tx(code,990,1540,430,'#16302a','Arial','end');
 if(id===12)backdrop=stack(16,i=>rect(i*72,0,2,1920,'#193344')+rect(0,i*120,1080,2,'#193344'))+'<g opacity=".55">'+ring(200+pulse*125,'#40d9fb',3)+ring(410-pulse*80,'#a18cff',2)+'</g>';
 if(id===13)backdrop=rect(0,0,1080,180,'#0c0908')+rect(0,1740,1080,180,'#0c0908')+stack(9,i=>rect(85+i*110,205,50,3,'#83654c'))+tx(code,540,1470,480,'#30231d','Georgia','middle',400);
 if(id===10)backdrop=stack(4,i=>ring(200+150*i+pulse*40,'#314039',5))+rect(0,1480,1080,100,lime)+tx(upper+'    /    '+upper,540-190*dt,1550,65,ink,'Arial','middle',800,1600);
 }
 return bg+backdrop+art+'<g transform="translate(0 '+Math.round((1-pop)*28)+')">'+a+'</g>'
}


const captionStyles=[
 ['template','Template default'],['karaoke','Karaoke highlight'],['pop','Bold word pop'],['boxed','Background caption card'],['outline','High contrast outline'],['academic','Academic note'],['news','Broadcast lower third'],['minimal','Minimal subtitle'],['neon','Neon active word'],['film','Cinematic serif'],['pill','Rounded label'],['stack','Stacked keywords']
].map(([id,name])=>({id,name}));
const filters=[
 ['none','Original','none'],['studio','Studio clarity','contrast(1.07) saturate(1.08) brightness(1.02)'],['cinema','Cinematic warm','contrast(1.15) saturate(.88) sepia(.14)'],['cool','Cool cyan','saturate(.9) hue-rotate(12deg) contrast(1.07)'],['gold','Golden hour','sepia(.32) saturate(1.22) brightness(1.05)'],['mono','Noir monochrome','grayscale(1) contrast(1.18)'],['vivid','Vibrant color','saturate(1.5) contrast(1.08)'],['fade','Soft faded','contrast(.84) saturate(.75) brightness(1.12)'],['vintage','Vintage film','sepia(.4) saturate(.74) contrast(.92)'],['night','Moody night','brightness(.8) contrast(1.18) saturate(.86)'],['clean','Natural daylight','brightness(1.1) saturate(.96)'],['teal','Teal shadows','sepia(.12) hue-rotate(26deg) contrast(1.12) saturate(1.06)']
].map(([id,name,css])=>({id,name,css}));
const assetLayouts=[{id:'full',name:'Full-screen B-roll',style:{width:'100%',height:'100%',top:0,left:0,right:'auto',bottom:'auto',borderRadius:0,objectFit:'cover'}},{id:'foreground',name:'Floating foreground card',style:{width:'70%',height:'40%',top:'10%',left:'15%',right:'auto',bottom:'auto',borderRadius:'4%',objectFit:'cover'}},{id:'inset',name:'Picture-in-picture',style:{width:'36%',height:'28%',top:'8%',left:'58%',right:'auto',bottom:'auto',borderRadius:'4%',objectFit:'cover'}}];
function captionSvg(g,w,t,id,position){
 const i=g.indexOf(w),chunk=g.slice(Math.floor(i/3)*3,Math.floor(i/3)*3+3),phrase=chunk.map(x=>x.text).join(' '),y=position==='top'?425:position==='center'?965:1390;
 const e=1-(1-Math.min(1,Math.max(0,(t-w.a+.02)*9)))**3;
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const tx=(s,x,y,size,fill,face='Arial',weight=800,stroke='',max=920)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="'+face+'" font-size="'+Math.min(size,max/(Math.max(1,s.length)*.66))+'" font-weight="'+weight+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill"':'')+'>'+esc(s)+'</text>';
 let a='';
 if(id==='karaoke'||id==='neon'){
 const size=Math.min(76,1240/Math.max(1,phrase.length));
 a=rect(44,y-104,992,156,id==='neon'?'#101329dd':'#111111c9',24)+'<text x="540" y="'+y+'" text-anchor="middle" font-family="Arial" font-size="'+size+'" font-weight="800">'+chunk.map(x=>'<tspan fill="'+(x===w?(id==='neon'?'#6adfff':'#c8fa75'):'#fff')+'">'+esc(x.text)+'</tspan>').join(' ')+'</text>';
 }else if(id==='pop')a=rect(64,y-135,952,185,'#eaff6d',16)+tx(w.text.toUpperCase(),540,y,120+20*e,'#141414','Impact');
 else if(id==='boxed')a=rect(44,y-110,992,166,'#111018e8',28)+tx(phrase,540,y,84,'#fff');
 else if(id==='outline')a=tx(phrase,540,y,90,'#fff','Arial',900,'#111');
 else if(id==='academic')a=rect(58,y-148,964,220,'#f6f8fb',18)+rect(58,y-148,12,220,'#2760ac')+tx('RESEARCH NOTE',540,y-81,36,'#2d5991','Arial',600)+tx(phrase,540,y+10,87,'#172b42','Georgia',700);
 else if(id==='news')a=rect(0,y-102,1080,162,'#fafafa')+rect(0,y-160,280,57,'#d9354e')+tx('UPDATE',140,y-119,34,'white')+tx(phrase,540,y,92,'#111111');
 else if(id==='minimal')a=tx(phrase,540,y,57,'#fff','Arial',600,'#151515');
 else if(id==='film')a=rect(0,y-100,1080,158,'#121212a8')+tx(phrase,540,y,82,'#fff1df','Georgia',400,'#161616');
 else if(id==='pill')a=rect(80,y-105,920,156,'#f1ede5',70)+tx(phrase,540,y,84,'#262926','Arial',800);
 else if(id==='stack')a=rect(58,y-168,964,250,'#1a1830df',28)+tx(chunk.slice(0,Math.max(1,chunk.length-1)).map(x=>x.text).join(' '),540,y-45,67,'#ffffff')+tx(chunk.at(-1).text.toUpperCase(),540,y+55,114,'#ffc776','Impact');
 else return natural(g,w);
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">'+a+'</svg>';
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
 const w=words[i],g=words.filter(x=>x.scene===w.scene),k=w.kind;if(w.synthetic)return "";
 if(w.captionStyle&&w.captionStyle!=='template'&&(k==='speaker'||k.startsWith('lib-')))return captionSvg(g,w,t,w.captionStyle,w.captionPosition);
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

return {plan,scenesFor,hook,svg,kinds,events,soundFor,styles,opening,arrange,captionStyles,filters,assetLayouts}
})();
if(typeof module!=='undefined')module.exports=Director;
