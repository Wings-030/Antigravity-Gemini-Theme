// Keep the approved 16 poses and their small facial changes in separate strips.
// Each of the two walking scenes is 88 ticks long (18 s × 22% / 45 ms).
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import sharp from 'sharp'
import {faceLayer,calmExpression,count} from './expression.mjs'
import {frameMs} from './motion.mjs'

const atlas=await readFile('walk-calm.png')
const columns=16, rows=count/columns, ticks=18000*.22/frameMs
assert.equal(ticks,88)
const state=i=>JSON.stringify(calmExpression(i))
assert.equal(new Set(Array.from({length:ticks},(_,i)=>state(i))).size,7)
for(let i=ticks;i<count;i++) assert.equal(state(i),state(0))

const body=[], face=[]
for(let i=0;i<count;i++){
  const col=i%columns, row=Math.floor(i/columns)
  if(row===0){
    const tile=await sharp(atlas).extract({left:col%4*444,top:Math.floor(col/4)*444,width:444,height:444})
      .resize(222).png().toBuffer()
    body.push({input:tile,left:222*col,top:0})
  }
  const patch=await faceLayer(i)
  if(!patch) continue
  const crop={left:58*3,top:30*3,width:48*3,height:36*3}
  const box=(await sharp(patch).trim({threshold:1}).toBuffer({resolveWithObject:true})).info
  const x=-box.trimOffsetLeft,y=-box.trimOffsetTop
  assert(x>=crop.left && y>=crop.top && x+box.width<=crop.left+crop.width && y+box.height<=crop.top+crop.height,
    'Facial drawing clipped on frame '+i)
  face.push({input:await sharp(patch).extract(crop).png().toBuffer(),left:col*crop.width,top:row*crop.height})
}
async function strip(width,height,layers){
  const png=await sharp({create:{width,height,channels:4,background:'#00000000'}})
    .composite(layers).png({palette:true,colours:256,dither:.3,effort:6}).toBuffer()
  return 'data:image/png;base64,'+png.toString('base64')
}
const images={
  'walk-poses':await strip(222*columns,222,body),
  'walk-features':await strip(144*columns,108*rows,face)
}
for(const mode of ['dark','light']){
  const file='../../assets/chat-column-'+mode+'.svg'
  let svg=await readFile(file,'utf8')
  for(const [id,src] of Object.entries(images)){
    const pattern=new RegExp('(<image class="'+id+'"[^>]+href=")[^"]*(")')
    assert(pattern.test(svg),'Missing strip '+id)
    svg=svg.replace(pattern,'$1'+src+'$2')
  }
  await writeFile(file,svg)
  console.log(mode,svg.length,'bytes')
}
