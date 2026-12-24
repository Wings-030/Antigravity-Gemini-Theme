import assert from 'node:assert/strict'
import {paint,sharp} from './render.mjs'
import {sequence,duration,loop,start,columns} from './timeline.mjs'

const dim=444, side=148
const rgba=(width,height=width)=>({width,height,channels:4})
const old=await Promise.all([1,2].map(i=>sharp('art/legacy-'+i+'.png').resize(296).png().toBuffer()))
const frames=[],tiny=[],compare=[],tiles=[]
const panel=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="680" height="370">
<defs><radialGradient id="glow"><stop stop-color="#363567"/><stop offset="1" stop-color="#0b0e1d"/></radialGradient>
<linearGradient id="edge"><stop stop-color="#0b0e1d"/><stop offset=".5" stop-color="#b39aff"/><stop offset="1" stop-color="#0b0e1d"/></linearGradient></defs>
<rect width="680" height="370" fill="#0b0e1d"/>
${[170,510].map((x,i)=>`<g transform="translate(${x},0)">
<ellipse cy="200" rx="167" ry="163" fill="url(#glow)"/>
<path stroke="url(#edge)" stroke-width="2" d="M-155 339H155"/>
<text y="39" text-anchor="middle" fill="${i?'#87e7ff':'#bdbadc'}" font-family="sans-serif" font-size="16" letter-spacing="2" font-weight="bold">${i?'B  /  NEW':'v1.0.3'}</text>
<path fill="#ffdb93" d="M-94 24q0 8 8 8q-8 0-8 8q0-8-8-8q8 0 8-8 M94 24q0 8 8 8q-8 0-8 8q0-8-8-8q8 0 8-8"/>
</g>`).join('')}<path stroke="#282d51" d="M340 30V340"/></svg>`)
let elapsed=0
const baselines=[]
for(const [i,p] of sequence.entries()){
  const input=await paint(p)
  const raw=await sharp(input).ensureAlpha().raw().toBuffer()
  const alpha=await sharp(input).extractChannel(3).raw().toBuffer()
  const base=Math.floor(alpha.findLastIndex(v=>v>=128)/dim)
  baselines.push(base)
  assert(base<dim-1&&alpha.findIndex(v=>v>=128)>dim,'vertical clipping '+i)
  for(let y=0;y<dim;y++)assert(alpha[y*dim]<128&&alpha[y*dim+dim-1]<128,'horizontal clipping '+i)
  frames.push(raw)
  tiny.push(await sharp(input).resize(side).raw().toBuffer())
  tiles.push({input,left:(i%columns)*dim,top:Math.floor(i/columns)*dim})
  const ms=elapsed%3240,oldFrame=ms<1080||(ms>=1980&&ms<2700)?0:1
  compare.push(await sharp(panel).composite([
    {input:old[oldFrame],left:22,top:43-Math.round(2-2*Math.cos(ms*Math.PI/540))},
    {input:await sharp(input).resize(296).png().toBuffer(),left:362,top:51}
  ]).raw().toBuffer())
  elapsed+=duration[i]
}
console.log('Contact',baselines.join(','))
assert.equal(new Set(tiny.slice(start,start+16).map(f=>f.toString('base64'))).size,16)
assert.equal(sequence.length,duration.length)
assert.equal(sequence.length%columns,0)
assert(baselines.every(y=>Math.abs(y-432)<=1),'contact drift')
const atlas=sharp({create:{...rgba(columns*dim,sequence.length/columns*dim),background:'#00000000'}})
await atlas.composite(tiles).png().toFile('sequence.png')
async function animate(name,samples,w,h,delay){
  const stack=sharp(Buffer.concat(samples),{raw:{...rgba(w,h*samples.length),pageHeight:h}})
  const settings={delay,loop:0}
  if(name.endsWith('.gif'))await stack.gif({...settings,effort:2,dither:.2}).toFile(name)
  else await stack.webp({...settings,quality:95,alphaQuality:100,effort:4}).toFile(name)
  const m=await sharp(name,{animated:true}).metadata()
  assert.deepEqual([m.width,m.pageHeight,m.loop],[w,h,0])
  assert.equal(m.delay.reduce((a,b)=>a+b),delay.reduce((a,b)=>a+b))
  assert.equal(m.pages,samples.length)
  console.log(name,m.pages,'frames',m.delay.reduce((a,b)=>a+b),'ms')
}
await animate('typing.webp',frames,dim,dim,duration)
await animate('actual.webp',tiny,side,side,duration)
await animate('keys.webp',frames.slice(start,start+loop.length),dim,dim,loop.map(()=>80))
await animate('compare.gif',compare,680,370,duration)
