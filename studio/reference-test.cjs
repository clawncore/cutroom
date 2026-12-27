'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {analyzeReference}=require('./reference.cjs');
const ffmpeg=path.join(__dirname,'..','node_modules','@ffmpeg-installer','win32-x64','ffmpeg.exe');
(async()=>{
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),'cutroom-reference-'));
  const file=path.join(temp,'synthetic-reference.mp4');
  const invalid=path.join(temp,'invalid-reference.mp4');
  try {
    const make=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y',
      '-f','lavfi','-i','color=red:s=160x240:r=12:d=1',
      '-f','lavfi','-i','color=blue:s=160x240:r=12:d=1',
      '-f','lavfi','-i','color=green:s=160x240:r=12:d=1',
      '-f','lavfi','-i','anullsrc=r=8000:cl=mono',
      '-filter_complex','[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]',
      '-map','[v]','-map','3:a','-t','3','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac',file],
      {encoding:'utf8',windowsHide:true,timeout:20_000});
    assert.equal(make.status,0,make.stderr);
    const result=await analyzeReference(file,{ffmpegPath:ffmpeg});
    const m=result.measured;
    assert.equal(result.version,1);
    assert.equal(m.width,160);
    assert.equal(m.height,240);
    assert.equal(m.cutTimes.length,2,JSON.stringify(m.cutTimes));
    assert(Math.abs(m.cutTimes[0]-1)<.17);
    assert(Math.abs(m.cutTimes[1]-2)<.17);
    assert(Math.abs(m.medianShotSeconds-1)<.17);
    assert(Math.abs(m.cutsPerMinute-40)<2);
    assert(m.visual?.colorSamples>=2);
    assert(m.visual.saturation>40);
    assert.equal(m.audio.present,true);
    assert(m.audio.sampleBins>=2,JSON.stringify(result));
    assert.equal(result.recommendations.pacing,'rapid');
    assert.equal(result.recommendations.templateId,1);
    assert(!JSON.stringify(result).includes(temp));
    const limited=await analyzeReference(file,{ffmpegPath:ffmpeg,maxSeconds:1});
    assert.equal(limited.measured.truncated,true);
    assert.equal(limited.measured.analyzedSeconds,1);
    assert.equal(limited.measured.cutTimes.length,0);
    await fs.writeFile(invalid,'this is not a recognized media container');
    await assert.rejects(()=>analyzeReference(invalid),/supports MP4/);
    await assert.rejects(()=>analyzeReference('https://example.invalid/clip.mp4'),/local video files only/);
    await assert.rejects(()=>analyzeReference(file,{maxSeconds:181}),/1 to 180/);
    console.log('Reference Lab synthetic analysis, cut detection, color and audio summaries, limits and local-only checks passed.');
    console.log(JSON.stringify(result,null,2));
  } finally {
    await fs.unlink(file).catch(()=>{});
    await fs.unlink(invalid).catch(()=>{});
    await fs.rmdir(temp).catch(()=>{});
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
