import {render} from '../front/rig.mjs'

export const name='celebrate', key=15
export const legacyNames=['jump','star']
export const keys=[[0,0,1,1],[504,-22,.97,1.04],[936,2,1.04,.96],[1350,-4,1,1],[2160,0,1,1]]
export const delay=[110,70,60,60,70,50,40,...Array(16).fill(40),40,40,60,70,70,90,90,110,230,260]
export const flight=[7,23,33]
const down=[0,.1,.34,.67,.86,.7,.29,0]
const recovery=[0,.52,.82,.75,.49,.21,.01,-.07,-.025,0]
const arms=[10,15,26,40,53,43,23,4,-12]
const release=[-13,1,14,21,18,13,10]
const lift=[-41,-32,-24,-16,-7,0,5,7,6,4,1,-3,-8,-14,-19,-23,-26,-33,-42]
const lag=[0,-.09,-.26,-.44,-.31,.17,.61,.93,.83,.69,.58,.43,.31,.23,.16,.07,
  -.03,-.13,-.24,-.38,-.55,-.68,-.79,-.94,-.6,.06,.49,.28,.02,-.17,-.1,.06,0]
export function pose(i){
  const [start,end,h]=flight
  const t=(i-start)/(end-start), air=t>0&&t<1
  const load=air?0:i<=start?down[i]:recovery[i-end]
  const y=air?93-4*h*t*(1-t):93+16*load
  const bend=air?Math.sin(Math.PI*t):0
  const face=i>=9&&i<=22?'star':i>=23&&i<=26?'squeeze':i===4||i===27?'blink':''
  const angle=i<arms.length?arms[i]:release[i-26]
  return render({y,load,air,face,left:angle,right:angle,
    tuck:bend*(1-.19*Math.cos(t*Math.PI)),kick:.35*bend*(1+.5*Math.cos(t*Math.PI)),
    offer:lift[i-8],light:Math.max(0,Math.min(1,(i-8)/5,(26-i)/5)),
    spark:(i-8)/19,flow:lag[i],hem:lag[i]*.32,ear:lag[i]*.4,
    tailAngle:-lag[i]*11+7*bend,lean:-1.3*bend})
}
