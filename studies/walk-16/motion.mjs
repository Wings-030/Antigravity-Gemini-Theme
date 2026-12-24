// The model is painted at 1254 × 1254. Joint locations below refer to that art.
// All bones are rigid. The face, long hair, neck, clothing and skirt stay together.
const {sin,cos,PI,hypot,atan2} = Math
export const stride = 400/5.5
export const frameMs = 45
const step = stride/16
const rad = PI/180
const floor = 144.2
const legScale = .119
const bodyScale = .093
const pivot = [831,965]
const crops = {
  leftArm: 'M805 110H1110V453H805Z',
  rightArm: 'M905 458H1200V785H905Z',
  tail: 'M710 910H1200V1170H710Z',
}
// Curved overlaps at the knee and the shoe opening keep the silhouette closed.
const legs = [
  {knee:522, ankle:511, min:410, max:650, seam:'M410 1112H467Q486 1138 539 1128L561 1140H650V1254H410Z'},
  {knee:207, ankle:199, min:100, max:330, seam:'M100 1112H155Q185 1145 225 1130L249 1140H330V1254H100Z'}
]
for (const [side,{knee:x,min,max,seam}] of legs.entries()){
  crops['thigh'+side]=`M${min} 822H${max}V951H${x+35}A35 35 0 0 1 ${x-35} 951H${min}Z`
  crops['calf'+side]=`M${min} 949H${x-35}A35 35 0 0 1 ${x+35} 949H${max}V1140L${x+8} 1151L${x-57} 1140V1112H${min}Z`
  crops['shoe'+side]=seam
}
export function part(id,x,y,px,py,scale,angle){
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(${-px} ${-py})"><use xlink:href="#model" clip-path="url(#${id})"/></g>`
}
// Find the contact point on the actual sole after rotating the shoe.
// Positive pitch raises the heel. Negative pitch raises the toe.
export function soles(alpha){
  return legs.map(({min,max,ankle})=>{
    const outline=[]
    for(let x=min;x<max;x++){
      for(let y=1253;y>=1170;y--){
        if(alpha[y*1254+x]>=128){
          outline.push([x+.5-ankle,y+.5-1145])
          break
        }
      }
    }
    return pitch=>legScale*Math.max(...outline.map(([x,y])=>x*sin(pitch*rad)+y*cos(pitch*rad)))
  })
}
export function foot(i,side,depth){
  const ahead=[4*step,3*step,2*step,step,0,-step,-2*step,-3*step,-4*step,-20.1,-18.4,-13.2,-6,2,10,16]
  const pitch=[-12,0,0,0,0,0,0,7,22,39,47,41,30,13,-5,-15][i]
  const lift=[0,0,0,0,0,0,0,0,0,3.1,6.2,8.3,7.8,6.2,4,1.8][i]
  return [(side?74:81)+ahead[i],floor-depth[side](pitch)-lift,pitch]
}
export function leg(i,side,hipY,depth,pose,art=side){
  const {knee,ankle}=legs[art]
  const [x,y,pitch]=pose?.feet[side] ?? foot(i,side,depth)
  const dx=x-(side?74:81), dy=y-hipY
  // Angular offset from the hip-to-ankle ray. Flex on load and during recovery.
  const flex=pose?.flex ?? [2,5,8,9,8,6,4,2,2,7,14,19,21,18,13,6][i]
  const a=atan2(dx,dy)-flex*rad
  const length=legScale*hypot(knee-ankle,195)
  const kx=x-length*sin(a), ky=y-length*cos(a)
  const thigh=-atan2(kx-(side?74:81),ky-hipY)/rad
  const shin=(atan2(ankle-knee,195)-a)/rad
  return part('thigh'+art,kx,ky,knee,950,legScale,thigh)+
    part('shoe'+art,x,y,ankle,1145,legScale,pitch)+
    part('calf'+art,kx,ky,knee,950,legScale,shin)
}
export function pose(i){
  const t=i*PI/8
  const bob=2.05*sin(2*t)+.54*cos(2*t)+.25*cos(4*t)
  const cx=77+.7*sin(t-.4), cy=92.9+bob
  const lean=.78*sin(2*t-.5)+1.18*cos(t)
  return {t,cx,cy,lean}
}
export function bodyTransform(i,override){
  const {cx,cy,lean}=override ?? pose(i)
  return `translate(${cx+5} ${cy}) rotate(${lean}) scale(${bodyScale}) translate(${-pivot[0]} ${-pivot[1]})`
}
export function render(i,model,size,depth,body,override){
  const {t,cx,cy,lean}=override ?? pose(i)
  const swing=cos(t-.30)
  const joint=(x,y)=>{
    const dx=(x-pivot[0])*bodyScale,dy=(y-pivot[1])*bodyScale
    return [cx+dx*cos(lean*rad)-dy*sin(lean*rad),cy+dy*cos(lean*rad)+dx*sin(lean*rad)]
  }
  const [ax,ay]=joint(760,700),[bx,by]=joint(887,693)
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${size}" viewBox="0 0 148 148">
    ${modelDefs(model)}
    <g transform="translate(5 0)">
    ${part('tail',cx-5,cy+4,1140,1026,.146,override?.tail ?? -11+9*sin(t-1.15)+2.2*sin(2*t-.5))}
    ${part('rightArm',bx,by,969,514,.121,override?.far ?? 32-29*swing)}
    ${leg((i+8)%16,0,cy,depth,override)}
    ${leg(i,1,cy,depth,override)}
    </g>
    <image transform="${bodyTransform(i,override)}" width="1254" height="1254" xlink:href="data:image/png;base64,${body}"/>
    <g transform="translate(5 0)">
    ${part('leftArm',ax,ay,1049,190,.113,override?.near ?? -51+43*swing)}
    </g>
  </svg>`
}

export function modelDefs(model){
  const masks=Object.entries(crops).map(([id,d])=>`<clipPath id="${id}"><path d="${d}"/></clipPath>`).join('')
  return `<defs>${masks}<image id="model" width="1254" height="1254" xlink:href="data:image/png;base64,${model}"/></defs>`
}
