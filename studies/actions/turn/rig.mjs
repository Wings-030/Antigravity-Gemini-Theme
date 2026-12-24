import {readFile} from 'node:fs/promises'
import {sharp,model as limbs,leg as frontLeg,sleeve} from '../front/rig.mjs'
import {blinking} from './motion.mjs'
import {part,leg,soles,modelDefs} from '../../walk-16/motion.mjs'

const file=name=>new URL(name,import.meta.url)
const source=async name=>readFile(file(name),'base64')
const model=await source('../../walk-16/model.png')
const depth=soles(await sharp(Buffer.from(model,'base64')).extractChannel(3).raw().toBuffer())
export function depths(dir){return dir===1?depth:depth.toReversed()}

const group=(tx,s)=>`<g transform="${tx}">${s}</g>`
const image=(data,w=1254)=>`<image width="${w}" height="${w}" xlink:href="data:image/png;base64,${data}"/>`
const left=image(await source('art/left.png'))
const blink=image(await source('art/blink.png'))
const right=image(await source('../../walk-16/calm.png'))
const front=image(await source('../front/art/drape.png'))
const angles=await Promise.all([0,887].map(async x=>{
  const data=await sharp(file('art/angles.png').pathname)
    .extract({left:x,top:0,width:887,height:887}).png().toBuffer()
  return image(data.toString('base64'),887)
}))
const at=(x,y,a,s,u,v)=>`translate(${x} ${y}) rotate(${a}) scale(${s}) translate(${-u} ${-v})`

// Limb poses use forward coordinates. Keep the actual paintings of the
// face, shoulders, costume and hair in screen space at every angle.
function side(p,dir){
  const returning=dir<0
  const body=returning?(blinking(p.walk)?blink:left):right
  const depth=depths(dir)
  const feet=p.feet.map(({x,lift,pitch},s)=>[x-p.d-5,144.2-depth[s](pitch)-lift,pitch])
  const limbsAt=s=>{
    const i=((p.walk??0)+(s?0:8))%16
    return leg(i,s,p.y,depth,{feet,flex:p.flex},returning?1-s:s)
  }
  const joint=(x,y,a,art)=>group(`translate(${p.hip} ${p.y}) rotate(${p.lean})`,
    part(art,x,y,art==='leftArm'?1049:969,art==='leftArm'?190:514,
      art==='leftArm'?.113:.121,a-p.lean))
  const back=joint(5.2,-25.3,p.far,'rightArm')+group('translate(5 0)',limbsAt(0)+limbsAt(1))
  const arm=joint(returning?-5.2:-6.6,returning?-24:-24.65,p.near,'leftArm')
  const torso=group(at(returning?148-p.hip:p.hip,p.y,dir*p.lean,returning?'.089 .093':.093,returning?390:831,965),body)
  const orient=s=>returning?group('translate(148 0) scale(-1 1)',s):s
  return orient(back)+torso+orient(arm)
}

function pivot(p,dir){
  const angle=p.view==='angle'
  const left=dir<0
  const x=left?148-p.hip:p.hip
  const legs=p.feet.map(({x,lift},i)=>{
    const foot={x:left?148-x+p.d:x-p.d,lift}
    return frontLeg((i?-1:1)*dir,{foot,y:p.y,load:(p.y-93)/16})
  }).join('')
  // Register each shoulder to the painted socket, independently of gaze.
  const [u,v,scale,a,b]=!angle?[650,980,.09,546,754]:
    left?[390,695,.128,331,450]:[553,695,.128,499,608]
  const arms=[-1,1].map(s=>group(at(s<0?a:b,angle?513:718,0,.09/scale,650+s*104,718),
    sleeve(s,p.spread+dir*s*(p.fist?10:angle?6:0),p.fist?'fist':'open'))).join('')
  const paint=angle?angles[Number(!left)]:front
  return legs+group(at(x,p.y,dir*p.lean,scale,u,v),paint+arms)
}

export async function draw(p,dir){
  // Sweep the tail behind the hips, foreshortening as it points away.
  const reach=dir*(p.tail??1)
  const x=74+dir*(p.hip-74)
  const tail=group(`translate(${x-5*reach} ${p.y+4}) scale(${reach} 1)`,
    part('tail',0,0,1140,1026,p.view==='side'?.146:.134,p.tailAngle??-10))
  const profile=p.view==='side'
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="888" height="888" viewBox="0 0 148 148">
    ${modelDefs(model)}${profile?'':'<defs><g id="limbs">'+limbs+'</g></defs>'}
    ${tail}${profile?side(p,dir):pivot(p,dir)}</svg>`
  return sharp(Buffer.from(svg)).resize(444).png().toBuffer()
}
