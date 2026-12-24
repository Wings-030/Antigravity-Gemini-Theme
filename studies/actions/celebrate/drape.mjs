// Secondary motion in the airborne drawing. The waist, neck, face and
// shoulder sockets are pinned. Hair tips and coat tails trail at different rates.
export async function drape(sharp,i){
  const side=1254
  const data=await sharp('art/lift.png').raw().toBuffer()
  const out=Buffer.from(data)
  const wave=(offset)=>Math.sin((i-7-offset)*Math.PI/10)
  const air=Math.min(1,(i-5)/3,(27-i)/4)
  const hair=air*wave(-2.3)*86
  const skirt=air*wave(-.4)*55
  const smooth=x=>Math.min(1,Math.max(0,x))**2*(3-2*Math.min(1,Math.max(0,x)))
  for(let x=0;x<1010;x++){
    const curl=smooth((650-x)/590)
    const hem=smooth((675-x)/350)+smooth((x-815)/160)
    if(!curl&&!hem)continue
    for(let y=230;y<1100;y++){
      const hemWeight=smooth((y-610)/200)
      const dy=(1-hemWeight)*curl*hair*smooth((y-230)/300)+hemWeight*hem*skirt
      const source=y-dy
      const a=Math.floor(source),f=source-a
      const src=(a*side+x)*4,dst=(y*side+x)*4
      for(let c=0;c<4;c++)out[dst+c]=Math.round(data[src+c]*(1-f)+data[src+side*4+c]*f)
    }
  }
  return sharp(out,{raw:{width:side,height:side,channels:4}}).png().toBuffer()
}
