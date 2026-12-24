import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {frames,typeFrame,times} from '../walk-16/source.mjs'
import {studyTimeline} from '../actions/patrol.mjs'
import {sample,duration} from '../actions/spirit/motion.mjs'
import {tickMs} from '../walk-16/patrol.mjs'

// Read the accepted paw contact corrections instead of re-estimating them
// after scaling. The original drawing and timing stay in composer coordinates.
export async function timeline(){
  const clock=sample(await studyTimeline(frames,typeFrame,times))
  const track=JSON.parse(await readFile(new URL('../actions/spirit/frames.json',import.meta.url)))
  assert.equal(clock.length,track.frames.length)
  let time=0
  for(const [i,f] of clock.entries()){
    const {ms,x,y}=track.frames[i]
    assert.equal(Math.round(f.tick*tickMs),time)
    assert.equal(f.duration,ms)
    assert(Math.abs(x-f.spirit.x)<.01)
    f.spirit.head=784-y
    time+=ms
  }
  assert.equal(time,duration)
  return clock
}
