// Shared access to the published walk and typing cels for the study timelines.
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {typingTicks} from './patrol.mjs'

const source=await readFile(new URL('../../assets/chat-column-dark.svg',import.meta.url),'utf8')
const images=Object.fromEntries([...source.matchAll(/<image class="([^"]+)"[^>]+href="([^"]+)"/g)]
  .map(([,key,data])=>[key,data]))
const defs=source.slice(source.indexOf('<radialGradient'),source.indexOf('<style>'))
const walk=source.slice(source.indexOf('<g class="cat-walk-dir">'),source.lastIndexOf('<g clip-path="url(#walkCell)">'))
const ns='xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"'
const frames=[]
for(let i=0;i<88;i++){
  const col=i%16, row=Math.floor(i/16)
  const art=walk.replace('class="walk-poses"',`transform="translate(${-148*col} 0)"`)
    .replace('class="walk-row"',`transform="translate(0 ${-36*row})"`)
    .replace('class="walk-features"',`transform="translate(${-48*col} 0)"`)
    .replaceAll(' href=', ' xlink:href=')
  const svg=`<svg ${ns} width="222" height="222" viewBox="-74 640 148 148"><defs>${defs}</defs><g>${art}</svg>`
  const png=await sharp(Buffer.from(svg)).png().toBuffer()
  frames.push('data:image/png;base64,'+png.toString('base64'))
}
const sheet=Buffer.from(images.typing.split(',')[1],'base64')
const times=typingTicks((await sharp(new URL('../actions/typing/typing.webp',import.meta.url).pathname,{animated:true}).metadata()).delay)
async function typeFrame(tick){
  const k=times.findLastIndex(t=>t<=tick)
  const png=await sharp(sheet).extract({left:k%11*222,top:Math.floor(k/11)*222,width:222,height:222}).png().toBuffer()
  return 'data:image/png;base64,'+png.toString('base64')
}

export {frames,typeFrame,times,images,defs,ns,source}
