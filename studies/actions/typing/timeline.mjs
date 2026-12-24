import {stop} from './render.mjs'
const {sin,cos,PI}=Math
// Keep the lead shoe planted, gather the trailing foot under the near hip.
// Follow-through is delayed relative to chest pitch, especially on the rise.
function load(drop,tilt,lag,step=0){
  const p=stop(drop,step,lag)
  const v=p.stop
  v.feet[1][0]-=6*(1-step)
  v.lean=tilt
  v.flex=4+drop*25
  v.near=-44-drop*31-step*28
  v.far=22+drop*4+step*24
  v.cx=77-3*drop
  return p
}
const rest=(nod,bend,sway,tail,eyes='open',ear=0)=>({
  resting:true,bring:0,nod,bend,sway,tail,eyes,ear
})
function kneel(fold,lean,lag,rising=false){
  const arc=sin(PI*fold)
  return {fold,lean,lag,rising,bend:-2-6*fold,
    press:rising?2*arc:0,sway:(rising?-.5:.7)*arc,ear:.22*lag}
}
const down=[
  load(0,0,0,1),load(.045,1,.3,.68),load(.02,1,.55,.29),load(0,0,.45),
  load(.02,1,.25),load(.10,3,0),load(.26,5.4,-.25),load(.48,7.7,-.32),
  load(.72,9.5,-.18),load(.94,10,.1),
  ...[0,.06,.135,.235,.35,.48,.61,.73,.83,.91,.965,1].map((t,i)=>
    kneel(t,1+8*t,[1,3,5,6,6,5,3,0,-2,-4,-6,-7][i])),
  rest(7,1.8,.6,.7,'blink'),rest(6,1,.28,.4,'blink'),
  rest(4,-.25,-.2,-.05),rest(3,0,-.38,-.24)
]
const opening=[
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
// She looks up first, rocks over the knees, plants the near foot and
// pushes off. Hips lead the recovery, the upper body catches up afterwards.
const up=[
  rest(3,-.35,-.4,-.3),rest(1,-1,-.25,-.42),rest(2,-.6,.05,-.3),
  rest(5,.45,.32,0),rest(8,1.4,.65,.4),
  ...[1,.97,.91,.82,.71,.59,.46,.335,.225,.13,.055,0].map((t,i)=>
    kneel(t,3+8*t,[-7,-5,-2,1,3,4,4,3,2,1,0,-1][i],true)),
  load(.96,12,-.3),load(.84,11.4,-.48),load(.66,10,-.65),
  load(.43,8,-.65),load(.20,5.6,-.35),load(.045,3,.1),
  load(-.04,.8,.5),load(-.055,-.55,.8),load(-.02,-.65,.6),
  load(.015,0,.3,.28),load(.025,.3,0,.65)
]
const closing=opening.toReversed().map((p,i)=>({
  ...p,sway:-.54*sin(i*.57),tail:.62*cos(i*.49),ear:.3*sin(i*.78)
}))
export const start=down.length+opening.length
export const sequence=[...down,...opening,...typing,...closing,...up]
export const duration=[
  60,60,60,100,60,50,50,50,50,50,...Array(12).fill(40),50,60,70,90,
  ...opening.map(()=>70),...typing.map(()=>80),...closing.map(()=>70),
  80,70,60,60,50,...Array(12).fill(40),50,50,40,40,40,40,50,50,60,60,60
]
export const loop=typing.slice(0,16)
export const columns=11
export const turns=[down.length,up.length]
