import assert from 'node:assert/strict'
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {render, foot, stride, soles} from './motion.mjs'
import {smilingBody} from './expression.mjs'

const size = 444
const model = await readFile('model.png','base64')
const calm=process.argv.includes('--calm')
const body = calm ? await readFile('calm.png','base64') : await smilingBody()
const image = sharp('model.png')
const {width,height,hasAlpha} = await image.metadata()
assert(width===1254 && height===1254 && hasAlpha, 'model coordinate system changed')
const depth = soles(await image.extractChannel(3).raw().toBuffer())
const tiles = []
const bases = []
for (let i=0; i<16; i++) {
  const input = await sharp(Buffer.from(render(i,model,size*2,depth,body))).resize(size).png().toBuffer()
  const alpha = await sharp(input).extractChannel(3).raw().toBuffer()
  const baseline = Math.floor(alpha.findLastIndex(x=>x>=128)/size)
  bases.push(baseline)
  assert(baseline < size-1 && alpha.findIndex(x=>x>=128) >= size, 'clipped vertically')
  for (let y=0; y<size; y++) {
    assert(alpha[y*size]<128 && alpha[(y+1)*size-1]<128, 'clipped horizontally')
  }
  tiles.push({input,left:(i%4)*size,top:Math.floor(i/4)*size})
}
assert.equal(new Set(tiles.map(f=>f.input.toString('base64'))).size,16)
for(const side of [0,1]){
  const positions = Array.from({length:6},(_,i)=>foot(i+1,side,depth)[0]+i*stride/16)
  assert(Math.max(...positions)-Math.min(...positions)<1e-6, 'sliding support foot')
}
console.log('Baseline (3×)', bases.join(' '))
assert(bases.every(y=>y===432), 'shoe contact moved off the baseline')
await sharp({create:{width:4*size,height:4*size,channels:4,background:'#00000000'}})
  .composite(tiles).png().toFile(calm?'walk-calm.png':'walk.png')
