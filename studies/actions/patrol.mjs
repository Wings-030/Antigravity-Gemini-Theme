// Place the three front-facing studies in the existing patrol without
// rounding their variable frame times to the 45 ms walking cadence.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {ticks,tickMs,poseAt} from '../walk-16/patrol.mjs'
const sharp=createRequire(new URL('../walk-16/package.json',import.meta.url))('sharp')

export async function studyTimeline(clock){
  const scenes=[['celebrate',40,52],['rest',74,88],['peace',88,100]]
  const boundary=p=>p===100?ticks:clock.findIndex(({tick})=>poseAt(tick)===p)
  const timeline=[]
  let cursor=0
  for(const [name,start,end] of scenes){
    const first=boundary(start),last=boundary(end)
    assert(first>=cursor && last>first)
    timeline.push(...clock.slice(cursor,first))
    const file=f=>new URL(name+'/'+f,import.meta.url)
    const {columns,cell,frames}=JSON.parse(await readFile(file('frames.json')))
    assert.equal(cell,148)
    const sheet=await readFile(file('sequence.png'))
    const {width}=await sharp(sheet).metadata()
    const size=width/columns
    let ms=first*tickMs
    for(const [i,{ms:duration,translateY}] of frames.entries()){
      const tile=await sharp(sheet).extract({left:i%columns*size,top:Math.floor(i/columns)*size,
        width:size,height:size}).resize(222).png().toBuffer()
      timeline.push({tick:ms/tickMs,duration,translateY,src:'data:image/png;base64,'+tile.toString('base64')})
      ms+=duration
    }
    assert.equal(ms,last*tickMs,name+' must fit its scene')
    cursor=last
  }
  return timeline.concat(clock.slice(cursor))
}
