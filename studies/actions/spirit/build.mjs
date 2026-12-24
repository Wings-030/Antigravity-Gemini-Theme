import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {pose,sample,duration} from './motion.mjs'
import {svg,cel,sprite,onRail} from './rig.mjs'
import {tickMs,poseAt} from '../../walk-16/patrol.mjs'
const sharp=createRequire(new URL('../../walk-16/package.json',import.meta.url))('sharp')
const file=name=>new URL(name,import.meta.url).pathname
const rgba=(width,height)=>({width,height,channels:4})
const raw=buffer=>sharp(buffer).ensureAlpha().raw().toBuffer()
const size=168,columns=23
const round=v=>Math.round(v*100)/100

// Recreate the original hover and expression switches at the new sample times.
function legacy(tick,images){
  const p=poseAt(tick),left=p>=50&&p<74
  const f=(1-Math.cos(tick*tickMs*Math.PI/900))/2
  const type=p<28 || (p>=33 && p<37)
  const state=p<22||left?'dash':p>=74&&p<88?'sleepy':
    (p<40&&type)||p>=96?'idle':'happy'
  return `<g transform="translate(82 ${120-13*f}) rotate(${11*f-5}) scale(${(left?-1:1)*(1.04-.08*f)} ${.96+.09*f})">
    <image xmlns:xlink="http://www.w3.org/1999/xlink" x="-42" y="-42" width="84" height="84" xlink:href="${images['p-'+state]}"/></g>`
}
async function movie(name,pages,width,height,delay){
  const data=sharp(Buffer.concat(pages),{raw:{...rgba(width,height*pages.length),pageHeight:height}})
  const out=file(name),settings={delay,loop:0}
  if(name.endsWith('.gif'))await data.gif({...settings,effort:2,dither:.2}).toFile(out)
  else await data.webp({...settings,quality:93,alphaQuality:100}).toFile(out)
  const meta=await sharp(out,{animated:true}).metadata()
  assert.equal(meta.loop,0)
  assert.equal(meta.delay.reduce((a,b)=>a+b),duration)
  console.log(name,meta.pages,'frames')
}

// Compare the right edge of the spirit with the leftmost visible pixel
// of the character on the same rail row. Include particles and jump offsets.
async function clearance({src,translateY,x,spirit},scene){
  const cat=await sharp(Buffer.from(src.split(',')[1],'base64')).resize(148).extractChannel(3).raw().toBuffer()
  let gap=Infinity
  for(let y=0;y<148;y++){
    const left=cat.subarray(y*148,(y+1)*148).findIndex(a=>a>=64)
    if(left<0)continue
    const row=(y+translateY+26)*2
    if(row<0)continue
    for(let col=263;col>=0;col--){
      const off=(row*264+col)*4+3
      if(scene[off]<64 && scene[off+264*4]<64)continue
      gap=Math.min(gap,x-74+left-(spirit.x-66+(col+1)/2))
      break
    }
  }
  return gap
}

export async function build(timeline,images){
  const clock=sample(timeline)
  const cells=[],pair=[],close=[],frames=[]
  let elapsed=0,minGap=Infinity
  const tile=p=>svg(cel(p),size,size,'-42 -42 84 84')
  assert((await raw(tile(pose(0)))).equals(await raw(tile(pose(duration)))),'loop seam')
  for(const [i,f] of clock.entries()){
    const p=f.spirit
    assert.equal(Math.round(f.tick*tickMs),elapsed)
    const data=await raw(tile(p))
    const alpha=data.filter((_,j)=>j%4===3)
    const bottom=Math.floor(alpha.findLastIndex(a=>a>=128)/size)
    assert(alpha.findIndex(a=>a>=32)>=size && bottom<size-1,'vertical edge '+elapsed)
    for(let y=0;y<size;y++)assert(alpha[y*size]<32&&alpha[(y+1)*size-1]<32,'side edge '+elapsed)
    // Anchor the painted paws, including changes in their angle during sleep.
    const floor=(bottom+1)/2-42
    p.head+=p.sleep*(floor-19)
    assert(p.head>=floor-.01,'rail penetration '+elapsed)
    if(elapsed>=18160&&elapsed<=19780)assert(Math.abs(p.head-floor)<.01,'floating in nap')
    cells.push({input:data,raw:rgba(size,size),left:i%columns*size,top:Math.floor(i/columns)*size})
    frames.push({ms:f.duration,x:round(p.x),y:round(784-p.head)})
    const scene=await raw(svg(sprite(p),264,344,'-66 -170 132 172'))
    const gap=await clearance(f,scene)
    minGap=Math.min(minGap,gap)
    if(gap<2)console.warn('tight spacing',elapsed,round(gap))
    close.push(scene)
    const panel=svg(`<rect width="328" height="184" fill="#111329"/>
      <path d="M10 162H154M174 162H318" stroke="#a49df4"/>
      <path d="M164 18V166" stroke="#31305c"/>
      ${legacy(f.tick,images)}<g transform="translate(246 162)">${sprite(p)}</g>`,328,184,'0 0 328 184')
    pair.push(await raw(panel))
    f.overlay=onRail(p)
    elapsed+=f.duration
  }
  assert.equal(elapsed,duration)
  assert(minGap>=2,"overlapping sprites")
  console.log(clock.length,'samples, minimum clearance',round(minGap))
  const create={...rgba(columns*size,Math.ceil(clock.length/columns)*size),background:'#00000000'}
  await sharp({create}).composite(cells).png().toFile(file('sequence.png'))
  await writeFile(file('frames.json'),JSON.stringify({cell:84,columns,frames},null,2)+'\n')
  await keyArt()
  const delay=clock.map(f=>f.duration)
  await movie('compare.gif',pair,328,184,delay)
  await movie('spirit.webp',close,264,344,delay)
  return clock
}

export async function keyArt(){
  for(const [name,time] of Object.entries({chase:1030,heart:11600,nap:18500,wake:20050})){
    const p={...pose(time),head:48}
    await writeFile(file('art/'+name+'.svg'),svg(sprite(p),528,432,'-66 -108 132 108'))
  }
}
