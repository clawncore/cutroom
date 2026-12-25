const Stories=(()=>{
 const defaults=[
 {phrase:'research journey, academic journey, graduation, graduate',kind:'degree'},
 {phrase:'gather everything, start writing, drafting process, first draft',kind:'draft'},
 {phrase:'business growth, grow your business, increase revenue, make money',kind:'growth'}
 ];
 function match(words,duration,rules=defaults){
 const cues=[],norm=words.map(w=>w.text.toLowerCase().replace(/[^a-z0-9']/g,''));
 for(let i=0;i<words.length;i++){
 const at=words[i].a;
 if(at<0||at>duration-.42||at-(cues.at(-1)?.at??-10)<2.65)continue;
 for(const r of rules.slice(0,20)){
 if(!['degree','draft','growth'].includes(r.kind))continue;
 const phrase=String(r.phrase).toLowerCase().split(',').map(s=>s.trim()).find(s=>s&&s.split(/\s+/).every((v,k)=>norm[i+k]===v&&words[i+k].a-at<3));
 if(phrase){cues.push({kind:r.kind,phrase,at,end:Math.min(duration,at+2.36)});break}
 }
 if(cues.length>=12)break
 }
 return cues
 }
 const art={
 book:'M-32 -23 Q-14 -26 0 -17 Q14 -26 32 -23 V23 Q14 20 0 29 Q-14 20 -32 23Z M0 -17V29 M-23 -9l13 3 M23 -9l-13 3',
 search:'M16 16L33 33 M20 -5a25 25 0 1 1 -50 0a25 25 0 1 1 50 0',
 cap:'M-42 -10L0 -29L42 -10L0 8Z M-26 0V18Q0 35 26 18V0 M41 -9V18 M38 23h6',
 sheet:'M-23 -31H10L25 -16V31H-23Z M10 -31V-16H25 M-12 -5H11 M-12 6H11 M-12 17H4',
 pen:'M-30 30L-24 10L14 -28Q19 -33 25 -27L29 -23Q34 -18 28 -12L-10 26Z M9 -22L23 -8 M-24 10L-10 26',
 check:'M-28 0L-8 21L32 -22',
 bulb:'M-12 12C-12 3 -25 2 -25 -10A25 25 0 0 1 25 -10C25 2 12 3 12 12Z M-10 22H10 M-5 31H5',
 chart:'M-27 29V11 M-7 29V0 M13 29V-12 M33 29V-29',
 rise:'M-34 23L-10 -4L5 9L32 -23M11 -23H32V-1'
 };
 function svg(kind,t){
 const keys=kind==='degree'?['book','search','cap']:kind==='draft'?['book','pen','sheet']:['bulb','chart','rise'];
 const color=kind==='degree'?'#c8fa75':kind==='growth'?'#ffd575':'#91d9ff';
 const clamp=v=>Math.max(0,Math.min(1,v)),p=clamp((t-.15)/1.38);
 const route='M100 150 C220 165 238 83 392 111 S575 194 700 94';
 let body='<rect x="4" y="10" width="792" height="226" rx="48" fill="#0e1320" fill-opacity=".94" stroke="#ffffff" stroke-opacity=".27" stroke-width="3"/>';
 body+='<path d="'+route+'" fill="none" stroke="#515663" stroke-width="8" stroke-dasharray="5 15" stroke-linecap="round"/><path d="'+route+'" fill="none" stroke="'+color+'" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+(660*p)+' 900"/>';
 for(let i=0;i<3;i++){
 const u=clamp((t-[0,.76,1.46][i])/.32),s=.74+.26*u+.2*Math.sin(u*Math.PI);
 body+='<g transform="translate('+[100,392,700][i]+' '+[150,111,94][i]+') scale('+s+')"><circle r="61" fill="'+(u?color:'#262d3c')+'" stroke="#10131a" stroke-width="7"/><path d="'+art[keys[i]]+'" fill="none" stroke="'+(u?'#10131a':'#8991a0')+'" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></g>'
 }
 for(let i=0;i<3;i++)body+='<rect x="'+(332+i*48)+'" y="207" width="37" height="5" rx="2" fill="'+(t>i*.73?color:'#525864')+'"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="246" viewBox="0 0 800 246"><g opacity="'+clamp((2.36-t)*6)+'">'+body+'</g></svg>'
 }
 return {defaults,match,svg}
})();
if(typeof module!=='undefined')module.exports=Stories;
