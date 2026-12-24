// Package the approved six-scene timing into self-contained composer SVGs.
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {copyFile,readFile,writeFile} from 'node:fs/promises'
import {timeline} from '../home/timeline.mjs'
import {duration} from '../actions/spirit/motion.mjs'
import {tickMs} from './patrol.mjs'
import {source} from './source.mjs'

const file=name=>new URL(name,import.meta.url)
const clock=await timeline()
const delay=clock.map(f=>f.duration)
const still=clock.findIndex(f=>f.tick*tickMs>=6200)
const at=i=>(100*clock[i].tick*tickMs/duration).toFixed(6)+'%'
const translate=(x,y)=>`translate(${x.toFixed(3)}px,${y.toFixed(3)}px)`

// Each position holds until the next cel. Without animation, the same layers
// display a seated pose from the typing scene at the centre of the rail.
function motion(name,values,rest=values[still]){
  const keys=values.map((v,i)=>i&&values[i-1]===v?'':`  ${at(i)} { transform: ${v}; }\n`).join('')
  return `.${name} { transform: ${rest}; animation: ${name} ${duration}ms steps(1,end) infinite; }
@keyframes ${name} {
${keys}}`
}

async function strip(name,w,h,columns,tiles,indices,positions,rest){
  const rows=Math.ceil(tiles.length/columns)
  const tw=w*1.5,th=h*1.5
  const layers=tiles.map((input,i)=>({input,left:i%columns*tw,top:Math.floor(i/columns)*th}))
  const create={width:tw*columns,height:th*rows,channels:4,background:'#00000000'}
  const atlas=await sharp({create}).composite(layers).webp({quality:94,alphaQuality:100}).toBuffer()
  const offsets=indices.map(i=>translate(-w*(i%columns),-h*Math.floor(i/columns)))
  return {
    clip:`<clipPath id="${name}Cell"><rect width="${w}" height="${h}"/></clipPath>`,
    style:motion(name,positions,rest)+'\n'+motion(name+'Frames',offsets),
    layer:`<g class="${name}"><g clip-path="url(#${name}Cell)">
    <image class="${name}Frames" width="${w*columns}" height="${h*rows}" href="data:image/webp;base64,${atlas.toString('base64')}"/>
  </g></g>`
  }
}

const poses=new Map()
const catIndices=clock.map(({src})=>{
  if(!poses.has(src))poses.set(src,poses.size)
  return poses.get(src)
})
const cat=await strip('cat',148,148,18,
  [...poses.keys()].map(src=>Buffer.from(src.split(',')[1],'base64')),catIndices,
  clock.map(f=>translate(f.x-74,640+f.translateY)),translate(366,640))

// The transparent spirit reel includes its crown, hearts, bubbles and trail.
const reel=sharp(file('../actions/spirit/spirit.webp').pathname,{animated:true})
assert.deepEqual((await reel.metadata()).delay,delay)
const pixels=await reel.resize(198,258).ensureAlpha().raw().toBuffer()
const stride=198*258*4
assert.equal(pixels.length,stride*clock.length)
const tiles=[]
for(let i=0;i<clock.length;i++){
  const raw={width:198,height:258,channels:4}
  tiles.push(await sharp(pixels.subarray(i*stride,(i+1)*stride),{raw}).png().toBuffer())
}
const spirit=await strip('spirit',132,172,23,tiles,clock.map((_,i)=>i),
  clock.map(f=>translate(f.spirit.x-66,614)),translate(278,614))
const glow=motion('glow',clock.map(f=>translate(f.x-30,0)),translate(410,0))

const gradients=source.slice(0,source.indexOf('<clipPath'))
const stars=source.match(/<(?:path|circle) class="twinkle-[abc]"[^>]+>/g).join('\n  ')
function palette(text,mode){
  return mode==='dark'?text:text.replaceAll('#9B8CFF','#A78BFA').replaceAll('#38BDF8','#93C5FD')
    .replaceAll('#7DD3FC','#818CF8').replaceAll('#FDE047','#E5B869')
    .replace('stop-opacity="0.28"','stop-opacity="0.18"').replaceAll('stop-opacity="0.38"','stop-opacity="0.30"')
}
const assets=async mode=>`${palette(gradients,mode)}${cat.clip}
    ${spirit.clip}
    <style>
${cat.style}
${spirit.style}
${glow}
.twinkle-a { animation: twinkle 2.7s ease-in-out infinite; }
.twinkle-b { animation: twinkle 3.6s ease-in-out -.8s infinite; }
.twinkle-c { animation: twinkle 2.4s ease-in-out -1.5s infinite; }
@keyframes twinkle { 0%,100% {opacity:.35} 50% {opacity:1} }
@media (prefers-reduced-motion: reduce) {
  .cat,.catFrames,.spirit,.spiritFrames,.glow,.twinkle-a,.twinkle-b,.twinkle-c { animation:none }
}
    </style>
  </defs>
  ${palette(stars,mode)}
  <rect x="70" y="784" width="700" height="2" rx="1" fill="url(#stardustLine)"/>
  <ellipse class="glow" cx="0" cy="780" rx="145" ry="18" fill="url(#floorGlow)"/>
  ${spirit.layer}
  ${cat.layer}
</svg>
`

async function promote(src,dst){
  const data=await readFile(file(src))
  const meta=await sharp(data,{animated:true,limitInputPixels:1344*756*clock.length}).metadata()
  assert.equal(meta.loop,0)
  assert.deepEqual(meta.delay,delay,src)
  await copyFile(file(src),file(dst))
}
for(const mode of ['dark','light']){
  const svg=await assets(mode)
  await writeFile(file('../../assets/chat-column-'+mode+'.svg'),svg)
  await promote('../home/home-'+mode+'.webp','../../assets/home-'+mode+'.webp')
  await promote('../home/preview-'+mode+'.gif','../../previews/gemini-starlight-'+mode+'.gif')
  console.log(mode,svg.length,'bytes')
}
await promote('../actions/patrol.gif','../../previews/chibi-pet-showcase.gif')
console.log(poses.size,'cat poses,',clock.length,'samples,',duration,'ms')
