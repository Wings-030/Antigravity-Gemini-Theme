import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {sharp} from '../front/rig.mjs'
import {draw,depths} from './rig.mjs'
import {travel,rise,blinking} from './motion.mjs'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const tiles=[],columns=7,size=444
const book={columns,cell:148}
const neutral=async name=>sharp('../'+name+'/sequence.png')
  .extract({left:0,top:0,width:size,height:size}).png().toBuffer()
const front=await neutral('rest')
for(const name of ['celebrate','peace'])assert(front.equals(await neutral(name)),name+' stance')
tiles.push({input:front,left:0,top:0})
const sum=poses=>poses.reduce((t,p)=>t+p.ms,0)
async function series(name,poses,dir){
  const used=new Map()
  const frames=[]
  assert.equal(sum(poses),name==='rise'?360:3960)
  for(const [j,p] of poses.entries()){
    const prev=poses[j-1]
    assert(p.feet.some(f=>f.lift===0))
    assert(p.d>=(prev?.d??0))
    for(const [s,f] of p.feet.entries()){
      const last=prev?.feet[s]
      if(f.lift===0 && last?.lift===0)assert(Math.abs(last.x-f.x)<1e-6,'support slip '+name+j)
    }
    // The outbound cruise comes from the existing expression atlas in showcase.
    const key=p.walk===undefined?j:'walk'+(p.walk%16)
    const blink=blinking(p.walk)
    const id=blink?'blink'+key:key
    let tile=used.get(id)
    if((j===0 && name!=='rise') || (j===poses.length-1 && name!=='out')){
      assert.equal(p.view,'front')
      assert.deepEqual(p.feet.map(f=>f.x-p.d),[81,67])
      tile=0
    }else if(dir===1 && p.walk!==undefined)tile=null
    else if(tile===undefined){
      tile=tiles.length
      used.set(id,tile)
      const input=await draw(p,dir)
      const alpha=await sharp(input).extractChannel(3).raw().toBuffer()
      const bottom=Math.floor(alpha.findLastIndex(a=>a>=128)/size)
      assert.equal(bottom,432,name+' contact '+j)
      assert(alpha.findIndex(a=>a>=64)>=size,name+' top '+j)
      for(let r=0;r<size;r++)assert(alpha[r*size]<64&&alpha[(r+1)*size-1]<64,name+' edge '+j)
      tiles.push({input,left:tile%columns*size,top:Math.floor(tile/columns)*size})
    }
    frames.push({ms:p.ms,x:Math.round(dir*p.d*10000)/10000,...(tile===null?{walk:p.walk}:{tile})})
  }
  book[name]=frames
  console.log(name,frames.length,sum(poses),'ms')
}
await series('out',travel(1,depths(1)),1)
await series('rise',rise,1)
await series('back',travel(-1,depths(-1)),-1)
const create={width:columns*size,height:Math.ceil(tiles.length/columns)*size,channels:4,background:'#00000000'}
await sharp({create}).composite(tiles).png().toFile('sequence.png')
await writeFile('frames.json',JSON.stringify(book,null,2)+'\n')
console.log(tiles.length,'tiles')
