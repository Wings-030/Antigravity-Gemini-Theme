import {sprite} from '../actions/spirit/rig.mjs'
import {duration} from '../actions/spirit/motion.mjs'
import {tickMs} from '../walk-16/patrol.mjs'

export const width=1344,height=756
export const stage={left:208,top:0,width:928,height:296}
const rail=254,scale=1.16,origin=230
const tau=2*Math.PI
const wave=t=>.5-.5*Math.cos(tau*t)
const modes={
  dark:{gold:'#ffda82',ice:'#92eaff',rose:'#ff9dea',blue:'#ae98ff',floor:'#7365e5'},
  light:{gold:'#d99a47',ice:'#52b9db',rose:'#e988c2',blue:'#9583ec',floor:'#a899eb'}
}

function star(x,y,r,color,a){
  return `<g transform="translate(${x} ${y}) scale(${r})" opacity="${a}">
    <path d="M0 -1.25Q.13 -.11 1 0Q.13 .1 0 1.25Q-.13 .1 -1 0Q-.13 -.11 0 -1.25" fill="${color}"/>
    <circle r=".17" fill="#fffae3"/></g>`
}

// Draw each glint at a fixed point in the sky. Integer cycle counts keep
// the brightness and its first derivative continuous across the loop.
const lights=[
  [262,118,8,'ice',6],[320,74,3,'gold',9],[403,64,5,'blue',8],
  [554,41,2,'rose',5],[641,86,3,'ice',7],[683,57,7,'blue',5],
  [726,35,2,'gold',11],[783,94,4,'rose',7],[863,42,3,'ice',9],
  [1019,69,6,'gold',6],[1065,133,9,'ice',5],[1052,208,4,'rose',6],
  [242,202,3,'blue',4],[607,156,2.5,'gold',4],[708,182,2,'ice',6]
]
function skies(q,c){
  let out=lights.map(([x,y,r,k,n],i)=>{
    const pulse=wave(q*n+i*.318)
    return star(x,y,r*(.63+.58*pulse),c[k],.28+.7*pulse)
  }).join('')
  // Two brief meteors pass above the character during the quieter holds.
  for(const [start,x,y] of [[.241,711,22],[.799,959,37]]){
    const u=(q-start)/.057
    if(u<=0||u>=1)continue
    const a=wave(u),trail=Math.min(1,2*u)
    out+=`<g transform="translate(${x-218*u} ${y+76*u})" opacity="${a}">
      <path d="M0 0L${136*trail} ${-49*trail}L10 -2Z" fill="url(#tail)"/>
      ${star(0,0,4,c.gold,.94)}</g>`
  }
  return out
}

function bridge(q,c){
  let out=`<g transform="translate(0 ${rail})">
    <ellipse cx="672" cy="1" rx="413" ry="26" fill="url(#pool)" opacity=".21"/>
    <g stroke="url(#silk)" fill="none">
      <path d="M260 0H1084" opacity=".62" stroke-width="1.25"/>
      <path d="M265 -12C510 29 790 -27 1082 14" opacity=".32"/>
      <path d="M270 9C564 -26 799 25 1078 -10" opacity=".27"/>
    </g>`
  for(let i=0;i<65;i++){
    const x=284+((i*283)%769)
    const t=q*(i%4+3)+i*.176
    const y=9*Math.sin(i*19.4)+5*Math.sin(tau*t)
    const a=wave(t)*Math.sin(Math.PI*(x-262)/820)
    out+=i%8===0?star(x,y,2.3+a*1.8,i%3?c.gold:c.ice,a*.86):
      `<circle cx="${x}" cy="${y}" r="${.58+.68*a}" fill="${i%2?c.ice:c.rose}" opacity="${a*.87}"/>`
  }
  return out+'</g>'
}

export function scene(mode,{tick,x,src,translateY,spirit}){
  const q=Math.round(tick*tickMs)%duration/duration,c=modes[mode]
  const lift=Math.max(0,-translateY)/33
  const {left,top,width:w,height:h}=stage
  const shadow=(x,r,h,a)=>`<ellipse cx="${x}" cy="0" rx="${r}" ry="${h}" opacity="${a}" fill="url(#pool)"/>`
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="${left} ${top} ${w} ${h}">
    <defs>
      <radialGradient id="pool"><stop stop-color="${c.floor}"/><stop offset="1" stop-color="${c.floor}" stop-opacity="0"/></radialGradient>
      <linearGradient id="silk" gradientUnits="userSpaceOnUse" x1="260" x2="1084">
        <stop stop-color="${c.ice}" stop-opacity="0"/><stop offset=".19" stop-color="${c.ice}"/>
        <stop offset=".5" stop-color="${c.blue}"/><stop offset=".81" stop-color="${c.rose}"/>
        <stop offset="1" stop-color="${c.rose}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="tail"><stop stop-color="${c.gold}"/><stop offset="1" stop-color="${c.ice}" stop-opacity="0"/></linearGradient>
    </defs>
    ${skies(q,c)}${bridge(q,c)}
    <g transform="translate(${origin} ${rail}) scale(${scale})">
      ${shadow(x,90,15,.42-.19*lift)}
      ${shadow(x,40-13*lift,3.4,.72-.48*lift)}
      ${shadow(spirit.x,32,4,.55-.004*spirit.head)}
      <g transform="translate(${spirit.x} 0)">${sprite(spirit)}</g>
      <image x="${x-74}" y="${translateY-144}" width="148" height="148" xlink:href="${src}"/>
    </g>
  </svg>`)
}
