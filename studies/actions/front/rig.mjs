import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
export const sharp=createRequire(new URL('../../walk-16/package.json',import.meta.url))('sharp')
const art=file=>new URL(file,import.meta.url)
const raw={width:1254,height:1254,channels:4}
const src=async f=>readFile(art(f),'base64')
const image=s=>`<image width="1254" height="1254" xlink:href="data:image/png;base64,${s}"/>`
const body=await sharp(art('art/drape.png').pathname).raw().toBuffer()
const legs=await sharp(art('art/limbs.png').pathname).raw().toBuffer()
// Discard translucent matte noise surrounding the painted limb silhouettes.
for(let i=3;i<legs.length;i+=4)legs[i]=Math.max(0,Math.round((legs[i]-42)*255/213))
export const model=image(await sharp(legs,{raw}).png().toBuffer().then(b=>b.toString('base64')))
const faces=image(await src('art/expressions.png'))
const gem=image(await src('../celebrate/art/front.png'))
const tail=image(await src('../../walk-16/model.png'))
const {PI,sin,cos,atan2,hypot}=Math
const rad=PI/180, smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const g=(tx,s)=>`<g transform="${tx}">${s}</g>`
const clip=(id,d,s)=>`<clipPath id="${id}"><path d="${d}Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`
const use=id=>`<use xlink:href="#${id}"/>`
const at=(x,y,a,s,u,v,sy=s)=>`translate(${x} ${y}) rotate(${a}) scale(${s} ${sy}) translate(${-u} ${-v})`
// Keep the roots fixed under the jaw. The side locks trail the head more
// near the tips, then blend into the dress where they overlap the skirt.
async function drape({flow=0,hem=0,ear=0,face,lean=0}){
  const source=expressions[face]??body
  const data=Buffer.from(source)
  const {width,height}=raw
  for(let y=48;y<height;y++){
    const high=smooth((400-y)/204)
    const low=smooth((y-836)/170)
    const lock=smooth((y-563)/459)
    const overlap=smooth((y-814)/216)
    // Let the lengths hang towards gravity when the head tilts.
    const sway=lean*rad*(y-563)
    for(let x=1;x<width-1;x++){
      const side=x<650?-1:1
      const dist=Math.abs(x-650)
      const tip=smooth((160-Math.abs(x-(side<0?355:905)))/105)
      const skirt=smooth((dist-38)/312)
      // A longer free section falls beyond the right edge of the skirt.
      const edge=side>0?977:266
      const free=smooth((side*(x-edge)-24)/98)
      const hair=lock*smooth((dist-146)/122)*(1-overlap*(1-free))
      const dx=hair*(sway-side*flow*29+flow*5)
      const dy=ear*tip*high*side*32+flow*hair*(1+side*.16)*49+hem*skirt*low*40*(1-free)
      if(dx===0 && dy===0)continue
      const sx=x-dx,sy=y-dy
      const to=(y*width+x)*4
      if(sx<0||sx>=width-1||sy<0||sy>=height-1){data[to+3]=0;continue}
      const u=sx%1,v=sy%1
      const a=(Math.floor(sy)*width+Math.floor(sx))*4,b=a+width*4
      for(let c=0;c<4;c++){
        const top=source[a+c]*(1-u)+source[a+4+c]*u
        const bottom=source[b+c]*(1-u)+source[b+4+c]*u
        data[to+c]=Math.round(top*(1-v)+bottom*v)
      }
    }
  }
  return image((await sharp(data,{raw}).png().toBuffer()).toString('base64'))
}
const features='M435 473L500 406L565 410L650 469L738 407L810 406L856 477L796 549L711 562L700 617H604L591 559L495 550'
// Register the eye and mouth cels once. Feather the cheek edges so the
// blush on the base painting continues under each changing expression.
const expressions={}
for(const face of ['star','wink','squeeze','blink','yawn']){
  const x=face==='squeeze'||face==='yawn'?627:0
  const y=face==='blink'||face==='yawn'?627:0
  const star=face==='star'
  const cel=star?g(at(650,493,0,1.21,648,390,1.19),gem)
    :g(at(650,492,0,.687,330+x,354+y,.675),faces)
  const svg=content=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1254" height="1254">${content}</svg>`)
  const cut=star?features.replace('H604','H665L652 595L638 617H604'):features
  const mask=await sharp(svg(`<path d="${cut}Z" fill="white"/>`)).blur(5).png().toBuffer()
  const paint=await sharp(svg(cel)).composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
  expressions[face]=await sharp(body,{raw}).composite([{input:paint}]).raw().toBuffer()
}
// The front of the knee travels out as the leg folds in depth. Foreshorten
// thigh and shin separately, maintaining overlap at the kneecap.
export function leg(side,p){
  const left=side<0, id=left?'L':'R'
  const {y,load=0,tuck=0,kick=0}=p
  const t=left?tuck:kick
  const footX=p.foot?.x ?? 74+side*(7+15*t)
  const footY=144.53-(p.foot?.lift ?? 0)-(p.air?93-y:0)-t*19
  const footAngle=-side*t*19
  const hipX=74+side*6
  const kneeX=hipX+side*(1+load*6+t*2)
  const kneeY=y+18.5-load*5-t*6
  const x=left?404:853
  const min=left?325:808,max=left?444:931
  const s=.114
  const ankleX=footX+sin(footAngle*rad)*11.5
  const ankleY=footY-cos(footAngle*rad)*11.5
  const dx=ankleX-kneeX,dy=ankleY-kneeY
  const limb=use('limbs')
  const shoe=g(at(footX,footY,footAngle,s,x,492),clip(id+'shoe',`M${min} 384H${max}V505H${min}`,limb))
  const lower=g(at(kneeX,kneeY,-atan2(dx,dy)/rad,s,x,197,hypot(dx,dy)/194),
    clip(id+'calf',`M${min} 197H${x-32}a32 32 0 0 1 64 0H${max}V396H${min}`,limb))
  const upper=g(at(kneeX,kneeY,-atan2(kneeX-hipX,kneeY-y)/rad,s,x,197,hypot(kneeX-hipX,kneeY-y)/155),
    clip(id+'thigh',`M${min} 20H${max}V198H${x+32}a32 32 0 0 1 -64 0H${min}`,limb))
  return shoe+lower+upper
}
export function sleeve(side,angle,hand){
  const left=side<0, id=left?'left':'right'
  const fist=hand!=='open'
  const x=fist?(left?783:1080):(left?188:478)
  const wrist=fist?(left?765:1092):(left?149:506)
  const cut=hand==='peace'?851:1001
  if(left && hand==='fist' && angle>145){
    // Bend the elbow in front of the cheek, with a foreshortened forearm.
    const bend=smooth((angle-145)/35)
    const a=145-31*bend, b=angle+19*bend
    const upper=g(at(546,718,a,1.09,x,578),
      clip('upper','M670 519H900V706H670',use('limbs')))
    const lower=g(at(546-114*sin(a*rad),718+114*cos(a*rad),b,1.09,x,683,1.09-.41*bend),
      clip('lower','M642 665H920V1001H642',use('limbs')))
    return upper+lower
  }
  const skin=clip(id+'arm',`M${x-142} 519h284V${cut}H${x-142}`,use('limbs'))
  const v=hand==='peace'?g(at(wrist,842,158,.95,452,1200),clip('peace','M380 1013H535V1224H380',use('limbs'))):''
  return g(at(650+side*104,718,-side*angle,1.09,x,578),skin+v)
}
const palms=[
  'M170 199Q195 188 208 213Q178 275 245 316L240 324L207 324Q185 380 100 402Q51 398 45 353L42 298L114 253L133 227Z',
  'M305 213Q329 189 348 203L367 240L430 291L435 378L394 414L298 367L284 327L254 324Q251 306 309 272Z'
]
function offer(p){
  const pose=g('translate(-400 -320)',use('gem'))
  const drop=smooth(-p.offer/44)
  const hands=palms.map((d,i)=>{
    const s=i?1:-1
    // The elbows move forward from the backswing before the wrists turn up.
    const arm=i?478:188
    const elbow=drop>.1?g(at(650+s*104,718,-s*drop*8,1.08,arm,540,.85+1.3*drop),
      clip('elbow'+i,`M${arm-100} 528h200V606h-200`,use('limbs'))):''
    return elbow+g(at(650+s*(99+16*drop),704+135*drop,s*p.offer,1.28,i?328:170,218),
      clip('palm'+i,d,pose))
  }).join('')
  const size=p.light
  const star=g(at(650,747-p.offer*2.2+120*drop,0,size*1.27,249,248),
    clip('crystal','M161 248Q229 234 249 162Q271 231 337 248Q270 263 249 328Q227 264 161 248',pose))
  return hands+`<circle fill="url(#glow)" opacity="${size}" cx="650" cy="${747-p.offer*2.2+120*drop}" r="164"/>`+star
}
function sparks(t,rise){
  if(!t)return ''
  let out=''
  for(let i=0;i<18;i++){
    const q=(t-.018*(i%7))/.86
    if(q<0||q>1)continue
    const a=i*2.4
    const x=74+cos(a)*(45+q*25),y=67-rise+sin(a)*(34+q*24)-8*q
    const s=(1.7+i%3)*sin(q*PI)**2
    out+=g(`translate(${x} ${y}) scale(${s})`,`<path fill="${['#ffe797','#91f6ff','#ffcbfa'][i%3]}" d="M0 -1Q.1 -.09 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.1 0 -1Z"/>`)
  }
  return out
}
export async function render(p){
  const {y,air=false,lean=0,tailAngle=0,left=10,right=10,lHand='open',rHand='open'}=p
  const arms=p.offer==null?sleeve(-1,left,lHand)+sleeve(1,right,rHand):offer(p)
  const torso=g(at(74,y,lean,.09,650,980),await drape(p)+arms)
  const plume=g(at(69,y+4,tailAngle,.134,1140,1026),clip('tail','M710 910H1200V1170H710',tail))
  const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="888" height="1152" viewBox="0 -44 148 192">
    <defs><g id="limbs">${model}</g><g id="gem">${gem}</g>
    <radialGradient id="glow"><stop stop-color="#fffce7"/><stop offset=".52" stop-color="#ffadb1" stop-opacity=".45"/><stop offset="1" stop-color="#ff96fd" stop-opacity="0"/></radialGradient></defs>
    ${plume+leg(-1,p)+leg(1,p)+torso+sparks(p.spark,air?93-y:0)}</svg>`)
  return {svg,y,air}
}
