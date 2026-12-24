// Isolate the last stride and foot plant. The track moves only while walking.
import assert from 'node:assert/strict'
import {sharp,paint,stop} from './render.mjs'
import {stride} from '../../walk-16/motion.mjs'
import {duration} from './timeline.mjs'

const width=352,height=178
const frames=[],delay=[]
const rail=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="352" height="178">
<rect width="352" height="178" fill="#0b0e1d"/>
<rect x="12" y="156" width="328" height="52" rx="12" fill="#171831" stroke="#9b8cff"/>
<path d="M22 156H330" stroke="#dab9ff" stroke-width="1.3"/>
</svg>`)
async function add(input,x,ms){
  const sprite=await sharp(input).resize(148).png().toBuffer()
  frames.push(await sharp(rail).composite([{input:sprite,left:Math.round(x-74),top:12}]).raw().toBuffer())
  delay.push(ms)
}
const walk='../../walk-16/walk-calm.png'
const step=stride/16
// Decrease cadence near the stop. The loaded far ankle is 4.55 units
// ahead in pose 11, then 5 ahead at the start of the gather.
for(let i=0;i<28;i++){
  const k=i%16
  const tile=await sharp(walk).extract({left:k%4*444,top:Math.floor(k/4)*444,width:444,height:444}).png().toBuffer()
  await add(tile,226-(27-i)*step,i<24?(i%2?50:40):[50,60,70,90][i-24])
}
for(let i=0;i<22;i++){
  let input=await sharp('sequence.png').extract({left:i%9*444,top:Math.floor(i/9)*444,width:444,height:444}).png().toBuffer()
  if(i<3){
    const p=stop([0,.04,.02][i],[1,.68,.29][i])
    p.stop.near=[-72,-60,-50][i]
    p.stop.far=[46,37,28][i]
    input=await paint(p)
  }
  await add(input,226+5*[0,.32,.71,1][Math.min(3,i)],i===21?650:duration[i])
}
await sharp(Buffer.concat(frames),{raw:{channels:4,width,height:height*frames.length,pageHeight:height}})
 .gif({delay,loop:0,dither:.2,effort:3}).toFile('approach.gif')
const meta=await sharp('approach.gif',{animated:true}).metadata()
assert.deepEqual(meta.delay,delay)
console.log('approach.gif',meta.pages,'frames')
