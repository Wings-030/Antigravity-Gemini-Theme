// Sample the shipped composer artwork without launching Antigravity.
// GIF playback alternates 40 and 50 ms to represent the 45 ms walking tick.
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {ticks,codeStart,codeEnd,poseAt,typingTicks,tickMs} from './patrol.mjs'

const source=await readFile('../../assets/chat-column-dark.svg','utf8')
const images=Object.fromEntries([...source.matchAll(/<image class="([^"]+)"[^>]+href="([^"]+)"/g)]
  .map(([,key,data])=>[key,data]))
const defs=source.slice(source.indexOf('<radialGradient'),source.indexOf('<style>'))
const walk=source.slice(source.indexOf('<g class="cat-walk-dir">'),source.lastIndexOf('<g clip-path="url(#walkCell)">'))
const ns='xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"'
const frames=[]
for(let i=0;i<88;i++){
  const col=i%16, row=Math.floor(i/16)
  const art=walk.replace('class="walk-poses"',`transform="translate(${-148*col} 0)"`)
    .replace('class="walk-row"',`transform="translate(0 ${-36*row})"`)
    .replace('class="walk-features"',`transform="translate(${-48*col} 0)"`)
    .replaceAll(' href=', ' xlink:href=')
  const svg=`<svg ${ns} width="222" height="222" viewBox="-74 640 148 148"><defs>${defs}</defs><g>${art}</svg>`
  const png=await sharp(Buffer.from(svg)).png().toBuffer()
  frames.push('data:image/png;base64,'+png.toString('base64'))
}
const {cos,PI}=Math
const ease=t=>(1-cos(t*PI))/2
const keys=[[22,0],[25,-2],[28,0],[31,-2],[34,0],[37,-2],[40,0],[42.8,-22,.97,1.04],
  [45.2,2,1.04,.96],[47.5,-4],[52,0],[74,0],[78,-3,.96,1.06],[82,-4,.96,1.06],
  [86.5,1,1.02,.98],[88,0],[90.8,-20,.97,1.04],[93.2,2,1.04,.96],[96,-4],[100,0]]
function action(p){
  const j=keys.findIndex(([t])=>t>p)
  const a=keys[j-1],b=keys[j], f=ease((p-a[0])/(b[0]-a[0]))
  const val=i=>(a[i]??1)*(1-f)+(b[i]??1)*f
  return `translate(0 ${784+val(1)}) scale(${val(2)} ${val(3)}) translate(0 -784)`
}
const sheet=Buffer.from(images.typing.split(',')[1],'base64')
const times=typingTicks((await sharp('../actions/typing/typing.webp',{animated:true}).metadata()).delay)
async function typeFrame(tick){
  const k=times.findLastIndex(t=>t<=tick)
  const png=await sharp(sheet).extract({left:k%11*222,top:Math.floor(k/11)*222,width:222,height:222}).png().toBuffer()
  return 'data:image/png;base64,'+png.toString('base64')
}
// --study leaves the shipped preview and both SVGs untouched.
const study=process.argv.includes('--study')
const clock=Array.from({length:ticks},(_,tick)=>({tick,duration:tick%2?50:40}))
const base=study?await (await import('../actions/patrol.mjs')).studyTimeline(frames,typeFrame,times):clock
const timeline=study?await (await import('../actions/spirit/build.mjs')).build(base,images):base
const width=680,height=230
const output=Buffer.alloc(width*height*4*timeline.length)
const stars=source.match(/<(?:path|circle) class="twinkle-[abc]"[^>]+>/g)
for(const [index,{tick:i,src,translateY,x:trackX,overlay}] of timeline.entries()){
  const p=poseAt(i), ms=i*tickMs, coding=i>=codeStart && i<codeEnd
  const left=p>=52 && p<74, walking=p<22 || left, n=left?i-288:i
  const x=trackX??(p<22?220+400*n/88:p<52?620:left?620-400*n/88:220)
  const px=p<22?126+400*p/22:p<50?526:p<74?526-400*(p-50)/24:126
  const type=p<28 || (p>=33 && p<37)
  const pose=p<45.2?'jump':p<52?'star':p<88?'stretch':p<93.2?'jump':'peace'
  const pet=p<22 || (p>=50 && p<74)?'dash':p>=74 && p<88?'sleepy':
    (p<40 && type) || p>=96?'idle':'happy'
  const f=ease((ms%1800)/900)
  if(study)assert(src && x>=220 && x<=620)
  const cat=src??(walking?frames[n]:coding?await typeFrame(i):images['c-'+pose])
  const transform=src?'translate(0 '+translateY+')':walking||coding?(left?'scale(-1 1)':''):action(p)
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
      <ellipse cx="${x-30}" cy="780" rx="145" ry="18" fill="url(#floorGlow)"/>
      ${overlay??`<g transform="translate(${px} ${742-13*f}) rotate(${11*f-5}) scale(${(p>=50 && p<74?-1:1)*(1.04-.08*f)} ${.96+.09*f})">
        <image x="-42" y="-42" width="84" height="84" xlink:href="${images['p-'+pet]}"/>
      </g>`}
      <g transform="translate(${x} 0) ${transform}">
        <image x="-74" y="${walking||coding||src?640:636}" width="148" height="148" xlink:href="${cat}"/>
      </g>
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
