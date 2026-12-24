// Travel coordinates always increase. x is a shoe's ankle on the rail, before
// subtracting the camera displacement d. Only a lifted foot changes station.
import {foot,pose,stride} from '../../walk-16/motion.mjs'
const step=stride/16
const track=i=>(i-4)*step-12
const shoe=(x,lift=0,pitch=0)=>({x,lift,pitch})
const plant=shoe(67)
export const blinking=i=>[33,34,71,72].includes(i)

function launch(dir){
  // Sink over the trailing foot. The leading knee comes up before push-off.
  const advance=[81,81,81,82,85,90,96,102,107]
  const lift=[0,0,0,1,3,5,6,5,2]
  const pitch=[0,0,0,0,0,14,9,-5,-14]
  return advance.map((x,j)=>({
    ms:j===2||j===5?30:40,d:[0,0,0,0,0,.2,.7,1.7,3.5][j],
    view:['front','front','angle','angle','angle','side','side','side','side'][j],
    y:[93,94,95,96,96,95,93,92,92.5][j],
    hip:[74,73,74,75,77,78,80,81,82][j],
    lean:[0,-1,-1,0,1,2,2,1,0][j],
    spread:[10,12,15,10,3][j],fist:j===4,flex:[0,0,0,0,0,12,10,5,3][j],
    tailAngle:[0,-1,-3,-6,-10,-13,-11,-9,-6][j],
    tail:dir===1?1:[-1,-.95,-.73,-.42,-.06,.21,.53,.8,.95][j],
    near:[0,0,0,0,0,-61,-74,-85,-91][j],
    far:[0,0,0,0,0,26,41,52,59][j],
    feet:[shoe(x,lift[j],pitch[j]),shoe(67,0,j===8?7:0)]
  }))
}

function cruise(i,depth){
  const d=track(i),k=i%16
  const {cx,cy,lean,t}=pose(k)
  const feet=[0,1].map(side=>{
    const phase=(i+(side?0:8))%16
    const [x,y,pitch]=foot(phase,side,depth)
    return shoe(x+5+d,144.2-depth[side](pitch)-y,pitch)
  })
  return {ms:40,d,view:'side',walk:i,y:cy,hip:cx+5,lean,feet,
    near:-51+43*Math.cos(t-.30),far:32-29*Math.cos(t-.30),
    tailAngle:-11+9*Math.sin(t-1.15)+2.2*Math.sin(2*t-.5)}
}

function brake(dir){
  // Plant far, gather near, then take a short adjustment step with far.
  // The right exit matches typing frame 0. The left exit lands facing front.
  const left=dir<0
  const distances=[track(88),track(89),track(90),track(91),388,392,395,397,398.5,399.5,400,400,400,400]
  const near=[track(88)+79-4*step,433,438,445,454,462,466,467,467,467,467,467,468,469]
  const far=left?[475,478,480,481,481,481]:[477,482,488,491,491,491]
  return distances.map((d,j)=>{
    const pivot=left&&j>=8
    return {ms:30,d,view:pivot?(j>=11?'front':'angle'):'side',
      hip:pivot?[78,76,74,73,73.5,74][j-8]:82,
      y:[93.69,94.9,95,95,94,93,92,93,94,95,95,94,93.3,93][j],
      lean:[-1.55,-1,0,1,2,2,1,1,.5,0,-.7,-1,-.4,0][j],
      flex:[2,6,11,15,16,13,9,6,6,7,6,5,4,4][j],
      near:[-92,-93,-89,-79,-64,-51,-43,-39,-38,-41,-47,-58,-66,-72][j],
      far:[60,61,58,51,40,32,25,20,18,20,24,32,40,46][j],
      spread:[2,7,13,14,12,10][j-8],fist:j===8,
      tail:pivot?[.94,.61,.18,-.31,-.75,-1][j-8]:1,
      tailAngle:[-4,-4,-6,-9,-12,-15,-17,-16,-13,-9,-6,-3,-1,0][j],
      feet:[shoe(far[j-8]??474,[2,3,2,0,0,0][j-8],j===0?-12:0),
        shoe(left&&j>7?467:near[j],[0,3,6,8,7,4,1,0,0,0,0,0,left?0:2,left?0:4][j],
          [22,37,42,34,20,5,-6,0,0,0,0,0,left?0:10,left?0:20][j])]}
  })
}

export function travel(dir,depth){
  return [...launch(dir),...Array.from({length:80},(_,j)=>cruise(j+8,depth)),...brake(dir)]
}

// The last typing cel still has the star-banded leg raised. Set it down
// before moving the other leg. Open palms as the shoulders square up.
export const rise=[89.25,89.25,89.25,89.25,87,84,81.5,81,81].map((x,j)=>({
  ms:40,d:0,view:j<3?'side':j<7?'angle':'front',
  hip:[82,82,81,80,78,76,75,74,74][j],y:[93.4,94,95,95,94,93,92.4,92.7,93][j],
  lean:[.3,1,1.4,1,.2,-.6,-.9,-.4,0][j],
  tailAngle:[-10,-11,-10,-8,-5,-2,1,1,0][j],
  near:[-63,-55,-48][j],far:[38,31,24][j],flex:5,
  spread:[3,8,13,16,12,10][j-3],fist:j===3,
  feet:[shoe(x,[0,0,0,0,2,4,2,0,0][j]),j>=2?plant:shoe(70.4-j*2,2.6-j,13-j*7)]
}))
