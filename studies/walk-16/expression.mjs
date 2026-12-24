import sharp from 'sharp'
import {bodyTransform} from './motion.mjs'

// The gait repeats every 16 frames. Facial acting has its own 96-frame loop.
export const count = 96
export function expression(i) {
  let mouth='smile'
  if(i>=20 && i<39) mouth='laugh'
  else if((i>=17 && i<43) || (i>=69 && i<77)) mouth='grin'
  let eyes='open'
  if(i>=10 && i<12) eyes='closed'
  if(i>=66 && i<73) eyes='wink'
  return {mouth,eyes}
}

// Restrict the second cel to facial features. Hair, ears and costume stay registered.
const mouthArea='M817 532 Q850 517 915 518 L914 572 Q900 612 852 606 Q816 600 817 532Z'
const eyeL='M648 470 Q683 457 716 412 L781 429 820 469 822 531 703 546Z'
const eyeR='M880 450 L890 409 922 373 972 379 1004 438 982 487 894 505Z'
const grin=`<path d="M834 541 Q867 548 900 531 C896 569 855 593 834 541Z" fill="#ad455a" stroke="#802e43" stroke-width="3"/>
  <path d="M847 558 Q864 547 887 557 Q868 581 847 558Z" fill="#ff9ca6"/>
  <path d="M881 540 L890 547 896 534Z" fill="#fffdf9"/>`
const region={left:630,top:360,width:390,height:260}
async function features(file) {
  const raw=await sharp(file).extract(region).png().toBuffer()
  return `<image x="630" y="360" width="390" height="260" xlink:href="data:image/png;base64,${raw.toString('base64')}"/>`
}
const closed=await features('blink.png')
const open=await features('joy.png')
function clip(id,d,art){
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${art}</g>`
}
const svg=(size,view,art)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${size}" height="${size}" viewBox="0 0 ${view} ${view}">${art}</svg>`)

export async function smilingBody(){
  const overlay=svg(1254,1254,clip('smile',mouthArea,closed))
  return (await sharp('joy.png').composite([{input:overlay}]).png().toBuffer()).toString('base64')
}
export async function animate(sprite,i){
  const {eyes,mouth}=expression(i)
  let detail=''
  if(eyes!=='open') detail+=clip('eyes',eyes==='closed'?eyeL+eyeR:eyeR,closed)
  if(mouth==='laugh') detail+=clip('mouth',mouthArea,open)
  if(mouth==='grin') detail+=grin
  if(!detail) return sprite
  const layer=svg(888,148,`<g transform="${bodyTransform(i%16)}">${detail}</g>`)
  const patch=await sharp(layer).resize(444).png().toBuffer()
  return sprite.composite([{input:patch}])
}
