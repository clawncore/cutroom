const assert=require('node:assert/strict'),p=require('./pace.cjs');
const timing=p.pacing('silence_start: 1.0 silence_end: 2.0',4);
assert.equal(timing.cuts.length,1);assert.equal(timing.project(3).toFixed(2),'2.20');
assert.equal(p.manual('hello world',10).at(-1).b,10);
assert.equal(p.manual('1\n00:00:01,500 --> 00:00:04,200\nHello friend',5)[0].a,1.5);
assert.equal(p.hook([], 'Hello|World'),'Hello|World');
console.log('Timing tests passed')
