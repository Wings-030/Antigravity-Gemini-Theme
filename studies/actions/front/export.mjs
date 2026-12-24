import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {sharp} from './rig.mjs'
import {fileURLToPath} from 'node:url'

export async function build({pose,delay,legacyNames,keys,flight,name,key},dir){
  process.chdir(fileURLToPath(dir))

  // Runtime tiles are exactly 148 square. Save their vertical rail offsets so
  // the full-height character can jump above the cell without rescaling.
  const cell=444,stage=576,cols=6
  const tiles=[],track=[],full=[],actual=[],comparison=[],boxes=[]
  const sum=a=>a.reduce((x,y)=>x+y,0)
  const rgba=(width,height)=>({width,height,channels:4})
  const legacy=await Promise.all(legacyNames.map(async k=>
    'data:image/png;base64,'+await readFile('art/legacy-'+k+'.png','base64')))
  function oldAction(ms){
    const j=keys.findIndex(([t])=>t>ms)
    const a=keys[j-1],b=keys[j],t=(1-Math.cos(Math.PI*(ms-a[0])/(b[0]-a[0])))/2
    const val=k=>a[k]+(b[k]-a[k])*t
    return `<g transform="translate(165 ${418+2*val(1)}) scale(${2*val(2)} ${2*val(3)})">
      <image x="-74" y="-148" width="148" height="148" xlink:href="${legacy[Number(legacy.length===2 && ms>=936)]}"/></g>`
  }
  function panel(ms){
    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="660" height="446">
      <defs><radialGradient id="air"><stop stop-color="#313166"/><stop offset="1" stop-color="#0b0e1d"/></radialGradient></defs>
      <rect width="660" height="446" fill="#0b0e1d"/>
      ${[165,495].map((x,i)=>`<g transform="translate(${x},0)">
        <ellipse cy="242" rx="168" ry="193" fill="url(#air)"/>
        <text y="33" fill="${i?'#99e6ff':'#d8caeb'}" font-size="16" letter-spacing="2" font-family="sans-serif" text-anchor="middle">${i?'B  /  FRONT':'v1.0.4'}</text>
        <path d="M-146 418H146" stroke="#aca2ff" stroke-width="2"/>
      </g>`).join('')}
      <path d="M330 30V418" stroke="#30325a"/>${oldAction(ms)}</svg>`)
  }
  let ms=0
  assert.equal(sum(delay),keys.at(-1)[0])
  for(const [i,time] of delay.entries()){
    const {svg,y,air}=await pose(i)
    if(i===key)await sharp(svg).png().toFile('art/key.png')
    const data=await sharp(svg).resize(cell).png().toBuffer()
    const alpha=await sharp(data).extractChannel(3).raw().toBuffer()
    const top=Math.floor(alpha.findIndex(a=>a>=64)/cell)
    const bottom=Math.floor(alpha.findLastIndex(a=>a>=128)/cell)
    const offset=air?Math.round(93-y):0
    const crop=(44-offset)*3
    assert(top>=crop && bottom<crop+cell,'vertical bounds '+i)
    assert(air?bottom<564:bottom===564,'foot contact '+i)
    for(let j=0;j<stage;j++)assert(alpha[j*cell]<64&&alpha[j*cell+cell-1]<64,'horizontal bounds '+i)
    const tile=await sharp(data).extract({left:0,top:crop,width:cell,height:cell}).png().toBuffer()
    tiles.push({input:tile,left:i%cols*cell,top:Math.floor(i/cols)*cell})
    boxes.push({ms:time,translateY:-offset})
    track.push(y)
    full.push(await sharp(data).raw().toBuffer())
    actual.push(await sharp(tile).resize(148).raw().toBuffer())
    const input=await sharp(data).resize(296).png().toBuffer()
    comparison.push(await sharp(panel(ms)).composite([{input,left:347,top:42}]).raw().toBuffer())
    ms+=time
  }
  if(flight){
    const [start,end,height]=flight
    for(let i=start+1;i<end;i++){
      assert.equal(delay[i],delay[start])
      assert(Math.abs(track[i+1]-2*track[i]+track[i-1]-8*height/(end-start)**2)<1e-6,'gravity')
    }
  }
  assert(full[0].equals(full.at(-1)),'loop boundary')
  assert.equal(new Set(actual.map(b=>b.toString('base64'))).size,delay.length-1)
  await writeFile('frames.json',JSON.stringify({columns:cols,cell:148,frames:boxes},null,2)+'\n')
  await sharp({create:{...rgba(cols*cell,Math.ceil(tiles.length/cols)*cell),background:'#00000000'}}).composite(tiles).png().toFile('sequence.png')
  async function save(name,frames,w,h,rate=1){
    const settings={delay:delay.map(t=>t*rate),loop:0}
    const out=sharp(Buffer.concat(frames),{raw:{...rgba(w,h*frames.length),pageHeight:h}})
    if(name.endsWith('gif'))await out.gif({...settings,dither:.15,effort:3}).toFile(name)
    else await out.webp({...settings,quality:96,alphaQuality:100}).toFile(name)
    const m=await sharp(name,{animated:true}).metadata()
    assert.deepEqual([m.width,m.pageHeight,m.loop,m.pages],[w,h,0,frames.length])
    assert.deepEqual(m.delay,settings.delay)
    console.log(name,m.pages,sum(m.delay),'ms')
  }
  await save(name+'.webp',full,cell,stage)
  await save('actual.webp',actual,148,148)
  await save('compare.gif',comparison,660,446)
  await save('slow.webp',full,cell,stage,2)
}
