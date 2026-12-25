const player=$('player'),sidebar=$('sidebar');
let lines=[],changed=false,cur=-1,sourceMode=true,library,iconRules=[],sourceDuration=0;
function pane(k){
 for(const b of document.querySelectorAll('[data-pane]'))b.classList.toggle('picked',b.dataset.pane===k);
 for(const el of document.querySelectorAll('[data-page]'))el.hidden=el.dataset.page!==k;
}
document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>pane(b.dataset.pane));
$('styleslot').append($('capStyle'));
$('captiontools').append($('generate'),$('downloadText'));
$('lineslot').append($('scriptBox'));
$('switches').append($('captions').parentElement);
$('iconSwitch').append($('graphics').parentElement);
$('trans').hidden=true;
$('text').oninput=()=>{};
function mark(){syncScene();changed=true;$('saveLines').disabled=false;$('editState').textContent='Unsaved edits';updatePreview()}
function beginLines(j){
 lines=j.lines.map(g=>({a:g[0].a,b:g.at(-1).b,text:g.map(w=>w.text).join(' '),words:g}));
 sourceDuration=j.duration;changed=false;$('saveLines').disabled=true;$('editState').textContent=lines.length+' captions';$('findLine').value='';cur=-1;drawRows();loadTimeline()
}
function seek(a){
 if(!sourceMode){watch();player.addEventListener('loadedmetadata',()=>{player.currentTime=a},{once:true})}
 else player.currentTime=a
}
function drawRows(){
 const wrap=$('lines');wrap.replaceChildren();cur=-1;
 if(!lines.length)wrap.textContent='Generate captions from speech or add a line at the playhead.';
 lines.forEach((r,i)=>{
 const el=document.createElement('article');
 el.innerHTML='<div class=row><button class=jump>▶ '+String(i+1).padStart(2,'0')+'</button><input type=number min=0 step=.01 aria-label="Start seconds"><span>–</span><input type=number min=0 step=.01 aria-label="End seconds"><button class=del title="Remove caption">×</button></div><textarea rows="1" aria-label="Caption '+(i+1)+'"></textarea>';
 const [a,b]=el.querySelectorAll('input'),tx=el.querySelector('textarea');
 a.value=+r.a.toFixed(3);b.value=+r.b.toFixed(3);tx.value=r.text;
 el.querySelector('.jump').onclick=()=>seek(r.a);
 el.querySelector('.del').onclick=()=>{lines.splice(i,1);drawRows();mark()};
 el.oninput=()=>{r.text=tx.value;r.a=a.valueAsNumber;r.b=b.valueAsNumber;r.words=null;mark()};
 wrap.append(el)
 });
 filterLines();updatePreview()
}
function filterLines(){Array.from($('lines').children).forEach((el,i)=>el.hidden=!lines[i].text.toLowerCase().includes(val('findLine').toLowerCase()))}
$('findLine').oninput=filterLines;
$('addLine').onclick=()=>{
 const t=sourceMode?player.currentTime:0;
 let i=lines.findIndex(r=>r.a>t);if(i===-1)i=lines.length;
 const a=Math.max(t,lines[i-1]?.b||0),b=Math.min(a+1.4,lines[i]?.a??sourceDuration);
 if(!(b>a+.04)){$('editState').textContent='Make a gap by editing the adjacent times first.';return}
 lines.splice(i,0,{a:+a.toFixed(3),b:+b.toFixed(3),text:''});$('findLine').value='';drawRows();mark();$('lines').children[i].querySelector('textarea').focus()
};
async function saveLines(){
 if(!changed)return;
 const j=await api('lines/'+id,JSON.stringify({lines:lines.map(({a,b,text})=>({a,b,text}))}));
 version=j.version;$('text').value=j.words.map(w=>w.text).join(' ');changed=false;$('saveLines').disabled=true;$('editState').textContent='Saved · '+lines.length+' lines';
 $('downloadText').hidden=!j.words.length;$('captions').checked=j.words.length>0
}
$('saveLines').onclick=()=>saveLines().catch(e=>$('editState').textContent=e.message);
function updatePreview(){
 const t=player.currentTime,i=sourceMode?lines.findIndex(r=>r.a<=t&&r.b>t):-1;
 if(i!==cur){
 const wrap=$('lines');wrap.children[cur]?.classList.remove('now');cur=i;
 const el=wrap.children[i];if(el){el.classList.add('now');if(!player.paused&&!wrap.contains(document.activeElement)&&!el.hidden)wrap.scrollTop=el.offsetTop-wrap.clientHeight*.36}
 }
 const box=$('liveLine');box.replaceChildren();box.hidden=i<0||!$('captions').checked||!!val('manual').trim();
 if(!box.hidden){
 const r=lines[i],words=r.text.trim().split(/\s+/),active=r.words?r.words.findIndex(w=>w.a<=t&&w.b>t):Math.floor(words.length*(t-r.a)/(r.b-r.a));
 const motion=val('motion');words.forEach((word,k)=>{
 if(motion==='solo'&&k!==active)return;
 const tag=document.createElement('span');tag.textContent=(motion==='solo'?word.toUpperCase():word)+' ';
 if((motion==='follow'||motion==='solo')&&k===active)tag.style.color=val('tint');
 if(motion==='emphasis'&&word.length===Math.max(...words.map(w=>w.length)))tag.style.color='#ffe851';
 box.append(tag)
 })
 }
}
player.addEventListener('timeupdate',updatePreview);
for(const name of ['tint','motion','captions','manual'])$(name).addEventListener('input',updatePreview);
function framing(){
 const portrait=player.videoWidth<=player.videoHeight;
 $('formatInfo').textContent=player.videoWidth+' × '+player.videoHeight+'  ·  '+(sourceMode?(val('fit')==='contain'||(val('fit')==='auto'&&portrait)?'Full frame':'Center crop'):'Rendered');
 player.style.objectFit=sourceMode&&(val('fit')==='cover'||(val('fit')==='auto'&&!portrait))?'cover':'contain'
}
player.addEventListener('loadedmetadata',framing);$('fit').onchange=framing;
function storeArt(){localStorage.setItem('cutroom.iconRules',JSON.stringify(iconRules));localStorage.setItem('cutroom.iconTheme',val('theme'));localStorage.setItem('cutroom.iconSide',val('side'))}
function showIcons(){
 const root=$('iconRows');root.replaceChildren();root.hidden=val('theme')==='Classic';
 iconRules.forEach((r,i)=>{
 const el=document.createElement('article');el.innerHTML='<div class=row><img width=45 height=45 alt=""><select aria-label="Replacement icon"></select><button title="Remove rule">×</button></div><input aria-label="Words or phrases">';
 const menu=el.querySelector('select'),img=el.querySelector('img'),field=el.querySelector('input');
 for(const name of library.icons)menu.add(new Option(name,name));
 menu.value=r.icon;field.value=r.keys;
 function paint(){img.src='/symbol/'+r.icon+'/'+val('theme')}
 menu.onchange=()=>{r.icon=menu.value;storeArt();paint()};field.oninput=()=>{r.keys=field.value;storeArt()};
 el.querySelector('button').onclick=()=>{iconRules.splice(i,1);storeArt();showIcons()};paint();root.append(el)
 })
}
api('visuals').then(v=>{
 library=v;iconRules=JSON.parse(localStorage.getItem('cutroom.iconRules')||'null')||structuredClone(v.rules);
 $('theme').value=localStorage.getItem('cutroom.iconTheme')||'Halo';$('side').value=localStorage.getItem('cutroom.iconSide')||'alternate';
 $('theme').onchange=()=>{storeArt();showIcons()};$('side').onchange=storeArt;
 $('addRule').onclick=()=>{if(iconRules.length>=80)return;iconRules.unshift({icon:'Star',keys:''});storeArt();showIcons();$('iconRows').querySelector('input')?.focus()};
 $('restoreArt').onclick=()=>{iconRules=structuredClone(v.rules);storeArt();showIcons()};showIcons()
}).catch(fail);
pane('captions');

