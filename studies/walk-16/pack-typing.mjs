import sharp from 'sharp'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {typingTicks,percent,codeEnd} from './patrol.mjs'

const path='../actions/typing/'
const {delay}=await sharp(path+'typing.webp',{animated:true}).metadata()
const times=typingTicks(delay)
const cols=11,rows=10
assert.equal(times.length,cols*rows)
const atlas=sharp(path+'sequence.png')
const {width,height}=await atlas.metadata()
assert.deepEqual([width,height],[444*cols,444*rows])
const strip=await atlas.resize(222*cols).png({palette:true,colours:256,dither:.22,effort:5}).toBuffer()
const rules=times.map((t,i)=>`        ${percent(t)}% { opacity: 1; transform: translate(${-(i%cols)*148}px, ${-Math.floor(i/cols)*148}px); }`)
const keyframes=`@keyframes typing {
        0%, ${percent(codeEnd)}%, 100% { opacity: 0; transform: translate(0px, 0px); }
${rules.join('\n')}
      }`
for(const mode of ['dark','light']){
  const file='../../assets/chat-column-'+mode+'.svg'
  const svg=await readFile(file,'utf8')
  const result=svg.replace(/@keyframes typing \{[^]*?\n      \}/,keyframes)
    .replace(/(<image class="typing"[^>]+href=")[^"]*"/,`$1data:image/png;base64,${strip.toString('base64')}"`)
  assert(result.includes(keyframes)&&result.includes(strip.toString('base64')))
  await writeFile(file,result)
  console.log(mode,result.length,'bytes')
}
