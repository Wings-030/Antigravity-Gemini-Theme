import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import sharp from 'sharp'
import {stride, frameMs} from './motion.mjs'
import {animate, animateCalm, count} from './expression.mjs'

const calm=process.argv.includes('--calm')
const gifName=calm?'faces.gif':'compare.gif'
const webpName=calm?'walk-calm.webp':'walk.webp'
async function originalWalk(){
  const svg = await readFile('../../assets/chat-column-dark.svg','utf8')
  const old = Array.from(svg.matchAll(/<image class="w(\d+)"[^>]+base64,([^"]+)"/g),
    ([,,png]) => Buffer.from(png,'base64'))
  assert.equal(old.length,8,'Comparison requires the original v1.0.2 chat column')
  return old
}

const W=800, H=398, side=296
const svgBuffer = s=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`)
function panel(x,label,color){
  return `<g transform="translate(${x} 0)">
    <ellipse cx="0" cy="206" rx="199" ry="192" fill="url(#bloom)"/>
    <ellipse cx="0" cy="358" rx="135" ry="14" fill="url(#floor)"/>
    <path d="M-164 358H164" stroke="url(#rail)" stroke-width="2"/>
    <text x="0" y="39" fill="${color}" text-anchor="middle" letter-spacing="3" font-size="17" font-weight="bold" font-family="Arial, sans-serif">${label}</text>
    <path fill="${color}" d="M-88 24Q-87 31 -80 32Q-87 33 -88 40Q-89 33 -96 32Q-89 31 -88 24M88 24Q87 31 80 32Q87 33 88 40Q89 33 96 32Q89 31 88 24"/>
    <g fill="#c0beff" opacity=".65"><circle cx="-141" cy="116" r="1.6"/><circle cx="148" cy="190" r="1.3"/><circle cx="115" cy="85" r="1"/><circle cx="-111" cy="166" r="1"/></g>
    <path fill="#ebbcff" d="M132 129q0 7 6 8q-6 1 -6 8q0 -7 -6 -8q6 -1 6 -8"/>
  </g>`
}
const background=svgBuffer(`<defs>
  <radialGradient id="bloom"><stop stop-color="#26264c"/><stop offset="1" stop-color="#0b0e1d"/></radialGradient>
  <radialGradient id="floor"><stop stop-color="#7d72fd" stop-opacity=".38"/><stop offset="1" stop-color="#7d72fd" stop-opacity="0"/></radialGradient>
  <linearGradient id="rail" x1="0" x2="100%" y1="0" y2="0"><stop stop-color="#0b0e1d"/><stop offset=".26" stop-color="#87a4ff"/><stop offset=".72" stop-color="#ac8dff"/><stop offset="1" stop-color="#0b0e1d"/></linearGradient>
  </defs><rect width="800" height="398" fill="#0b0e1d"/>
  <path d="M400 28V370" stroke="#343357"/>
  ${panel(200,calm?'A':'8 FRAMES','#b8bbd7')}${panel(600,calm?'B':'16 FRAMES','#8cdeff')}`)
function marks(i) {
  let ticks=''
  for(const center of [200,600]){
    for(let k=-16;k<24;k++){
      const delta=(k-i)*stride/8
      if(Math.abs(delta)>153) continue
      const h=k%8===0?9:k%4===0?6:3
      ticks+=`<path d="M${center+delta} 366v${h}" stroke="#9fa3e4" stroke-opacity="${.85*(1-(delta/153)**4)}" stroke-width="1.65"/>`
    }
  }
  return svgBuffer(ticks)
}
const toAnimation = (frames,width,pageHeight)=>sharp(Buffer.concat(frames),
  {raw:{width,height:frames.length*pageHeight,pageHeight,channels:4}})
async function loadAtlas(file){
  const atlas=await readFile(file)
  const frames=[]
  for(let i=0;i<16;i++){
    frames.push(await sharp(atlas).extract({left:i%4*444,top:Math.floor(i/4)*444,width:444,height:444}).png().toBuffer())
  }
  return frames
}
const webp=[], comparison=[]
const frames=await loadAtlas(calm?'walk-calm.png':'walk.png')
const old=calm?await loadAtlas('walk.png'):await originalWalk()
const acting=calm?animateCalm:animate
for(let n=0;n<count;n++){
  const i=n%16
  const sprite=await acting(sharp(frames[i]),n)
  const rgba=await sprite.raw().toBuffer()
  webp.push(rgba)
  const source=calm?await (await animate(sharp(old[i]),n)).png().toBuffer():old[i>>1]
  const before=await sharp(source).resize(side).png().toBuffer()
  const after=await sharp(rgba,{raw:{width:444,height:444,channels:4}}).resize(side).png().toBuffer()
  comparison.push(await sharp(background).composite([
    {input:marks(i),left:0,top:0},
    {input:before,left:200-side/2,top:70},
    {input:after,left:600-side/2,top:70}
  ]).raw().toBuffer())
}
await toAnimation(webp,444,444).webp({loop:0,delay:webp.map(()=>frameMs),quality:94,alphaQuality:100}).toFile(webpName)
// GIF delays are integer centiseconds. Each pair must still equal one original frame.
const delay=comparison.map((_,i)=>i%2===0?40:50)
await toAnimation(comparison,W,H).gif({loop:0,delay,dither:.25,effort:2}).toFile(gifName)
for(const name of [webpName,gifName]){
  const meta=await sharp(name,{animated:true}).metadata()
  assert.equal(meta.pages,count)
  assert.equal(meta.loop,0)
  assert.deepEqual(meta.delay,name===webpName?webp.map(()=>frameMs):delay)
  const duration=meta.delay.reduce((a,b)=>a+b)
  assert.equal(duration,frameMs*count)
  console.log(name,meta.pages,'frames,',duration,'ms')
}
// Selected poses at native sprite resolution for reviewing small expressions.
if(calm){
  const portraits=[0,29,37,47,59].map((n,index)=>({
    input:webp[n],raw:{width:444,height:444,channels:4},index
  }))
  const strips=await Promise.all(portraits.map(async ({input,raw,index})=>({
    input:await sharp(input,{raw}).extract({left:110,top:0,width:244,height:220}).png().toBuffer(),
    left:index*248,top:0
  })))
  await sharp({create:{width:1236,height:220,channels:4,background:'#15152b'}})
    .composite(strips).png().toFile('expressions.png')
}
