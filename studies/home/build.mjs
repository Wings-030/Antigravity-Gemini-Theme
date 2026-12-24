import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {timeline} from './timeline.mjs'
import {scene,stage,width,height} from './scene.mjs'
import {duration,pose} from '../actions/spirit/motion.mjs'
import {tickMs} from '../walk-16/patrol.mjs'

const sharp=createRequire(new URL('../walk-16/package.json',import.meta.url))('sharp')
const file=name=>new URL(name,import.meta.url).pathname
const modes=process.argv.slice(2)
if(!modes.length)modes.push('dark','light')
assert(modes.every(m=>m==='dark'||m==='light'))
const clock=await timeline()
const delay=clock.map(f=>f.duration)
const rgb=(width,height)=>({width,height,channels:3})
const bytes=width*height*3

async function build(mode){
  const sky=sharp(file('../../assets/chat-'+mode+'.webp')).removeAlpha()
  const {data:bg,info}=await sky.clone().raw().toBuffer({resolveWithObject:true})
  assert(info.width===width&&info.height===height&&info.channels===3)
  const base=await sky.extract(stage).raw().toBuffer()
  const frames=Buffer.allocUnsafe(bytes*clock.length)
  const paint=f=>sharp(scene(mode,f)).ensureAlpha().raw().toBuffer()
  const first=await paint(clock[0])
  const end=await paint({...clock.at(-1),tick:duration/tickMs,spirit:pose(duration)})
  // The neutral pose was packed into two different PNG atlases. Compare
  // premultiplied colours: straight RGB exaggerates rounding at soft edges.
  for(let k=0;k<first.length;k+=4){
    const alpha=first[k+3]
    assert.equal(end[k+3],alpha,'loop silhouette')
    for(let c=0;c<3;c++)assert(Math.abs(first[k+c]-end[k+c])*alpha<=2*255,'loop colour')
  }
  for(const [i,f] of clock.entries()){
    const layer=i===0?first:await paint(f)
    const start=i*bytes
    bg.copy(frames,start)
    // Blend only the animated band. Neither the side nebulae nor the centre
    // of the launcher need to be decoded or composited per frame.
    for(let y=0;y<stage.height;y++){
      let dst=start+3*((stage.top+y)*width+stage.left)
      for(let x=0;x<stage.width;x++,dst+=3){
        const k=y*stage.width+x,alpha=layer[4*k+3]
        if(!alpha)continue
        assert(x>0 && x<stage.width-1 && y>0 && y<stage.height-1,'edge at frame '+i)
        for(let c=0;c<3;c++){
          frames[dst+c]=Math.round((base[3*k+c]*(255-alpha)+layer[4*k+c]*alpha)/255)
        }
      }
    }
    if(i%128===0)console.log(mode,i,'/',clock.length)
  }
  const raw={...rgb(width,height*clock.length),pageHeight:height}
  const name=file('home-'+mode+'.webp')
  const result=await sharp(frames,{raw,limitInputPixels:raw.width*raw.height})
    .webp({quality:86,effort:3,loop:0,delay}).toFile(name)
  const meta=await sharp(name,{animated:true,limitInputPixels:raw.width*raw.height}).metadata()
  assert.equal(meta.width,width)
  assert.equal(meta.pageHeight,height)
  assert.equal(meta.loop,0)
  assert.deepEqual(meta.delay,delay)
  console.log(name,meta.pages,'frames',result.size,'bytes')
}
for(const mode of modes)await build(mode)
