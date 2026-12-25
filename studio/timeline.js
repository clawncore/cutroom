let cuts=[],edits=[],undone=[],range=[0,0],wave=[],timed=[],graphicEvents=[],timelineDuration=0,exact=false,dragging=false;
const chart=$('track'),ctx=chart.getContext('2d'),clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
let storyRules=JSON.parse(localStorage.getItem('cutroom.storyRules')||'null')||structuredClone(Stories.defaults);
function mapScenes(){
 const list=$('storyInputs');list.replaceChildren();
 storyRules.forEach(r=>{
 const box=document.createElement('label');box.textContent=({degree:'Study → Graduation',draft:'Notes → Draft',growth:'Idea → Growth'})[r.kind];
 const input=document.createElement('input');input.value=r.phrase;input.oninput=()=>{r.phrase=input.value;localStorage.setItem('cutroom.storyRules',JSON.stringify(storyRules));syncScene()};
 const demo=document.createElement('img');demo.width=130;demo.src='data:image/svg+xml,'+encodeURIComponent(Stories.svg(r.kind,1.96));demo.style.display='block';box.append(demo,input);list.append(box)
 })
}
mapScenes();
function syncScene(){
 timed=lines.flatMap(l=>{if(l.words)return l.words;const a=l.text.trim().split(/\s+/);return a.map((text,i)=>({text,a:l.a+(l.b-l.a)*i/a.length,b:l.a+(l.b-l.a)*(i+1)/a.length}))});
 const kept=timed.filter(w=>!cuts.some(([a,b])=>w.a>=a&&w.a<b));
 graphicEvents=$('storiesOn').checked&&$('graphics').checked?Stories.match(kept,timelineDuration,storyRules):[];
 drawTrack();showScene()
}
function loadTimeline(){
 timelineDuration=sourceDuration||0;cuts=JSON.parse(localStorage.getItem('cr.cuts.'+id)||'[]');edits=[];undone=[];wave=[];range=[0,0];exact=false;
 const key=id;syncScene();
 if(timelineDuration)api('wave/'+id).then(v=>{if(key===id){wave=v;drawTrack()}}).catch(()=>{})
}
function capture(){return {cuts:cuts.map(c=>c.slice()),start:val('start'),seconds:val('seconds'),count:val('count'),exact}}
function restore(x){
 cuts=x.cuts;$('start').value=x.start;$('seconds').value=x.seconds;$('count').value=x.count;exact=x.exact;range=[0,0];persist()
}
function persist(){
 localStorage.setItem('cr.cuts.'+id,JSON.stringify(cuts));syncScene()
}
function remember(){edits.push(capture());undone=[]}
$('undoCut').onclick=()=>{if(edits.length){undone.push(capture());restore(edits.pop())}};
$('redoCut').onclick=()=>{if(undone.length){edits.push(capture());restore(undone.pop())}};
$('resetCut').onclick=()=>{remember();cuts=[];range=[0,0];exact=false;$('start').value=0;$('seconds').value=15;persist()};
$('trimClip').onclick=()=>{const [a,b]=range;if(b-a<.5||b-a>120)return;remember();$('start').value=a;$('seconds').value=+(b-a).toFixed(3);$('count').value=1;exact=true;range=[0,0];persist();seek(a)};
$('cutClip').onclick=()=>{
 if(cuts.length>=80||range[1]-range[0]<.04||range[1]-range[0]>=timelineDuration-.2)return;
 remember();const merged=[];for(const [a,b] of [...cuts,range].sort((a,b)=>a[0]-b[0])){
 const last=merged.at(-1);if(last&&last[1]>=a)last[1]=Math.max(last[1],b);else merged.push([a,b])
 }cuts=merged;range=[0,0];persist()
};
function drawTrack(){
 const d=timelineDuration;if(!d)return;
 const w=chart.width=Math.floor(chart.clientWidth*2)||800;chart.height=220;const x=t=>t/d*w;
 ctx.fillStyle='#101215';ctx.fillRect(0,0,w,220);
 ctx.font='20px Segoe UI';ctx.fillStyle='#b7bdc9';
 const step=[.5,1,2,5,10,15,30,60,120,300,600,1800,3600].find(t=>x(t)>95)||3600;
 for(let t=0;t<d;t+=step){ctx.fillText(clock(t).slice(0,-3),x(t)+3,22);ctx.fillRect(x(t),26,1,12)}
 ctx.fillStyle='#3d655a';ctx.fillRect(0,44,w,76);ctx.fillStyle='#95e2b7';
 wave.forEach((n,i)=>{const h=Math.max(2,Math.sqrt(n/128)*74);ctx.fillRect(i*w/wave.length,82-h/2,Math.max(1,w/wave.length),h)});
 for(const l of lines){ctx.fillStyle='#424573';ctx.fillRect(x(l.a),128,Math.max(1,x(l.b-l.a)-3),36);ctx.fillStyle='#eeeefe';if(x(l.b-l.a)>52)ctx.fillText(l.text,x(l.a)+5,153,x(l.b-l.a)-12)}
 for(const e of graphicEvents){ctx.fillStyle='#caec7c';ctx.fillRect(x(e.at),173,x(e.end-e.at),33);ctx.fillStyle='#152015';if(x(e.end-e.at)>44)ctx.fillText(e.phrase,x(e.at)+4,196,x(e.end-e.at)-8)}
 const start=+val('start'),stop=start+ +val('seconds');ctx.fillStyle='#08081090';ctx.fillRect(0,40,x(start),174);if(stop<d)ctx.fillRect(x(stop),40,w-x(stop),174);
 for(const [a,b] of cuts){ctx.fillStyle='#e25360cc';ctx.fillRect(x(a),38,x(b-a),174)}
 const [a,b]=range;ctx.fillStyle='#e7efff44';ctx.fillRect(x(a),35,x(b-a),178);ctx.strokeStyle='#fff';ctx.lineWidth=2;if(b>a)ctx.strokeRect(x(a),36,x(b-a),175);
 $('selTime').textContent=b>a?clock(a)+' – '+clock(b):cuts.length?cuts.length+' cut(s) · red skips':'Drag to select a range';
 $('cutClip').disabled=b-a<.04||b-a>=d-.2||cuts.length>=80;$('trimClip').disabled=b-a<.5||b-a>120;$('undoCut').disabled=!edits.length;$('redoCut').disabled=!undone.length;
 $('inOut').textContent='First reel · '+clock(start)+' – '+clock(Math.min(stop,d));showScene()
}
function atPointer(e){let b=chart.getBoundingClientRect();return Math.max(0,Math.min(timelineDuration,Math.round((e.clientX-b.left)/b.width*timelineDuration*25)/25))}
let anchor=0;
chart.onpointerdown=e=>{if(!timelineDuration)return;dragging=true;chart.setPointerCapture(e.pointerId);anchor=atPointer(e);player.pause();seek(anchor);range=[anchor,anchor];drawTrack()};
chart.onpointermove=e=>{if(!dragging)return;const p=atPointer(e);range=[Math.min(p,anchor),Math.max(p,anchor)];if(sourceMode&&Math.abs(player.currentTime-p)>.015)player.currentTime=p;drawTrack()};
chart.onpointerup=chart.onpointercancel=()=>{dragging=false};
for(const key of ['start','seconds','count'])$(key).addEventListener('input',()=>{exact=false;drawTrack()});
for(const name of ['storiesOn','graphics'])$(name).addEventListener('change',syncScene);
let shown='';
function showScene(){
 const t=player.currentTime,box=$('storyView');
 $('needle').hidden=!sourceMode;$('needle').style.left=100*t/(timelineDuration||1)+'%';$('nowTime').textContent=clock(t);
 const sc=sourceMode&&!val('manual').trim()&&graphicEvents.find(e=>e.at<=t&&t<e.end);
 box.hidden=!sc;
 if(sc){const frame=Math.floor((t-sc.at)*25),sig=sc.kind+frame;if(sig!==shown){box.innerHTML=Stories.svg(sc.kind,frame/25);shown=sig}}
}
function playback(){
 if(sourceMode&&!player.paused&&!player.seeking){
 const c=cuts.find(([a,b])=>player.currentTime>=a&&player.currentTime<b-.01);if(c)player.currentTime=c[1]
 }
 showScene();if(!player.paused)requestAnimationFrame(playback)
}
player.addEventListener('play',playback);player.addEventListener('timeupdate',showScene);
new ResizeObserver(drawTrack).observe(chart);

