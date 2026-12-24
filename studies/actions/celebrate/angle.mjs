// Render the two B studies at identical times. The archived study stays in Git.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {sharp} from '../front/rig.mjs'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const previous=execFileSync('git',['show','59b2a0d024d67390027da6de691f6fa153e9096a:studies/actions/celebrate/celebrate.webp'],{maxBuffer:8*1024*1024})
const clips=[previous,'celebrate.webp'].map(f=>sharp(f,{animated:true}))
const [{delay,pages},other]=await Promise.all(clips.map(c=>c.metadata()))
assert.deepEqual(delay,other.delay)
const data=await Promise.all(clips.map(c=>c.resize(222).raw().toBuffer()))
const raw={width:222,height:288,channels:4},stride=222*288*4
const width=488,height=306,frames=[]
for(let i=0;i<pages;i++){
  const layers=data.map((b,k)=>({input:b.subarray(i*stride,(i+1)*stride),raw,left:11+244*k,top:8}))
  const canvas=sharp({create:{width,height,channels:4,background:'#12142b'}})
  frames.push(await canvas.composite(layers).raw().toBuffer())
}
await sharp(Buffer.concat(frames),{raw:{width,height:height*pages,pageHeight:height,channels:4}})
  .gif({delay,loop:0,dither:.15,effort:4}).toFile('angle.gif')
assert.deepEqual((await sharp('angle.gif',{animated:true}).metadata()).delay,delay)
