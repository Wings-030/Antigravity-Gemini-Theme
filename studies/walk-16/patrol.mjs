// The new scene spans 152 ticks. Return walk starts at tick 288 (18 strides).
export const ticks=480
export const tickMs=45
export const codeStart=88, codeEnd=240
export const percent=tick=>Number((100*tick/ticks).toFixed(6))
export const poseAt=tick=>tick<codeStart?tick/4:tick<codeEnd?
  22+18*(tick-codeStart)/(codeEnd-codeStart):(tick-80)/4
export function typingTicks(delay){
  const total=delay.reduce((a,b)=>a+b)
  let elapsed=0
  return delay.map(ms=>{
    const tick=codeStart+(codeEnd-codeStart)*elapsed/total
    elapsed+=ms
    return tick
  })
}
