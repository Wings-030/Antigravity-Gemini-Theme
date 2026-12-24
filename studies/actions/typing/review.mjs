// Compare the two B studies, not the two legacy typing stills. Decode once
// per film so seeking honours WebP frame disposal. Keep each original delay.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {sharp} from './render.mjs'
import {turns} from './timeline.mjs'

const old=execFileSync('git',['show','f7e29e1:studies/actions/typing/typing.webp'],{maxBuffer:12*1024**2})
const w=660,h=370,cell=296
async function read(input){
  const animation=sharp(input,{animated:true})
  const {delay,pages}=await animation.metadata()
  const data=await animation.resize(cell).ensureAlpha().raw().toBuffer()
  const stride=cell*cell*4
  assert.equal(data.length,stride*pages)
  return delay.map((ms,i)=>({ms,input:data.subarray(i*stride,(i+1)*stride),
    raw:{width:cell,height:cell,channels:4},top:50}))
}
const a=await read(old),b=await read('typing.webp')
const samples=[],delay=[]
const sum=frames=>frames.reduce((n,f)=>n+f.ms,0)
async function pair(left,right,title){
  const panel=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="a"><stop stop-color="#36386c"/><stop offset="1" stop-color="#101127"/></radialGradient></defs>
    <rect width="660" height="370" fill="#101127"/>
    ${[165,495].map((x,i)=>`<g transform="translate(${x} 0)">
      <ellipse cy="200" rx="165" ry="165" fill="url(#a)"/>
      <text y="35" font-size="16" font-family="sans-serif" text-anchor="middle" letter-spacing="1.8" fill="${i?'#93efff':'#cabee7'}">${i?'AFTER':'BEFORE'}</text>
      <path d="M-144 338H144" stroke="#9e9afa" stroke-opacity=".7" stroke-width="2"/>
    </g>`).join('')}
    <path d="M330 55V335" stroke="#383658"/>
    <text x="330" y="35" font-size="13" font-family="sans-serif" text-anchor="middle" fill="#ffcbea">${title}  /  0.5×</text>
  </svg>`)
  const end=Math.max(sum(left),sum(right))
  let i=0,j=0,x=left[0].ms,y=right[0].ms
  for(let t=0;t<end;){
    const next=Math.min(x,y,end)
    samples.push(await sharp(panel).composite([{...left[i],left:17},{...right[j],left:347}]).raw().toBuffer())
    delay.push(2*(next-t)+(next===end?500:0))
    t=next
    if(t===x)x=i+1===left.length?Infinity:t+left[++i].ms
    if(t===y)y=j+1===right.length?Infinity:t+right[++j].ms
  }
}
await pair(a.slice(0,14),b.slice(0,turns[0]),'SIT')
await pair(a.slice(70),b.slice(-turns[1]),'RISE')
const name='transitions.gif'
await sharp(Buffer.concat(samples),{raw:{channels:4,width:w,height:h*samples.length,pageHeight:h}})
  .gif({delay,loop:0,dither:.1,effort:3}).toFile(name)
const check=await sharp(name,{animated:true}).metadata()
assert.equal(check.delay.reduce((a,b)=>a+b),delay.reduce((a,b)=>a+b))
console.log(name,check.pages,'frames',delay.reduce((a,b)=>a+b),'ms')
