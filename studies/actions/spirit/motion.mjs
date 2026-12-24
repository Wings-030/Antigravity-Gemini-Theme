import {ticks,tickMs} from '../../walk-16/patrol.mjs'

export const duration=ticks*tickMs
const {sin,cos,PI}=Math
const tau=2*PI
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>.5-.5*cos(PI*clamp(x))
const ramp=(t,a,b)=>ease((t-a)/(b-a))
const hold=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d)

// Cubic Hermite knots [time in seconds, position, velocity]. The spirit
// starts late, then flies ahead on the way back. Both ends come to rest.
function curve(t,keys){
  const i=keys.findIndex(k=>k[0]>t)
  if(i<0)return keys.at(-1)[1]
  if(!i)return keys[0][1]
  const [a,x,v=0]=keys[i-1],[b,y,w=0]=keys[i]
  const dt=b-a,u=(t-a)/dt
  return x+(y-x)*u*u*(3-2*u)+dt*u*(1-u)*(v*(1-u)-w*u)
}
const route=[
  [0,115],[.38,104],[.86,147,155],[1.48,233,103],[1.86,265,88],
  [2.48,357,153],[2.96,407,90],[3.6,489,128],[4.02,517],[4.42,505],
  [5.6,510],[6.6,502],[7.65,515],[8.95,504],[10.48,511],[11.12,505],
  [11.7,518],[12.2,501],[12.56,506],[13.29,416,-145],[14.18,327,-92],
  [14.92,221,-150],[15.56,157,-88],[16.32,95],[16.78,120],[17.38,111],
  [17.92,116],[19.8,116],[20.14,106],[20.56,117],[20.91,112],[21.6,115]
]
const altitude=[
  [0,56],[.34,43],[.77,74],[1.27,48],[1.85,75],[2.42,49],[3.03,79],
  [3.55,52],[4.08,69],[4.56,50],[5.27,66],[5.93,51],[6.65,68],
  [7.28,54],[7.84,75],[8.52,56],[9.32,68],[10.01,51],[10.7,67],
  [11.19,40],[11.63,103],[12.09,52],[12.39,66],[12.62,58],
  [13.08,93],[13.64,55],[14.21,82],[14.82,51],[15.44,77],[16.1,50],
  [16.59,68],[17.08,45],[17.31,48],[17.78,19],[17.96,24],[18.16,19],
  [19.78,19],[20.12,101],[20.49,46],[20.8,67],[21.14,52],[21.6,56]
]

export function pose(ms){
  const t=ms/1000
  const dash=hold(t,.16,.64,3.79,4.45)-hold(t,12.28,12.87,16.08,16.81)
  const excited=hold(t,11.19,11.49,12.1,12.42)
  const sleep=hold(t,17.08,17.78,19.78,19.98)
  const surprise=hold(t,19.73,19.84,20.17,20.35)
  const wave=hold(t,20.18,20.39,20.97,21.46)
  const cheer=hold(t,7.26,7.64,8.17,8.56)
  const face=1-2*hold(t,12.24,12.76,16.12,16.72)
  const flutter=sin(tau*t/.36)
  const float=cos(tau*t/1.8)
  const push=hold(t,10.86,11.19,11.19,11.39)+hold(t,19.48,19.78,19.78,19.91)
  const spring=hold(t,11.19,11.37,11.42,11.68)+hold(t,19.78,19.94,19.96,20.16)
  const breath=sleep*cos(tau*(t-17.78)/1.06)
  const squash=.18*sleep+.03*breath+.105*push-.1*spring+.024*float
  const blink=[.29,2.15,4.41,6.3,8.92,10.17,11.09,12.54,14.46,16.61,17.14,20.46,21.22]
    .some(b=>t>=b && t<b+.108)
  const eyes=surprise>.22?'wide':sleep>.53?'sleep':excited>.3||cheer>.5?'happy':
    wave>.5?'wink':blink?'blink':'open'
  const reach=Math.abs(dash)
  const yaw=face*(.49+.45*reach-.34*sleep-.29*surprise-.31*wave)
  const tilt=10*dash+3*sin(tau*t/1.8)*(1-sleep)-6*cheer-10*excited+6*wave
  const paw=reach*(.55+.45*flutter)
  const head=curve(t,altitude)
  return {t,x:curve(t,route),head,tilt,yaw,eyes,dash,excited,cheer,sleep,surprise,wave,
    sx:1+squash*.72,sy:1-squash,
    beat:sin(tau*t/.9),breath,paw,flutter,
    lift:Math.max(excited,cheer*.74,surprise),
    twitch:hold(t,5.14,5.23,5.25,5.37)+hold(t,18.64,18.73,18.76,18.89),
    glance:hold(t,4.51,5.26,7.15,7.64)+hold(t,8.36,8.89,10.11,10.55)}
}

// Subdivide long holds only. Never change a character cel's start or end.
export function sample(timeline){
  return timeline.flatMap(frame=>{
    const count=Math.ceil(frame.duration/60)
    const boundary=i=>10*Math.round(frame.duration*i/count/10)
    return Array.from({length:count},(_,i)=>{
      const ms=Math.round(frame.tick*tickMs)+boundary(i)
      return {...frame,tick:ms/tickMs,duration:boundary(i+1)-boundary(i),spirit:pose(ms)}
    })
  })
}
