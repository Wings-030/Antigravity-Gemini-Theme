import {render} from '../front/rig.mjs'

export const name='peace',key=11
export const legacyNames=['jump','peace']
export const keys=[[0,0,1,1],[504,-20,.97,1.04],[936,2,1.04,.96],[1440,-4,1,1],[2160,0,1,1]]
export const delay=[120,70,70,80,60,50,...Array(10).fill(50),50,60,70,100,300,140,90,70,70,80,180]
export const flight=[6,16,19]
// Settle into the sign after touchdown so the wink reads at native size.
const left=[10,13,22,32,39,46,55,64,73,81,86,89,90,87,82,74,62,51,45,51,57,54,45,34,22,14,10]
const right=[10,11,17,28,47,67,89,106,118,125,129,132,131,130,128,125,120,114,118,125,131,130,123,101,65,26,10]
const down=[0,.08,.26,.49,.41,.22,0]
const settle=[0,.34,.53,.26,-.04,-.08,-.03,.03,.06,.03,0]
const follow=[0,-.1,-.22,-.34,-.16,.27,.65,.8,.71,.49,.24,.08,-.13,-.3,-.52,-.64,-.76,-.42,.14,.36,.15,-.13,-.12,.05,.12,.04,0]
export function pose(i){
  const [start,end,h]=flight
  const t=(i-start)/(end-start),air=t>0&&t<1
  const load=air?0:i<=start?down[i]:settle[i-end]
  const y=air?93-4*h*t*(1-t):93+16*load
  const bend=air?Math.sin(Math.PI*t):0, flow=follow[i]
  const face=i===3||i===23?'blink':i>=9&&i<=21?'wink':i>=6&&i<=8?'star':''
  return render({y,air,load,face,left:left[i],right:right[i],
    rHand:i>=7&&i<=23?'peace':i>=4&&i<=6?'fist':'open',
    kick:.9*bend,tuck:.1*bend,lean:-right[i]/48+10/48,
    tailAngle:flow*-10+10*bend,flow,ear:.45*flow,hem:.32*flow})
}
