// Compare completed animation frames at the same scale and time, including
// translation above the rail. Read previous takes from Git, never the network.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {sharp} from './rig.mjs'

export async function compare(revision,names,output){
  const width=488,height=306,frames=[],delay=[]
  const raw={width:222,height:288,channels:4}
  const stride=raw.width*raw.height*raw.channels
  for(const name of names){
    const path=name+'/'+name+'.webp'
    const previous=execFileSync('git',['show',revision+':studies/actions/'+path],{maxBuffer:8*1024*1024})
    const current=fileURLToPath(new URL('../'+path,import.meta.url))
    const clips=[previous,current].map(f=>sharp(f,{animated:true}))
    const [first,second]=await Promise.all(clips.map(c=>c.metadata()))
    assert.deepEqual(first.delay,second.delay)
    const data=await Promise.all(clips.map(c=>c.resize(raw.width).raw().toBuffer()))
    for(const b of data)assert.equal(b.length,stride*first.pages)
    for(let i=0;i<first.pages;i++){
      // Adjacent clips meet in the same standing pose.
      if(i===0 && frames.length){delay[delay.length-1]+=first.delay[i];continue}
      const layers=data.map((b,k)=>({input:b.subarray(i*stride,(i+1)*stride),raw,left:11+244*k,top:8}))
      const canvas=sharp({create:{width,height,channels:4,background:'#12142b'}})
      frames.push(await canvas.composite(layers).raw().toBuffer())
      delay.push(first.delay[i])
    }
  }
  await sharp(Buffer.concat(frames),{raw:{width,height:height*frames.length,pageHeight:height,channels:4}})
    .gif({delay,loop:0,dither:.15,effort:4}).toFile(output)
  assert.deepEqual((await sharp(output,{animated:true}).metadata()).delay,delay)
}
