const fs=require('fs');
const rate=48000,tau=2*Math.PI;
let seed=7,last=0;
const noise=()=>((seed=seed*16807%2147483647)/1073741824-1);
function wav(file,n,fn){
 let b=Buffer.alloc(44+n*2);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
 for(let i=0;i<n;i++)b.writeInt16LE(Math.round(26000*Math.tanh(fn(i/rate,i))),44+i*2);fs.writeFileSync(file,b)
}
const effects={
 pop:t=>Math.sin(tau*(310*t+2500*t*t))*Math.exp(-25*t),
 thud:t=>(Math.sin(tau*(49*t+2*(1-Math.exp(-85*t))))+.28*noise()*Math.exp(-65*t))*Math.exp(-11*t),
 swipe:t=>(last=.88*last+.6*noise())*Math.exp(-130*(t-.15)**2),
 paper:t=>noise()*(.5+.4*Math.sin(97*t))*Math.exp(-280*(t-.08)**2),
 spring:t=>Math.sin(tau*(200*t+3*Math.sin(48*t)*Math.exp(-8*t)))*Math.exp(-10*t),
 coin:t=>(Math.sin(tau*1410*t)+.45*Math.sin(tau*2655*t))*Math.exp(-10*t),
 click:t=>noise()*Math.exp(-155*t)+.4*Math.sin(tau*480*t)*Math.exp(-85*t),
 buzz:t=>Math.tanh(4*Math.sin(tau*(134*t-75*t*t)))*Math.exp(-10*t),
 airrise:t=>(last=.62*last+.38*noise())*Math.sin(Math.PI*Math.min(1,t/.6))**2*(.25+t),
 deepimpact:t=>(.85*Math.sin(tau*(46*t+1.3*(1-Math.exp(-65*t))))+.16*noise()*Math.exp(-45*t))*Math.exp(-15*t),
 softtap:t=>(.2*noise()+.42*Math.sin(tau*760*t))*Math.exp(-65*t),
 datapulse:t=>(.42*Math.sin(tau*(560*t+850*t*t))+.11*noise())*Math.exp(-15*t)*(1+.22*Math.sin(tau*25*t))
};
if(require.main===module)for(let [key,fn] of Object.entries(effects)){if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue;seed=7;last=0;wav('assets/'+key+'.wav',rate*.6,t=>fn(t)*Math.min(1,t*800)*Math.min(1,(.6-t)*100));}
exports.track=(file,seconds,events)=>{
 const arr=new Float32Array(Math.ceil(rate*seconds));
 for(let [at,name,vol] of events){const b=fs.readFileSync('assets/'+name+'.wav');for(let i=0,p=Math.max(0,Math.round(at*rate));i<(b.length-44)/2&&i+p<arr.length;i++)arr[p+i]+=b.readInt16LE(44+i*2)/32768*vol}
 wav(file,arr.length,(_,i)=>arr[i])
};
exports.direct=(words,len)=>{
 const cues=[],events=[],phrases=[];let phrase=[];
 for(const w of words){
 const key=w.text.toLowerCase().replace(/[^a-z0-9]/g,'');
 let kind=/^(expensive|cost|money|spent|spending|profit|price)/.test(key)?'cash':/^(mistake|wrong|fail|problem|bad|error)/.test(key)?'error':/^(gather|everything|collect|overload|too|many)/.test(key)?'pile':/^(draft|writing|write|plan|notes|book)/.test(key)?'write':/^(research|find|look|search|study)/.test(key)?'search':/^(time|wait|hour|late)/.test(key)?'clock':/^(start|go|ready|win|success)/.test(key)?'go':/^(idea|tips|think|know|understand)/.test(key)?'idea':'';
 if(kind&&w.a-(cues.at(-1)?.at??-10)>(kind==='error'?.5:1.42)&&w.a<len-.22){
 const at=Math.max(0,w.a);cues.push({kind,at});
 events.push([at,({cash:'coin',error:'buzz',pile:'spring',write:'click',search:'pop',clock:'click',go:'thud',idea:'coin'})[kind],kind==='cash'?.13:.26]);
 if(kind==='pile')for(let i=1;i<=4;i++)events.push([at+i*.14,'paper',.18])
 }
 if(phrase.length&&(phrase.length>=3||phrase.map(x=>x.text).join(' ').length+w.text.length>16||w.a-phrase.at(-1).b>.35||kind==='error'&&phrase.length===2)){phrases.push(phrase);phrase=[]}
 phrase.push(w);if(/[.?!,]$/.test(w.text)){phrases.push(phrase);phrase=[]}
 }
 if(phrase.length)phrases.push(phrase);
 for(let p of phrases){let at=p[0].a;if(at>1.6&&at<len-.5&&!cues.some(c=>Math.abs(c.at-at)<1.45))cues.push({at,kind:'punch'})}
 cues.sort((a,b)=>a.at-b.at);for(let c of cues)if(c.kind==='punch')events.push([c.at-.14,'swipe',.14]);
 events.push([0,'thud',.24]);return {cues,events,phrases}
};
Object.assign(exports,{wav,rate});
