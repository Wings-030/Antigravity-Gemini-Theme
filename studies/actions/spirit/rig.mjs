// Local origin at the centre of the spirit. All geometry is in 84px cel units.
const ink='#442956'
const group=(tx,s)=>`<g transform="${tx}">${s}</g>`
const dot=(x,y,r,color,alpha=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${alpha}"/>`
const stroke=(d,w=1.45,color=ink)=>`<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
const stops=colors=>colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')
const paint=(id,...colors)=>`<linearGradient id="s-${id}" x1=".28" x2=".83" y1="0" y2="1">${stops(colors)}</linearGradient>`
const defs=`<defs>
  ${paint('fur','#fcffff','#aff5ff','#92dcff','#bfb4ff','#ffbdea','#fff2c1')}
  ${paint('paws','#f6ffff','#a1e9ff','#b6b6ff','#f9caff')}
  ${paint('ear','#fff3f4','#ffbcdc','#cc92ee')}
  ${paint('star','#fffef5','#fffcaf','#ffbc58')}
  ${paint('eye','#271843','#362152','#7b48ae','#ff90c2')}
  ${paint('heart','#fff0f2','#ff97bc','#ed4886')}
  <radialGradient id="s-sky" cx=".35" cy=".23" r=".81">
    ${stops(['#faffff','#c0f9fc','#a3e8ff','#9cb9fc','#997bdc'])}
  </radialGradient>
  <radialGradient id="s-glow"><stop stop-color="#fffab0" stop-opacity=".65"/><stop offset="1" stop-color="#ffb869" stop-opacity="0"/></radialGradient>
 </defs>`

function star(x,y,r,color='#fffde8'){
  return group(`translate(${x} ${y}) scale(${r})`,`<path fill="${color}" d="M0 -1.2Q.14 -.13 1 0Q.14 .1 0 1.2Q-.14 .1 -1 0Q-.14 -.13 0 -1.2"/>`)
}
const body=`M-24 -1C-21 -13 -15 -22 -1 -22C13 -22 20 -16 24 -4C34 17 16 23 0 23C-17 23 -34 17 -24 -1Z`
const dust=[[-19,-7,1.6],[-23,3,.74],[-19,10,1],[-16,14,.67],[-11,17,.55],
  [9,-16,1],[15,-11,.6],[21,2,1.5],[18,13,.6],[11,17,1.4],[7,19,.62],[-9,-16,.8]]
function coat(){
  return `<path d="${body}" fill="url(#s-fur)" stroke="#7669b0" stroke-width="2.5"/>
  <clipPath id="s-coat"><path d="${body}"/></clipPath>
  <g clip-path="url(#s-coat)">
    <ellipse cx="-2" cy="0" rx="29" ry="23" fill="url(#s-sky)"/>
    <path fill="#e7d5ff" opacity=".43" d="M-3 -25C17 -14 8 -8 29 0L27 -24Z"/>
    <path fill="#f8b7ef" opacity=".59" d="M-31 4Q-17 17 0 11T28 -5L29 26H-28Z"/>
    <path fill="#acabfe" opacity=".58" d="M-28 -2Q-20 13 -8 12Q6 13 15 7Q2 21 -23 18Z"/>
    <path fill="#fff2ec" opacity=".6" d="M-9 22Q5 21 9 16Q20 17 26 2L28 15L14 25Z"/>
    <path fill="#fff" opacity=".44" d="M-25 -3Q-9 -23 8 -16Q-6 -25 -15 -17Z"/>
    ${dust.map(([x,y,r])=>r>1?star(x,y,r):dot(x,y,r,'white',.87)).join('')}
  </g>
  <path d="${body}" stroke="#f4f5ff" stroke-width="1.28" fill="none"/>
  <ellipse cx="-10" cy="-15" rx="5.1" ry="2.15" fill="white" opacity=".93" transform="rotate(-27 -10 -15)"/>
  ${dot(-4,-17.6,1.06,'white')}`
}
function ear(s,p){
  const angle=4*p.beat+26*p.sleep-17*p.surprise+23*p.twitch*(s<0?1:.25)+s*9*p.dash
  return group(`translate(${s*15} -13) scale(${s} 1) rotate(${angle})`,
    `<path d="M-9 -5Q2 -17 5 -13Q9 -8 7 6Z" fill="url(#s-paws)" stroke="#7469a6" stroke-width="2.6"/>
     <path d="M-8 -5Q2 -17 5 -13Q9 -8 7 6" fill="url(#s-paws)" stroke="#f8f8ff" stroke-width="1.36"/>
     <path d="M-4 -5Q2 -12 3 -10Q5 -7 4 1Z" fill="url(#s-ear)"/>
     ${star(1,-6,1.32)}`)
}

function eye(s,p){
  const {eyes,yaw}=p
  const x=s*9
  const closed=eyes==='sleep'||eyes==='blink'
  const wink=eyes==='wink'&&s===1
  const scale=eyes==='wide'?1.18:1
  const tx=`translate(${x} 0) scale(${(1-Math.max(0,s*yaw)*.18)*scale} ${scale})`
  if(closed||wink||eyes==='happy'){
    return group(tx,stroke(closed?'M-3 -.3Q0 2.8 3 -.3':wink?'M3 -2L-2 0L3 1.5':'M-3.2 .4Q0 -4.6 3.2 .4',2.05))
  }
  return group(tx,`<ellipse cy="0" rx="3.6" ry="4.35" fill="url(#s-eye)" stroke="#46305b" stroke-width=".66"/>
    ${dot(-.88,-1.55,1.34,'white')}${dot(1.46,.68,.65,'white')}
    ${stroke('M-1.5 2.6Q0 3.7 1.4 2.6',.62,'#ffdee8')}`)
}

function face(p){
  const open=p.eyes==='happy'||p.eyes==='wink'||Math.abs(p.dash)>.48
  const mouth=p.eyes==='wide'?'<ellipse cy="4.7" rx="1.8" ry="2.2" fill="#602f66"/>':
    (open && p.eyes!=='blink'?`<path fill="#8b385d" stroke="${ink}" stroke-width="1.15" d="M-3 3Q0 5 3 3Q2 9.8 0 9Q-2 9.8 -3 3Z"/>
    <ellipse cy="6.9" rx="1.68" ry="1.56" fill="#ff95ad"/>`:'')+
    stroke('M-4 2.8Q-2 5.3 0 2.8Q2 5.3 4 2.8',1.36)
  const cheeks=[-1,1].map(s=>group(`translate(${s*13.3} 4.4)`,
    `<ellipse rx="4.1" ry="2.24" fill="#ff9cba" opacity=".88"/>
     ${stroke('M-1.6 .52L-.97 -.65M.54 .6L1.15 -.53',.64,'#fff1df')}`)).join('')
  return group(`translate(${p.yaw*7.5} ${-4+p.glance*3.4+3*p.sleep-2*p.lift}) rotate(${-p.yaw*4})`,
    cheeks+eye(-1,p)+eye(1,p)+mouth)
}

function paw(s,p){
  const leading=s*p.dash>0
  const flap=leading?45*p.paw:12*p.paw
  const raise=100*p.lift+flap+(s>0?p.wave*(119+24*p.flutter):0)
  const x=19-6*p.sleep+1.4*s*p.yaw
  const angle=15-70*p.sleep+raise+5*p.beat
  return group(`translate(${s*x} ${6+11*p.sleep-4*p.lift}) scale(${s} 1) rotate(${-angle})`,
    `<path d="M-4 0C-7 15 6 15 4 1Q0 -3 -4 0Z" fill="url(#s-paws)"/><path d="M-4 0C-7 15 6 15 4 1" fill="none" stroke="#7867a9" stroke-width="1.14" stroke-linecap="round"/>
     ${stroke('M-2 7Q-.3 9.6 2 7',1.1,'#f9faff')}`)
}
function foot(s,p){
  return group(`translate(${s*11-p.dash*6} ${20-6*p.sleep+s*p.paw*1.9}) rotate(${-s*22+26*p.dash})`,
    '<ellipse rx="5.3" ry="4.8" stroke="#8f80c2" stroke-width="1.3" fill="url(#s-paws)"/>')
}

export function cel(p){
  const sides=fn=>[-1,1].map(s=>fn(s,p)).join('')
  const crownX=p.tilt*.29+p.beat*1.25
  const crownY=-32.5+5*p.sleep-1.15*p.beat-p.surprise
  const crown=group(`translate(${crownX} ${crownY}) rotate(${10*p.beat-12*p.dash})`,
    dot(0,0,7.2,'url(#s-glow)')+star(0,0,5.5,'#b07265')+star(0,0,4.95,'#fffce1')+
    star(0,0,4.24,'url(#s-star)')+star(0,-.35,2.6,'white'))
  const plush=group(`scale(${p.sx} ${p.sy})`,sides(foot)+sides(ear)+coat()+face(p)+sides(paw))
  return defs+group(`rotate(${p.tilt})`,plush)+crown
}

export function svg(content,w,h,view){
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${view}">${content}</svg>`)
}

// Effects have their own trajectories, outside the reusable 84px cell.
export function accents(p){
  const {t,dash,sleep}=p
  let out=''
  const dir=Math.sign(dash)
  for(let i=0;i<5;i++){
    const u=(t/.64+i/5)%1
    const x=-dir*(27+(dir<0?22:33)*u),y=5+8*Math.sin(i*2.4+u*3)-6*u
    const r=(i%2?1.5:3.9)*Math.sin(Math.PI*u)*Math.abs(dash)
    if(r>.1)out+=star(x,y,r,i%2?'#affdff':'#fff5b7')
  }
  // The first heart hangs for a beat above the raised paw. Two follow it.
  for(const [start,side,r] of [[7.59,1,5.6],[11.36,1,8.2],[11.55,-1,5.8],[11.83,1,4.9]]){
    const u=(t-start)/.86
    if(u<=0||u>=1)continue
    const x=side*(27+8*Math.sin(u*2)),y=-12-41*u
    const scale=r*Math.min(1,u*5,(1-u)*4)*(1+.14*Math.sin(3*Math.PI*u))
    out+=group(`translate(${x} ${y}) rotate(${side*15}) scale(${scale})`,
      `<path d="M0 .94C-2 -.35 -.51 -1.43 0 -.5C.51 -1.43 2 -.35 0 .94Z"
        stroke="#fff4dd" stroke-width=".14" fill="url(#s-heart)"/>${dot(-.46,-.39,.16,'white')}`)
    out+=star(x-side*9,y-7,scale*.45)
  }
  if(sleep>0){
    const moon=`<path d="M-2 -6A6.4 6.4 0 1 1 -6 4A6 6 0 0 0 -2 -6Z" fill="url(#s-star)" stroke="#fff2d1"/>`
    out+=group(`translate(28 ${-24+1.4*p.beat}) rotate(-20) scale(${sleep})`,moon)
    for(let i=0;i<2;i++){
      const u=((t-17)/1.04+i/2)%1
      const r=4.5*Math.sin(Math.PI*u)*sleep
      out+=group(`translate(${-28-7*u} ${-8-24*u}) scale(${r})`,
        '<circle r="1" fill="#c3eaff" fill-opacity=".35" stroke="#eeeaff" stroke-width=".24"/>'+dot(-.31,-.35,.21,'white'))
    }
  }
  for(const s of [-1,1]){
    if(p.surprise>0)out+=star(32*s,-21,p.surprise*6.2,'#ffdf8d')+star(39*s,-10,p.surprise*3.3)
    if(p.wave>0)out+=star(31*s,-12+4*p.beat,p.wave*4.3,'#fdf5a0')
  }
  return out
}
export function sprite(p){
  return group(`translate(0 ${-p.head})`,cel(p)+accents(p))
}
export function onRail(p){
  const shadow=1-p.head/130
  return group(`translate(${p.x} 784)`,
    `<ellipse cy="-1" rx="${14+15*shadow}" ry="${2+shadow}" opacity="${shadow*.4}" fill="#ac93ff"/>`+sprite(p))
}
