const fs=require('fs'),assert=require('assert'),Director=require('./director.js'),Stories=require('./stories.js');
const window={},elements={},localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}},Option=class{},Image=class{};
function el(){return {dataset:{},classList:{add(){},remove(){}},value:'',currentTime:0,paused:true,children:[],style:{},pause(){},add(){},scrollIntoView(){},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},getContext(){return {fillRect(){},fillText(){},clearRect(){}}}}}
const document={getElementById:k=>elements[k]??=el(),createElement:el,querySelector:el,createTextNode:el};
const script=fs.readFileSync('director.html','utf8').split('<script>')[1].split('</script>')[0].replace(/init\(\)\s*$/,'');
eval(script+`
job=require('./fixture.cjs');sc=Director.plan(job.words);$('length').value='15';
for(let n=0;n<11;n++){chooseStyle(n);assert(words.every(w=>w.template===n));assert(end>start);assert.equal(sc.length,$('rail').children.length)}
sc[2].kind='basket';build();chooseStyle(0);chooseStyle(10);assert.equal(sc[2].kind,'basket');$('look').value='natural';build();assert(words.every(w=>w.template===7&&w.kind==='speaker'));$('look').value='raw';build();assert(words.every(w=>w.kind==='clean'));console.log('All templates switch and restore overrides');
`)

