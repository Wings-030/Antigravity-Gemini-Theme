// Each study keeps its own cadence. Only the background samples
// the old 45 ms clock, including fractional ticks between scene boundaries.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {ticks,tickMs,codeStart,codeEnd} from '../walk-16/patrol.mjs'
const sharp=createRequire(new URL('../walk-16/package.json',import.meta.url))('sharp')

async function atlas(name){
  const file=f=>new URL(name+'/'+f,import.meta.url)
  const data=JSON.parse(await readFile(file('frames.json')))
  assert.equal(data.cell,148)
  const {columns}=data
  const {data:pixels,info:{width,height,channels}}=await sharp(await readFile(file('sequence.png')))
    .ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const size=width/columns
  assert.equal(size,444)
  const cache=new Map()
  async function cell(i){
    if(!cache.has(i)){
      const tile=await sharp(pixels,{raw:{width,height,channels}})
        .extract({left:i%columns*size,top:Math.floor(i/columns)*size,width:size,height:size})
        .resize(222).png().toBuffer()
      cache.set(i,'data:image/png;base64,'+tile.toString('base64'))
    }
    return cache.get(i)
  }
  return {data,cell}
}

export async function studyTimeline(walk,typing,times){
  const turn=await atlas('turn')
  const timeline=[]
  let ms=0
  function add(src,duration,x,translateY=0){
    assert(src && duration>0 && duration%10===0)
    timeline.push({tick:ms/tickMs,duration,src,x,translateY})
    ms+=duration
  }
  async function bridge(name,start){
    for(const f of turn.data[name]){
      const src=f.tile===undefined?walk[f.walk]:await turn.cell(f.tile)
      add(src,f.ms,start+f.x)
    }
  }
  async function action(name,x,end){
    const {data,cell}=await atlas(name)
    for(const [i,f] of data.frames.entries())add(await cell(i),f.ms,x,f.translateY)
    assert.equal(ms,end,name+' must fit its scene')
  }
  await bridge('out',220)
  assert.equal(ms,codeStart*tickMs)
  // Keep all 110 typing cels, reserving the final 360 ms for the turn.
  const start=ms, span=(codeEnd-codeStart)*tickMs-turn.data.rise.reduce((t,f)=>t+f.ms,0)
  assert.equal(times.length,110)
  for(const [i,t] of times.entries()){
    const end=((times[i+1]??codeEnd)-codeStart)/(codeEnd-codeStart)
    add(await typing(t),start+Math.round(end*span/10)*10-ms,620)
  }
  await bridge('rise',620)
  assert.equal(ms,codeEnd*tickMs)
  await action('celebrate',620,12960)
  await bridge('back',620)
  assert.equal(ms,16920)
  await action('rest',220,19440)
  await action('peace',220,ticks*tickMs)
  return timeline
}
