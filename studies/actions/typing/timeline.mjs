import {stop} from './render.mjs'
const {sin,cos,PI}=Math
const entry=[
  stop(0,1),stop(.04,.68),stop(.02,.29),stop(0),stop(.08),stop(.28),stop(.59),stop(.94),
  {squat:true,bend:-3,nod:1,tail:.6},{squat:true,bend:1,nod:3,sway:.4},
  {squat:true,bend:4,fold:.8,nod:5,sway:.8},
  {resting:true,bring:0,eyes:'blink',nod:5,bend:-3,sway:.7},
  {resting:true,bring:0,eyes:'blink',nod:6,bend:1,sway:-.3},
  {resting:true,bring:0,nod:4,sway:-.5},
  {bring:.22,open:0,nod:2},{bring:.58,open:0,nod:3},{bring:1,open:0,nod:5},
  {open:.18,nod:6},{open:.36,nod:6},{open:.57,nod:5},{open:.82,nod:4},{open:.98,nod:4}
]
// Irregular groups of taps, a pause, then a glance at the reader.
const taps=[0,.48,1,.15,0,.65,1,.28,0,.1,.9,.53,0,.12,.78,.05]
const typing=Array.from({length:40},(_,i)=>{
  const phase=i*PI/8
  const look=[.15,.45,.78,1,1,1,1,1,.8,.55,.23][i-20]??0
  const l=taps[i%16], r=taps[(i+4)%16]
  const eyes=i===9||i===10?'blink':i>=24&&i<=26?'wink':i===35||i===36?'beam':'open'
  const mouth=i>=23&&i<=28?'fang':i>17?'smile':'quiet'
  return {l:l*(1-look),r:r*(1-look),eyes,mouth,
    nod:5+sin(phase)*1.2-look*9,gaze:1.45*(1-look),
    tail:.58*sin(phase*.8-.7)+.23*cos(phase*1.6),
    sway:.45*sin(phase-.7)+look*.48,
    ear:([.4,1,.2,-.35,0][i-13]??0)+([.4,.9,-.1][i-24]??0),
    bend:.34*sin(phase)}
})
const exit=entry.slice(3).reverse().map((p,i)=>p.stop?stop((p.stop.cy-93)/16,Math.max(0,(i-16)*.36),.6):{
  ...p,sway:-.54*sin(i*.57),tail:.62*cos(i*.49),ear:.3*sin(i*.78)
})
export const sequence=[...entry,...typing,...exit]
export const duration=sequence.map((_,i)=>i===3||i===13||i===77?160:i<8?60:i<22?70:i<62?80:70)
export const loop=typing.slice(0,16)
