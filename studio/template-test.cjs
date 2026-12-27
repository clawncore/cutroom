const D=require('./director.js'),stories=require('./stories.js'),{Resvg}=require('@resvg/resvg-js'),fs=require('fs'),assert=require('assert');
const j=require('./fixture.cjs'),before=JSON.stringify(j.words),unique=new Set();
let sheet='<svg xmlns="http://www.w3.org/2000/svg" width="2800" height="'+Math.ceil(D.styles.length/10)*355+'"><rect width="100%" height="100%" fill="#22242a"/>';
for(const s of D.styles){
 const sc=D.plan(j.words);sc.forEach(x=>x.fx='auto');const first=D.opening(sc,15,s.id);D.arrange(sc,s.id,first);
 const words=sc.flatMap((x,i)=>x.words.map(w=>({...w,kind:x.kind,scene:i,fx:x.fx,template:s.id})));
 assert(words.every(w=>D.kinds.includes(w.kind)));assert(D.events(words,60,1).length);
 for(const k of D.kinds){const svg=D.svg([{text:'Build',scene:0,a:0,b:1,template:s.id,kind:k},{text:'better',scene:0,a:1,b:2,template:s.id,kind:k}],.62,stories);if(k==='clean')continue;assert(!svg.includes('NaN'));if(k==='headline'){
 unique.add(svg);let x=12+s.id%10*280,y=10+Math.floor(s.id/10)*355;sheet+='<text x="'+x+'" y="'+(y+20)+'" fill="white" font-family="Arial" font-size="17">'+(s.id+1)+'   '+s.name+'</text>'+svg.replace('<svg ','<svg x="'+x+'" y="'+(y+32)+'" width="180" height="320" ')
 }}
}
assert.equal(unique.size,D.styles.length);assert.equal(before,JSON.stringify(j.words));fs.writeFileSync('template-sheet.png',new Resvg(sheet+'</svg>').render().asPng());console.log(D.styles.length+' styles passed')

