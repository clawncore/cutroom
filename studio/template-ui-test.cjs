const fs=require('fs'),assert=require('assert'),Director=require('./director.js'),Stories=require('./stories.js');
const window={},elements={},localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}},Option=class{},Image=class{constructor(){this.style={}}};
function el(){return {dataset:{},classList:{add(){},remove(){}},value:'',currentTime:0,paused:true,children:[],style:{},pause(){},add(){},scrollIntoView(){},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},getContext(){return {fillRect(){},fillText(){},clearRect(){}}}}}
const document={getElementById:k=>elements[k]??=el(),createElement:el,querySelector:el,createTextNode:el};
const script=fs.readFileSync('director.html','utf8').split('<script>')[1].split('</script>')[0].replace(/init\(\)\s*$/,'');
eval(script+`
job=require('./fixture.cjs');sc=Director.plan(job.words);$('length').value='15';
for(let n=0;n<Director.styles.length;n++){chooseStyle(n);assert(words.every(w=>w.template===n));assert(end>start);assert.equal(sc.length,$('rail').children.length)}
sc[2].kind='basket';build();chooseStyle(0);chooseStyle(Director.styles.length-1);assert.equal(sc[2].kind,'basket');$('look').value='natural';build();assert(words.every(w=>w.template===7&&w.kind==='speaker'));$('look').value='raw';build();assert(words.every(w=>w.kind==='clean'));assert.deepEqual(mergeCuts([[1,2],[1.5,3],[5,6]]),[[1,3],[5,6]]);manualIn=1;manualOut=2;$('manualRemove').onclick();assert.deepEqual(manualCuts,[[1,2]]);$('manualUndo').onclick();assert.deepEqual(manualCuts,[]);$('manualRedo').onclick();assert.deepEqual(manualCuts,[[1,2]]);console.log('Templates, overrides and manual range undo/redo passed');
`)

