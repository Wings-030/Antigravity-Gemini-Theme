/**
 * Export full-frame, high-resolution sprite sheets and timeline manifest
 * for the v2.0 Gemini Starlight HD Companion Overlay (`assets/pet-hd/`).
 *
 * Unlike native SVG wallpapers (capped at 512 KiB with Base64 bloat),
 * the Sidecar WebView overlay loads local WebP sprite sheets directly at
 * crisp 222x222 px per frame (1.5x Retina for 148px display, zero dropped frames)
 * alongside the procedural 60fps vector Star Spirit rig.
 *
 * Usage:
 *   node scripts/export_hd_pet.mjs
 */
import {createRequire} from 'node:module'
import {mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = path.join(ROOT, 'assets', 'pet-hd')
const sharp = createRequire(path.join(ROOT, 'studies/walk-16/package.json'))('sharp')

mkdirSync(OUT_DIR, {recursive: true})

const CELL_PX = 222 // Exact native size of walk-poses; clean 2:1 Lanczos downscale from 444px action masters
const LOGICAL_CELL = 148
const WEBP_OPTS = {quality: 92, alphaQuality: 96, effort: 5, smartSubsample: true}

async function exportSheet({name, input, cols, rows, targetW, targetH, qualityOpts = WEBP_OPTS}) {
  const outPath = path.join(OUT_DIR, `${name}.webp`)
  let pipe = sharp(input, {limitInputPixels: false}).ensureAlpha()
  const meta = await sharp(input, {limitInputPixels: false}).metadata()
  if (targetW && targetH && (meta.width !== targetW || meta.height !== targetH)) {
    pipe = pipe.resize(targetW, targetH, {kernel: sharp.kernel.lanczos3})
  }
  const info = await pipe.webp(qualityOpts).toFile(outPath)
  console.log(`  [hd] ${name}.webp -> ${info.width}x${info.height} (${(info.size / 1024).toFixed(1)} KiB)`)
  return {
    file: `${name}.webp`,
    width: info.width,
    height: info.height,
    cols,
    rows,
    cellW: Math.round(info.width / cols),
    cellH: Math.round(info.height / rows),
    bytes: info.size,
  }
}

async function main() {
  console.log('Exporting Gemini Starlight v2.0 HD pet sprite sheets...')

  const v104 = readFileSync(path.join(ROOT, 'studies/walk-16/v1.0.4.svg'), 'utf8')
  const v104Imgs = Object.fromEntries(
    [...v104.matchAll(/<image class="([^"]+)"[^>]+href="data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)"/g)]
      .map(([, k, b64]) => [k, Buffer.from(b64, 'base64')])
  )

  const turnJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/turn/frames.json'), 'utf8'))
  const celJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/celebrate/frames.json'), 'utf8'))
  const restJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/rest/frames.json'), 'utf8'))
  const peaceJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/peace/frames.json'), 'utf8'))
  const {duration: typingDurs, start: typingStart, columns: typingCols, turns: typingTurns} =
    await import(new URL('../studies/actions/typing/timeline.mjs', import.meta.url))
  const {tickMs, codeStart, codeEnd, typingTicks} =
    await import(new URL('../studies/walk-16/patrol.mjs', import.meta.url))

  const sheets = {}
  sheets.walkPoses = await exportSheet({
    name: 'walk-poses',
    input: v104Imgs['walk-poses'],
    cols: 16,
    rows: 1,
    targetW: 16 * CELL_PX,
    targetH: 1 * CELL_PX,
  })
  // Face overlay: keep crisp 144x108 (3x Retina for 48x36 logical face rect)
  sheets.walkFeatures = await exportSheet({
    name: 'walk-features',
    input: v104Imgs['walk-features'],
    cols: 16,
    rows: 6,
    targetW: 2304,
    targetH: 648,
  })
  sheets.typing = await exportSheet({
    name: 'typing',
    input: path.join(ROOT, 'studies/actions/typing/sequence.png'),
    cols: typingCols,
    rows: 10,
    targetW: typingCols * CELL_PX,
    targetH: 10 * CELL_PX,
  })
  sheets.turn = await exportSheet({
    name: 'turn',
    input: path.join(ROOT, 'studies/actions/turn/sequence.png'),
    cols: turnJson.columns,
    rows: 11,
    targetW: turnJson.columns * CELL_PX,
    targetH: 11 * CELL_PX,
  })
  sheets.celebrate = await exportSheet({
    name: 'celebrate',
    input: path.join(ROOT, 'studies/actions/celebrate/sequence.png'),
    cols: celJson.columns,
    rows: 6,
    targetW: celJson.columns * CELL_PX,
    targetH: 6 * CELL_PX,
  })
  sheets.rest = await exportSheet({
    name: 'rest',
    input: path.join(ROOT, 'studies/actions/rest/sequence.png'),
    cols: restJson.columns,
    rows: 5,
    targetW: restJson.columns * CELL_PX,
    targetH: 5 * CELL_PX,
  })
  sheets.peace = await exportSheet({
    name: 'peace',
    input: path.join(ROOT, 'studies/actions/peace/sequence.png'),
    cols: peaceJson.columns,
    rows: 5,
    targetW: peaceJson.columns * CELL_PX,
    targetH: 5 * CELL_PX,
  })

  // Compute exact normalized typing frame durations aligned with the 21.6s patrol
  const riseMs = turnJson.rise.reduce((a, f) => a + f.ms, 0)
  const typingSpan = (codeEnd - codeStart) * tickMs - riseMs
  const tTicks = typingTicks(typingDurs)
  const typingPatrolDurs = []
  let acc = 0
  for (let k = 0; k < tTicks.length; k++) {
    const endFrac = ((tTicks[k + 1] ?? codeEnd) - codeStart) / (codeEnd - codeStart)
    const dur = Math.round(endFrac * typingSpan / 10) * 10 - acc
    typingPatrolDurs.push(dur)
    acc += dur
  }

  // Typing slice indices:
  //   0..33   (down + opening laptop)
  //   34..73  (active 40-frame typing loop with blink/wink/smile/fang)
  //   74..109 (closing laptop + rising)
  const typingLoopStart = typingStart // 34
  const typingLoopEnd = typingStart + 40 // 74

  const manifest = {
    version: '2.0.0',
    logicalCell: LOGICAL_CELL,
    faceRect: {x: 58, y: 30, w: 48, h: 36},
    patrolDurationMs: 21600,
    sheets,
    clips: {
      patrolOut: turnJson.out,
      patrolRise: turnJson.rise,
      patrolBack: turnJson.back,
      typing: {
        patrolDurs: typingPatrolDurs,
        nativeDurs: typingDurs,
        enterEnd: typingLoopStart,
        loopStart: typingLoopStart,
        loopEnd: typingLoopEnd,
        totalFrames: typingDurs.length,
        turns: typingTurns,
      },
      celebrate: celJson.frames,
      rest: restJson.frames,
      peace: peaceJson.frames,
    },
  }

  const manifestPath = path.join(OUT_DIR, 'manifest.json')
  writeFileSync(manifestPath, JSON.stringify(manifest), 'utf8')

  const totalBytes = Object.values(sheets).reduce((s, x) => s + x.bytes, 0) + statSync(manifestPath).size
  console.log(`Done! Total HD pack size: ${(totalBytes / 1024 / 1024).toFixed(2)} MiB (zero dropped frames, ${CELL_PX}x${CELL_PX}px/frame)`)
}

await main()
