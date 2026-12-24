import {drape} from './drape.mjs'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {part,leg,modelDefs,soles} from '../../walk-16/motion.mjs'

export const sharp=createRequire(new URL('../../walk-16/package.json',import.meta.url))('sharp')
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const walk='../../walk-16/'
const png=async name=>readFile(name+'.png','base64')
const model=await png(walk+'model')
const atlas=modelDefs(model)
const depth=soles(await sharp(walk+'model.png').extractChannel(3).raw().toBuffer())
const image=data=>`<image width="1254" height="1254" xlink:href="data:image/png;base64,${data}"/>`
const calm=image(await png(walk+'calm')), happy=image(await png(walk+'joy'))
const apex=image(await png('art/apex'))
const {PI,sin,cos}=Math, rad=PI/180
const group=(tx,art)=>`<g transform="${tx}">${art}</g>`
const clip=(id,path,art)=>`<clipPath id="${id}"><path d="${path}"/></clipPath><g clip-path="url(#${id})">${art}</g>`
// Traced in a window of the original key at (640,185). Preserve the painted
// fingers in front of the glow. Moving the crystal never stretches the hands.
const hands='M41 390Q39 302 109 327L133 314L148 322L177 308L229 272L274 260L299 243L305 256L312 231L333 217Q352 192 349 222L337 240Q355 248 380 243Q391 240 404 254L408 265L414 270L430 252Q459 212 482 226Q470 269 410 296L424 353L370 425L310 460L270 411L243 429L185 392L151 385L132 397L92 390L69 407Q44 415 41 390Z'
const crystal='M286 177Q390 142 412 36Q439 135 536 163Q438 185 414 270Q384 196 286 177Z'
const beam=happy+clip('lids','M638 458 Q690 431 707 399 L775 413 832 469 824 536 694 541 651 518Z M864 445 L901 381 975 378 1014 463 985 510 901 513Z', image(await png(walk+'blink')))
const key=group('translate(-640 -185)',apex)
function glint(x,y,r,color){
  return group(`translate(${x} ${y}) scale(${r})`,`<path fill="${color}" d="M0 -1Q.12 -.1 .75 0Q.12 .1 0 1Q-.12 .1 -.75 0Q-.12 -.1 0 -1Z"/>`)
}
function magic(i,x,y){
  const t=(i-6)/21
  if(t<=0||t>=1)return ''
  const power=sin(PI*t)**.65
  y-=Math.max(0,i-20)**2*.92
  const radius=power*(.96+.08*cos(i*1.3))
  const s=.106*radius
  const art=group(`translate(${x} ${y}) scale(${s}) translate(-413 -166)`,clip('jewel',crystal,'<use xlink:href="#key"/>'))
  const glow=`<circle cx="${x}" cy="${y}" r="${21*power}" opacity=".78" fill="url(#halo)"/>`
  let dust=''
  for(let n=0;n<14;n++){
    const q=(t-.025*(n%7))/.82
    if(q<0||q>1)continue
    const a=n*2.4, d=9+q*19
    const px=x+cos(a)*d,py=y+sin(a)*d-18*q*(1-q)
    if(px<4||px>144||py<-39||py>140)continue
    dust+=glint(px,py,(1.3+n%3)*sin(PI*q)**2,['#fff7b2','#ffd3f4','#90f6ff'][n%3])
  }
  return glow+art+dust+glint(x,y,4*power*(1+cos(i*1.4)),'#fffffa')
}
function raise(angle){
  const arms=group(`translate(708 560) rotate(${angle}) translate(-76 -366)`,clip('arms',hands,'<use xlink:href="#key"/>'))
  return arms
}
// Independent hip, knee and ankle angles. The rear foot tucks first, then
// reaches for the rail slightly later than the leading toe.
function flightLeg(side,hipY,t){
  const h=sin(PI*t)
  const tuck=h**1.55*(1+(side ? .2 : -.22)*cos(PI*t))
  const thigh=side?5+8*tuck:-4-30*tuck
  const shin=side?8+101*tuck:5+31*tuck
  const pitch=side?14+74*tuck:11+32*tuck
  const k=side?207:522,a=side?199:511
  const kx=(side?79:86)-16*sin(thigh*rad),ky=hipY+16*cos(thigh*rad)
  const ax=kx-23.23*sin(shin*rad),ay=ky+23.23*cos(shin*rad)
  const upper=part('thigh'+side,kx,ky,k,950,.119,thigh)
  const lower=part('shoe'+side,ax,ay,a,1145,.119,pitch)+
    part('calf'+side,kx,ky,k,950,.119,shin+Math.atan2(a-k,195)/rad)
  return side?lower+upper:upper+lower
}
// 40 ms physics tick in flight. y = y0 - 4 H t (1-t).
const down=[0,.1,.34,.67,.86,.7,.29,0]
const recovery=[0,.52,.82,.75,.49,.21,.01,-.07,-.025,0]
const sweep=[0,0,0,0,0,0,74,52,33,23,15,9,4,1,-1,-2,-2,-1,0,2,5,10,17,25,31,38,58]
export const delay=[110,70,60,60,70,50,40,...Array(16).fill(40),40,40,60,70,70,90,90,110,230,260]
export async function pose(i){
  const t=(i-7)/16
  const air=t>0&&t<1
  const drop=air?0:i<=7?down[i]:recovery[i-23]
  const y=air?93-4*33*t*(1-t):93+16*drop
  const tilt=air?-4*sin(PI*t):drop*8
  const arms=i>=6&&i<=26
  const feet=[81,74].map((x,s)=>[x,144.2-depth[s](0),0])
  const legs=air?flightLeg(0,y,t)+flightLeg(1,y,t):group('translate(5 0)',[0,1].map(side=>leg(4,side,y,depth,{feet,flex:6+drop*38})).join(''))
  const tailAngle=air?-10-13*sin(2*PI*t): -10+drop*14
  const tail=part('tail',77,y+4,1140,1026,.146,tailAngle)
  let torso,fx=''
  if(arms){
    const a=sweep[i]
    const tx=`translate(82 ${y}) rotate(${tilt}) scale(.106) translate(-750 -800)`
    const lift=image((await drape(sharp,i)).toString('base64'))
    torso=group(tx,lift+raise(a))
    const x0=.106*(-42+337*cos(a*rad)+100*sin(a*rad))
    const y0=.106*(-240+337*sin(a*rad)-100*cos(a*rad))
    fx=magic(i,82+x0*cos(tilt*rad)-y0*sin(tilt*rad),y+x0*sin(tilt*rad)+y0*cos(tilt*rad)-11)
  }else{
    const swing=i<6?[0,14,36,54,33,-16][i]:[-47,-22,-6,5,0,0][i-27]
    const body=i===28||i===29?beam:i===5||i===27||i===30?happy:calm
    const tx=`translate(82 ${y}) rotate(${tilt})`
    torso=group(tx,part('rightArm',5.2,-25.3,969,514,.121,22+swing)+
      group('scale(.093) translate(-831 -965)',body)+
      part('leftArm',-6.6,-24.6,1049,190,.113,-44+swing))
  }
  return {air,y,svg:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="888" height="1152" viewBox="0 -44 148 192">
    ${atlas}<defs><g id="key">${key}</g>
    <radialGradient id="halo"><stop stop-color="#fffde3"/><stop offset=".48" stop-color="#ffa3e9" stop-opacity=".38"/><stop offset="1" stop-color="#9c84ff" stop-opacity="0"/></radialGradient></defs>
    ${tail+legs+torso+fx}</svg>`)}
}
