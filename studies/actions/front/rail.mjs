// Replay the packed tiles at 1:1, using the same offsets as the later SVG.
import {sharp} from './rig.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'

export async function rail(dir){
  process.chdir(fileURLToPath(dir))
  const {columns,cell,frames}=JSON.parse(await readFile('frames.json'))
  const tiles=await readFile('sequence.png')
  const width=366,height=232
  const surface=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="366" height="232" fill="#0b0e1d"/>
    <rect x="13" y="188" width="340" height="68" rx="13" fill="#171a35" stroke="#a29cfb"/>
    <path d="M33 203v17" stroke="#c5bdff" stroke-width="1.5"/>
    <circle cx="327" cy="211" r="12" fill="#ac9dfb"/>
    <path d="M327 217v-12m-5 5 5-5 5 5" stroke="#161728" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </svg>`)
  const samples=[]
  for(const [i,{translateY}] of frames.entries()){
    const input=await sharp(tiles).extract({left:i%columns*444,top:Math.floor(i/columns)*444,width:444,height:444}).resize(cell).png().toBuffer()
    const shadow=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="366" height="232">
      <ellipse cx="183" cy="188" rx="${48+translateY*.62}" ry="3" opacity="${.32+translateY*.006}" fill="#9583ee"/>
    </svg>`)
    samples.push(await sharp(surface).composite([{input:shadow},{input,left:109,top:44+translateY}]).raw().toBuffer())
  }
  const delay=frames.map(f=>f.ms)
  await sharp(Buffer.concat(samples),{raw:{width,height:height*frames.length,pageHeight:height,channels:4}})
   .gif({delay,loop:0,dither:.15,effort:4}).toFile('rail.gif')
  const metadata=await sharp('rail.gif',{animated:true}).metadata()
  assert.deepEqual(metadata.delay,delay)
  console.log('rail.gif',metadata.pages,'frames')
}
