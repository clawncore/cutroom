
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const {bank}=require('./sfx-packs.cjs'),pack=require('./pack.cjs');
const root=path.join(__dirname,'assets'),seen=new Set(),categories=new Map();
assert.equal(bank.length,100);assert.equal(new Set(bank.map(x=>x.id)).size,100);
let minPeak=32768,minRms=32768,maxPeak=0,totalBytes=0;
for(const effect of bank){
 assert(/^crfx-[a-z0-9-]+$/.test(effect.id));assert.equal(effect.words,'');assert(Array.isArray(effect.tags)&&effect.tags.length>=3);
 const b=fs.readFileSync(path.join(root,effect.id+'.wav'));totalBytes+=b.length;
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');
 assert.equal(b.readUInt16LE(20),1);assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),48000);
 assert.equal(b.readUInt16LE(34),16);assert.equal(b.toString('ascii',36,40),'data');assert.equal(b.length-44,b.readUInt32LE(40));
 assert.equal(b.length,44+Math.round(effect.duration*48000)*2);
 assert.equal(b.readInt16LE(44),0);assert.equal(b.readInt16LE(b.length-2),0);
 const hash=crypto.createHash('sha256').update(b).digest('hex');assert(!seen.has(hash),'Duplicate waveform');seen.add(hash);
 let sum=0,peak=0,last=0,zc=0;
 for(let i=44;i<b.length;i+=2){const v=b.readInt16LE(i);sum+=v*v;peak=Math.max(peak,Math.abs(v));if(i>44&&((last<0)!=(v<0)))zc++;last=v;}
 const rms=Math.sqrt(sum/((b.length-44)/2));assert(peak>=12000&&peak<30000,effect.id+' peak '+peak);assert(rms>180,effect.id+' RMS '+rms);assert(zc>3,effect.id+' zero crossings');
 minPeak=Math.min(minPeak,peak);maxPeak=Math.max(maxPeak,peak);minRms=Math.min(minRms,rms);
 categories.set(effect.category,(categories.get(effect.category)||0)+1);
}
assert.equal(categories.size,10);assert([...categories.values()].every(x=>x===10));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'cutroom-sfx-test-')),output=path.join(temp,'mix.wav'),previous=process.cwd();
try{
 process.chdir(__dirname);pack.track(output,2,[[0,bank[0].id,.3],[.6,bank[12].id,.2],[1.5,bank[88].id,.25]]);
 const b=fs.readFileSync(output);assert.equal(b.length,44+2*48000*2);
 assert(b.subarray(44).some(x=>x!==0));console.log('Existing pack.track mixed three new effects successfully.');
}finally{process.chdir(previous);if(fs.existsSync(output))fs.unlinkSync(output);fs.rmdirSync(temp);}
console.log(JSON.stringify({effects:bank.length,uniqueHashes:seen.size,categories:Object.fromEntries(categories),totalBytes,minPeak,maxPeak,minRms:Math.round(minRms)}));
