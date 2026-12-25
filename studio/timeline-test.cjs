const assert=require('node:assert/strict'),s=require('./stories.js'),p=require('./pace.cjs');
const w=[{text:'Research',a:2,b:2.5},{text:'journey!',a:2.5,b:3}];
assert.equal(s.match(w,6)[0].kind,'degree');
assert.equal(s.match(w,6,[{kind:'growth',phrase:'research journey'}])[0].kind,'growth');
assert.equal(s.match(w,6,[]).length,0);
let a=p.pacing('silence_start: 1 silence_end: 2',7,[[1.4,2.6],[2.5,3.2]]);
assert.equal(a.cuts.length,1);assert.equal(a.project(4).toFixed(2),'1.88');
assert.deepEqual(p.pacing('',5,[[1,3],[7,8]],2).cuts,[[0,25]]);
console.log('Scene and cut tests passed');
