import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const sharp=createRequire(new URL('../../walk-16/package.json',import.meta.url))('sharp')

const svg=(width,height,content)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
 width="${width}" height="${height}">${content}</svg>`)
const cel=(src,x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale} 1)">
  <image x="-74" y="-144" width="148" height="148" xlink:href="${src}"/></g>`
async function encode(name,frames,width,height,delay){
  const file=new URL(name,import.meta.url).pathname
  const raw={width,height:height*frames.length,pageHeight:height,channels:4}
  const seq=sharp(Buffer.concat(frames),{raw})
  const opts={delay,loop:0}
  if(name.endsWith('.gif'))await seq.gif({...opts,dither:.2,effort:3}).toFile(file)
  else await seq.webp({...opts,quality:95,alphaQuality:100}).toFile(file)
  const meta=await sharp(file,{animated:true}).metadata()
  assert.equal(meta.loop,0)
  assert.equal(meta.delay.reduce((a,b)=>a+b),delay.reduce((a,b)=>a+b))
  console.log(name,meta.pages,'frames')
}

export async function review(timeline,walk){
  const back=timeline.filter(f=>f.tick>=288 && f.tick<376)
  const panels=[],slow=[],delay=[]
  let ms=0
  for(const f of back){
    const n=Math.floor(ms/45)
    const pair=svg(600,366,`
      <rect width="600" height="366" fill="#0c1026"/>
      <rect width="600" y="183" height="183" fill="#211936"/>
      <path d="M16 165H584M16 348H584" stroke="#b1a9ff" stroke-width="1.5"/>
      ${cel(walk[n],500-400*n/88,165,-1)}
      ${cel(f.src,f.x-120,348)}`)
    panels.push(await sharp(pair).ensureAlpha().raw().toBuffer())
    ms+=f.duration
  }
  assert.equal(ms,3960)
  await encode('compare.gif',panels,600,366,back.map(f=>f.duration))
  // Five close-ups on a stationary camera. Keep rail displacement visible.
  for(const [from,to,x] of [[0,580,220],[3380,4070,620],[10320,10910,620],
      [12800,13540,620],[16360,17050,220]]){
    for(const f of timeline){
      const time=Math.round(f.tick*45)
      if(time<from||time>=to)continue
      const shot=svg(576,320,`<g transform="scale(2)">${cel(f.src,144+f.x-x,151+f.translateY)}</g>`)
      slow.push(await sharp(shot).ensureAlpha().raw().toBuffer())
      delay.push(2*f.duration)
    }
    delay[delay.length-1]+=240
  }
  await encode('slow.webp',slow,576,320,delay)
}
