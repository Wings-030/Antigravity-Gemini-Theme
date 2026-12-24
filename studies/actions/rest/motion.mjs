import {render} from '../front/rig.mjs'

export const name='rest',key=8
export const legacyNames=['stretch']
export const keys=[[0,0,1,1],[720,-3,.96,1.06],[1440,-4,.96,1.06],[2250,1,1.02,.98],[2520,0,1,1]]
// Duration, hip offset, arms, expression, shoulder tilt, tail, hair lag.
// Keep the left arm up through the yawn for two small rubs at the eye.
const poses=[
  [130,0,10,10,'',0,0,0],
  [100,1,14,12,'',.3,-2,-.03],
  [80,2,26,20,'blink',.6,-4,-.06],
  [70,1,44,34,'blink',.9,-6,.02],
  [70,0,72,59,'blink',1,-8,.08],
  [80,-1,99,87,'blink',.9,-9,.15],
  [90,-2,124,114,'blink',.6,-7,.21],
  [120,-3,140,135,'squeeze',0,-4,.18],
  [230,-4,144,145,'squeeze',-1,2,.08],
  [160,-3.5,140,144,'squeeze',-1.7,6,-.06],
  [120,-2.5,135,136,'blink',-1.2,8,-.13],
  [90,-1,136,110,'yawn',-.6,6,-.2],
  [80,0,146,79,'yawn',.2,3,-.18],
  [90,1.5,157,45,'yawn',1,0,-.12],
  [130,2.3,168,20,'yawn',1.4,-4,-.07],
  [110,2,176,8,'yawn',1.6,-7,.06],
  [100,1.7,172,6,'blink',1.4,-8,.08],
  [100,2,179,10,'blink',1.8,-6,.04],
  [70,1.5,171,12,'blink',1,-4,-.04],
  [60,.8,152,12,'blink',.4,-1,.03],
  [60,0,117,10,'',0,2,.1],
  [60,-1,76,9,'',-.6,4,.12],
  [70,-.5,37,8,'',-.5,3,.04],
  [100,.4,15,10,'',-.2,1,-.04],
  [150,0,10,10,'',0,0,0]
]
export const delay=poses.map(row=>row[0])
export function pose(i){
  const [,dy,left,right,face,lean,tailAngle,flow]=poses[i]
  return render({y:93+dy,load:dy/16,left,right,face,lean,tailAngle,flow,
    lHand:i>=3&&i<=20?'fist':'open',rHand:i>=3&&i<=12?'fist':'open',
    ear:tailAngle*.05,hem:flow*.64})
}
