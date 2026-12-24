import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {width,height} from './scene.mjs'
import {duration} from '../actions/spirit/motion.mjs'
const sharp=createRequire(new URL('../walk-16/package.json',import.meta.url))('sharp')
const file=name=>new URL(name,import.meta.url).pathname
const {frames}=JSON.parse(await readFile(file('../actions/spirit/frames.json')))
const delay=frames.map(f=>f.ms)
const frameSize=width*height*3
const opts={animated:true,limitInputPixels:width*height*frames.length}

async function check(mode){
  const name=file('home-'+mode+'.webp')
  const meta=await sharp(name,opts).metadata()
  assert.equal(meta.loop,0)
  assert.equal(meta.width,width)
  assert.equal(meta.pageHeight,height)
  assert.deepEqual(meta.delay,delay)
  assert.equal(delay.reduce((a,b)=>a+b),duration)
  const bytes=await sharp(name,opts).removeAlpha().raw().toBuffer()
  assert.equal(bytes.length,frameSize*delay.length)
  const page=i=>bytes.subarray(i*frameSize,(i+1)*frameSize)
  const start=page(0)
  const boundary=width*304*3
  // Check every decoded page. A small margin allows for WebP block edges.
  const changes=[]
  for(let i=0;i<delay.length;i++){
    const now=page(i),next=page((i+1)%delay.length)
    assert(now.subarray(boundary).equals(start.subarray(boundary)),'moving UI area '+i)
    let diff=0
    for(let j=0;j<boundary;j++)diff+=Math.abs(now[j]-next[j])
    changes.push(diff/boundary)
  }
  const seam=changes.at(-1),median=changes.toSorted((a,b)=>a-b)[Math.floor(changes.length/2)]
  assert(seam<median,'abrupt loop')
  console.log(mode,'stationary below row 304, seam / median',seam,median)
  const gif=file('preview-'+mode+'.gif')
  await sharp(name,opts).resize(640,360).gif({loop:0,delay,effort:2,dither:.22}).toFile(gif)
  const out=await sharp(gif,{animated:true}).metadata()
  assert.equal(out.loop,0)
  assert.equal(out.width,640)
  assert.equal(out.pageHeight,360)
  assert.deepEqual(out.delay,delay)
  console.log(gif,out.pages,'frames')
}
for(const mode of ['dark','light'])await check(mode)
