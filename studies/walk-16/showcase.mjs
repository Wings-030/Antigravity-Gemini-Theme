import sharp from 'sharp'
import {frames,typeFrame,times,images,defs,ns,source} from './source.mjs'
import assert from 'node:assert/strict'
import {ticks,tickMs} from './patrol.mjs'

const {cos,PI}=Math
const ease=t=>(1-cos(t*PI))/2
// --study also regenerates the spirit artwork and turn comparisons.
const study=process.argv.includes('--study')
const base=study?await (await import('../actions/patrol.mjs')).studyTimeline(frames,typeFrame,times):null
const timeline=study
  ?await (await import('../actions/spirit/build.mjs')).build(base,images)
  :await (await import('../home/timeline.mjs')).timeline()
const {onRail}=await import('../actions/spirit/rig.mjs')
const width=680,height=230
const output=Buffer.alloc(width*height*4*timeline.length)
const stars=source.match(/<(?:path|circle) class="twinkle-[abc]"[^>]+>/g)
for(const [index,{tick:i,src,translateY,x:trackX,overlay,spirit}] of timeline.entries()){
  const ms=i*tickMs
  assert(src && trackX>=220 && trackX<=620)
  const sparkle=stars.map((star,j)=>{
    const duration=[2600,3200,2300,3200,2600][j]
    const alpha=.35+.65*ease(2*ms/duration)
    return star.replace('class=',`opacity="${alpha}" class=`)
  }).join('')
  const svg=`<svg ${ns} width="${width}" height="${height}">
    <defs>${defs}</defs>
    <rect width="680" height="230" fill="#0b0e1d"/>
    <rect x="36" y="155" width="608" height="64" rx="15" fill="#141933" stroke="#9b8cff" stroke-width="1.6"/>
    <path d="M64 176v22" stroke="#baaaff" stroke-width="2"/>
    <circle cx="610" cy="187" r="16" fill="#9b8cff"/>
    <path d="M610 194v-14m-6 6 6-6 6 6" fill="none" stroke="#141933" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(340 155) scale(.83) translate(-420 -784)">
      ${sparkle}
      <rect x="70" y="784" width="700" height="2" fill="url(#stardustLine)"/>
      <ellipse cx="${trackX-30}" cy="780" rx="145" ry="18" fill="url(#floorGlow)"/>
      ${overlay??onRail(spirit)}
      <image x="${trackX-74}" y="${640+translateY}" width="148" height="148" xlink:href="${src}"/>
    </g></svg>`
  const frame=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()
  frame.copy(output,index*frame.length)
}
const gif=study?'../actions/patrol.gif':'../../previews/chibi-pet-showcase.gif'
const delay=timeline.map(f=>f.duration)
await sharp(output,{raw:{width,height:timeline.length*height,channels:4,pageHeight:height}})
  .gif({loop:0,delay,dither:.2,effort:2}).toFile(gif)
const meta=await sharp(gif,{animated:true}).metadata()
assert.equal(meta.loop,0)
assert.equal(meta.delay.reduce((a,b)=>a+b),ticks*tickMs)
console.log(gif,meta.pages,'frames, 21.6 seconds')
if(study)await (await import('../actions/turn/review.mjs')).review(base,frames)
