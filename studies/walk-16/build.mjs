import assert from 'node:assert/strict'
import sharp from 'sharp'
import {render, foot, stride} from './art.mjs'

const size = 444
const head = (await sharp('head.png').resize(600).png().toBuffer()).toString('base64')
const tiles = []
const bases = []
for (let i=0; i<16; i++) {
  const input = await sharp(Buffer.from(render(i,head,size*2))).resize(size).png().toBuffer()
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
for(const near of [true,false]){
  const positions = Array.from({length:6},(_,i)=>foot(i+1,near)[0]+i*stride/16)
  assert(Math.max(...positions)-Math.min(...positions)<1e-6, 'sliding support foot')
}
console.log('Baseline (3×)', bases.join(' '))
assert(bases.every(y=>y===432), 'shoe contact moved off the baseline')
await sharp({create:{width:4*size,height:4*size,channels:4,background:'#00000000'}})
  .composite(tiles).png().toFile('walk.png')
