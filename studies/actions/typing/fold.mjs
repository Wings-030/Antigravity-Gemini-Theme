// The knees carry the upper drawing. Place each shoe by its actual rotated
// silhouette, then solve the shin from the knee to that ankle.
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const sharp=createRequire(new URL('../../walk-16/package.json',import.meta.url))('sharp')
const model=await readFile(new URL('../../walk-16/model.png',import.meta.url))
const alpha=await sharp(model).extractChannel(3).raw().toBuffer()
const {PI,sin,cos,atan2,hypot,sqrt}=Math
const rad=PI/180
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const legs=[
  {k:522,a:511,min:410,max:650,seam:'M410 1112H467Q486 1138 539 1128L561 1140H650'},
  {k:207,a:199,min:100,max:330,seam:'M100 1112H155Q185 1145 225 1130L249 1140H330'}
]
for(const leg of legs){
  leg.edge=[]
  for(let x=leg.min;x<leg.max;x++){
    for(const dir of [1,-1]){
      for(let y=dir>0?1143:1253;y>=1143&&y<1254;y+=dir){
        if(alpha[y*1254+x]>=128){
          leg.edge.push([x+.5-leg.a,y+.5-1145])
          break
        }
      }
    }
  }
}
function piece(id,path,transform){
  return `<clipPath id="${id}"><path d="${path}Z"/></clipPath>
    <g transform="${transform}"><use clip-path="url(#${id})" xlink:href="#parts"/></g>`
}
function shin(side,x,y,pitch,scale,lift){
  const {k,a,min,max,seam,edge}=legs[side]
  const depth=scale*Math.max(...edge.map(([u,v])=>u*sin(pitch*rad)+v*cos(pitch*rad)))
  const ay=144.22-depth-lift
  const dy=ay-y
  const ax=x-sqrt(Math.max(0,24**2-dy**2))
  const angle=atan2(x-ax,dy)/rad
  const shoe=piece('shoe'+side,seam+'V1254H'+min,
    `translate(${ax} ${ay}) rotate(${pitch}) scale(${scale}) translate(${-a} -1145)`)
  const sock=`M${min} 949H${k-35}A35 35 0 0 1 ${k+35} 949H${max}V1140L${k+8} 1151L${k-57} 1140V1112H${min}`
  const calf=piece('shin'+side,sock,
    `translate(${x} ${y}) rotate(${angle+atan2(a-k,195)/rad}) scale(.119 ${hypot(ax-x,dy)/hypot(a-k,195)}) translate(${-k} -950)`)
  return shoe+calf
}
// Cut just below the two kneecaps, keeping fingers, garter and skirt intact.
const top='M0 0H1254V970H989L914 1017Q891 1034 851 1017L827 1010Q758 1046 672 1020L655 995L566 994L465 967L392 929L365 902L350 873L224 846H0Z'
// The walk cel has longer coat tails than the crouch. Fold them behind
// the thighs over several beats, with different timing on the way up.
function ribbons(t,rising,calm){
  const tuck=ease(t/(rising ? .53 : .43))
  if(tuck===1)return ''
  const tx=76-6*t,ty=102+10*t
  const art=(side,path,x,y,angle)=>`<clipPath id="${side}"><path d="${path}"/></clipPath>
    <g transform="translate(${x} ${y}) rotate(${angle}) scale(${.093*(1-tuck*.85)} ${.093*(1-tuck*.84)})">
    <g clip-path="url(#${side})"><use xlink:href="#coat" x="-260" y="-814"/></g></g>`
  return `<defs><image id="coat" width="1254" height="1254" xlink:href="data:image/png;base64,${calm}"/></defs>`+
    `<g transform="translate(${tx} ${ty})">`+
    art('stream','M507 61L344 131Q178 140 100 272L85 339L40 390L103 439H319L526 94Z',
      -39+35*tuck,-14+14*tuck,10-15*tuck)+
    art('tie','M690 85L774 144L850 185L916 204L941 412L822 435L789 276L800 232Q770 165 690 110Z',
      -42+44*tuck,-23+23*tuck,10+16*tuck)+'</g>'
}
export function foldArt({fold:t,press=0,lean=0,lag=0,rising=false},squat,calm){
  const near=ease((t-(rising ? .16 : 0))/.84)
  const far=ease((t-(rising?0:.16))/.84)
  const x=86-10*t+press
  const y=113+22*t
  const angle=lean*rad
  const foot=(side,f,dx,dy)=>shin(side,x+dx*cos(angle)-dy*sin(angle),y+dy*cos(angle)+dx*sin(angle),
    f*120,.115-.018*f,side===Number(!rising)?1.75*sin(f*PI):0)
  // As the skirt settles, the plume curves in behind it.
  const curl=ease((t-.55)/.45)
  const tail=piece('plume','M710 910H1200V1170H710',
    `translate(${x-12+curl*1.5} ${y-5}) rotate(${-10+13*t+lag+curl*8}) scale(${.134-.031*curl}) translate(-1140 -1026)`)
  const torso=`<clipPath id="top"><path d="${top}"/></clipPath>
    <g transform="translate(${x} ${y}) rotate(${lean}) scale(.097) translate(-788 -956)">
      <image width="1254" height="1254" xlink:href="${squat}" clip-path="url(#top)"/>
    </g>`
  return `<defs><image id="parts" width="1254" height="1254" xlink:href="data:image/png;base64,${model.toString('base64')}"/></defs>`+
    tail+ribbons(t,rising,calm)+foot(0,far,12,-2.4)+foot(1,near,0,0)+torso
}
