/**
 * Optimize v1.1.0 animated theme wallpapers to fit Antigravity's hard asset limits:
 *   - Animated SVG (`assets/chat-column-*.svg`): <= 512 KiB
 *   - Animated WebP (`assets/home-*.webp`):      <= 4 MiB
 *
 * Usage (from repository root, Node 22+ with `npm ci --prefix studies/walk-16`):
 *   node scripts/optimize_assets.mjs          # optimize both composer SVGs and Home WebPs
 *   node scripts/optimize_assets.mjs --svg    # optimize composer SVGs only
 *   node scripts/optimize_assets.mjs --home   # optimize Home WebPs only
 */
import {createRequire} from 'node:module'
import {readFileSync, statSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const sharp = createRequire(path.join(ROOT, 'studies/walk-16/package.json'))('sharp')

const SVG_HARD_LIMIT = 512 * 1024
const SVG_TARGET_LIMIT = 510 * 1024
const WEBP_HARD_LIMIT = 4 * 1024 * 1024
const WEBP_TARGET_LIMIT = 4 * 1024 * 1024 - 16384
const DURATION = 21600

const args = new Set(process.argv.slice(2))
const runSvg = args.size === 0 || args.has('--svg')
const runHome = args.size === 0 || args.has('--home')

function nearest(val, allowed) {
  let best = allowed[0], bd = Math.abs(val - best)
  for (const a of allowed) {
    const d = Math.abs(val - a)
    if (d < bd) { bd = d; best = a }
  }
  return best
}

function simplifyPath(pts, epsPx) {
  const full = [...pts]
  if (full.at(-1).p < 100) full.push({p: 100, x: full[0].x, y: full[0].y})
  function rdp(arr) {
    if (arr.length <= 2) return arr
    const a = arr[0], b = arr[arr.length - 1], dp = b.p - a.p
    let maxErr = -1, idx = -1
    for (let i = 1; i < arr.length - 1; i++) {
      const t = dp > 0 ? (arr[i].p - a.p) / dp : 0
      const err = Math.hypot(arr[i].x - (a.x + (b.x - a.x) * t), arr[i].y - (a.y + (b.y - a.y) * t))
      if (err > maxErr) { maxErr = err; idx = i }
    }
    if (maxErr > epsPx) return [...rdp(arr.slice(0, idx + 1)).slice(0, -1), ...rdp(arr.slice(idx))]
    return [a, b]
  }
  return rdp(full)
}

const fmt = (n, d = 1) => {
  const s = n.toFixed(d).replace(/\.?0+$/, '')
  return s === '-0' ? '0' : s
}
const cssPath = (name, pts) =>
  `@keyframes ${name}{${pts.map(k => `${fmt(k.p, 2)}%{transform:translate(${fmt(k.x, 1)}px,${fmt(k.y, 1)}px)}`).join('')}}`

async function loadSheet(source, cols) {
  const {data, info} = await sharp(source, {limitInputPixels: false})
    .ensureAlpha().raw().toBuffer({resolveWithObject: true})
  const cell = info.width / cols
  return {
    cell, cols,
    get(i) {
      const col = i % cols, row = Math.floor(i / cols)
      const out = Buffer.allocUnsafe(cell * cell * 4)
      const stride = info.width * 4, rb = cell * 4
      for (let y = 0; y < cell; y++) {
        data.copy(out, y * rb, (row * cell + y) * stride + col * rb, (row * cell + y) * stride + col * rb + rb)
      }
      return {buf: out, w: cell, h: cell}
    }
  }
}

async function optimizeHome() {
  for (const mode of ['dark', 'light']) {
    const src = path.join(ROOT, `studies/home/home-${mode}.webp`)
    const dst = path.join(ROOT, `assets/home-${mode}.webp`)
    const meta = await sharp(src, {animated: true, limitInputPixels: false}).metadata()
    console.log(`[home-${mode}] source: ${meta.width}x${meta.pageHeight}, ${meta.pages} frames, ${statSync(src).size} B`)

    let ok = false
    for (const q of [76, 70, 64, 58, 52]) {
      const info = await sharp(src, {animated: true, limitInputPixels: false})
        .webp({quality: q, effort: 5, smartSubsample: true, loop: 0, delay: meta.delay})
        .toFile(dst)
      console.log(`  q=${q} -> ${info.size} B (${(info.size / 1024 / 1024).toFixed(2)} MiB)`)
      if (info.size <= WEBP_TARGET_LIMIT) {
        if (info.size > WEBP_HARD_LIMIT) throw new Error(`${dst} exceeds 4 MiB limit`)
        ok = true
        break
      }
    }
    if (!ok) throw new Error(`Could not compress home-${mode}.webp under 4 MiB`)
  }
}

async function optimizeComposerSvgs() {
  const v104 = readFileSync(path.join(ROOT, 'studies/walk-16/v1.0.4.svg'), 'utf8')
  const v104Imgs = Object.fromEntries(
    [...v104.matchAll(/<image class="([^"]+)"[^>]+href="data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)"/g)]
      .map(([, k, b64]) => [k, Buffer.from(b64, 'base64')])
  )

  const turnJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/turn/frames.json'), 'utf8'))
  const celJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/celebrate/frames.json'), 'utf8'))
  const restJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/rest/frames.json'), 'utf8'))
  const peaceJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/peace/frames.json'), 'utf8'))
  const spiritJson = JSON.parse(readFileSync(path.join(ROOT, 'studies/actions/spirit/frames.json'), 'utf8'))

  const {duration: typingDurs} = await import(new URL('../studies/actions/typing/timeline.mjs', import.meta.url))
  const {tickMs, codeStart, codeEnd, typingTicks} = await import(new URL('../studies/walk-16/patrol.mjs', import.meta.url))

  const [walkPosesSheet, typingSheet, turnSheet, celSheet, restSheet, peaceSheet] = await Promise.all([
    loadSheet(v104Imgs['walk-poses'], 16),
    loadSheet(v104Imgs['typing'], 11),
    loadSheet(path.join(ROOT, 'studies/actions/turn/sequence.png'), turnJson.columns),
    loadSheet(path.join(ROOT, 'studies/actions/celebrate/sequence.png'), celJson.columns),
    loadSheet(path.join(ROOT, 'studies/actions/rest/sequence.png'), restJson.columns),
    loadSheet(path.join(ROOT, 'studies/actions/peace/sequence.png'), peaceJson.columns),
  ])

  // Build balanced 6-scene semantic timeline (expression-isolated, ~120 unique cat tiles)
  const events = []
  let ms = 0
  const push = (dur, x, translateY, key, face = null) => {
    events.push({ms, dur, x, translateY, key, face})
    ms += dur
  }

  // Scene 1: out (0..3960ms) — 8 clean calm strides (12.5 FPS) + 8-column face overlay
  const outStartKeys = [0, 3, 6]
  const outEndKeys = [11, 16, 20]
  for (const f of turnJson.out) {
    const x = 220 + f.x
    if (f.walk !== undefined) {
      const col = f.walk % 16, row = Math.floor(f.walk / 16)
      const halfIdx = Math.floor(col / 2)
      push(f.ms, x, 0, `walk:${halfIdx * 2}`, {col: halfIdx, row})
    } else if (f.tile <= 8) {
      push(f.ms, x, 0, `turn:${nearest(f.tile, outStartKeys)}`)
    } else {
      push(f.ms, x, 0, `turn:${nearest(f.tile, outEndKeys)}`)
    }
  }

  // Scene 2: typing (3960..10800ms)
  const riseMs = turnJson.rise.reduce((a, f) => a + f.ms, 0)
  const typingSpan = (codeEnd - codeStart) * tickMs - riseMs
  const tTicks = typingTicks(typingDurs)
  const startTypingMs = ms

  const mapTypingIdx = (k) => {
    if (k <= 9) return nearest(k, [1, 3, 5, 7, 9])
    if (k <= 21) return nearest(k, [11, 13, 15, 17, 19, 21])
    if (k <= 25) return k <= 23 ? 23 : 25
    if (k <= 33) return nearest(k, [27, 29, 31, 33])
    const i = k - 34
    if (i <= 8 || (i >= 11 && i <= 17)) return [34, 36, 38, 40][i % 4]
    if (i === 9 || i === 10) return 43
    if (i >= 18 && i <= 22) return nearest(k, [52, 54, 56])
    if (i >= 23 && i <= 28) return k <= 58 ? 58 : (k <= 60 ? 59 : 61)
    if (i === 35 || i === 36) return 69
    if (i <= 39) return [64, 66, 68][i % 3]
    if (k <= 81) return nearest(k, [75, 77, 79, 81])
    return nearest(k, [83, 86, 90, 94, 98, 101, 104, 108])
  }
  for (let k = 0; k < tTicks.length; k++) {
    const endFrac = ((tTicks[k + 1] ?? codeEnd) - codeStart) / (codeEnd - codeStart)
    const dur = startTypingMs + Math.round(endFrac * typingSpan / 10) * 10 - ms
    push(dur, 620, 0, `type:${mapTypingIdx(k)}`)
  }
  for (const f of turnJson.rise) {
    push(f.ms, 620 + f.x, 0, f.tile === 0 ? 'turn:0' : `turn:${nearest(f.tile, [24, 27, 29])}`)
  }

  // Scene 3: celebrate (10800..12960ms)
  const celKeys = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32]
  for (let i = 0; i < celJson.frames.length; i++) {
    push(celJson.frames[i].ms, 620, celJson.frames[i].translateY, `cel:${nearest(i, celKeys)}`)
  }

  // Scene 4: back (12960..16920ms, non-mirrored left-facing!)
  const backStartKeys = [32, 35, 38]
  const leftWalkCalmKeys = [39, 41, 43, 45, 47, 49, 51, 53]
  const backEndKeys = [61, 65, 69]
  for (const f of turnJson.back) {
    let tile
    if (f.tile === 0) tile = 0
    else if (f.tile <= 38) tile = nearest(f.tile, backStartKeys)
    else if (f.tile <= 54) tile = nearest(f.tile, leftWalkCalmKeys)
    else if (f.tile === 55 || f.tile === 56) tile = 55
    else if (f.tile === 57 || f.tile === 58) tile = 57
    else tile = nearest(f.tile, backEndKeys)
    push(f.ms, 620 + f.x, 0, `turn:${tile}`)
  }

  // Scene 5: rest (16920..19440ms)
  const restKeys = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 24]
  for (let i = 0; i < restJson.frames.length; i++) {
    push(restJson.frames[i].ms, 220, restJson.frames[i].translateY, `rest:${nearest(i, restKeys)}`)
  }

  // Scene 6: peace (19440..21600ms)
  const peaceKeys = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25]
  for (let i = 0; i < peaceJson.frames.length; i++) {
    push(peaceJson.frames[i].ms, 220, peaceJson.frames[i].translateY, `peace:${nearest(i, peaceKeys)}`)
  }
  if (ms !== DURATION) throw new Error(`Timeline mismatch: ${ms} != ${DURATION}`)

  function getTileRaw(key) {
    const [kind, numStr] = key.split(':')
    const idx = parseInt(numStr, 10)
    if (kind === 'walk') return walkPosesSheet.get(idx)
    if (kind === 'type') return typingSheet.get(idx)
    if (kind === 'turn') return turnSheet.get(idx)
    if (kind === 'cel') return celSheet.get(idx)
    if (kind === 'rest') return restSheet.get(idx)
    if (kind === 'peace') return peaceSheet.get(idx)
    throw new Error(`Unknown key: ${key}`)
  }

  // Build 8-column walk-features face overlay (even columns 0,2,...,14)
  async function buildHalfFaceStrip(scale, q, aq) {
    const {data, info} = await sharp(v104Imgs['walk-features']).ensureAlpha().raw().toBuffer({resolveWithObject: true})
    const cw = info.width / 16, ch = info.height
    const layers = []
    for (let h = 0; h < 8; h++) {
      const strip = await sharp(data, {raw: {width: info.width, height: info.height, channels: 4}})
        .extract({left: h * 2 * cw, top: 0, width: cw, height: ch})
        .png().toBuffer()
      layers.push({input: strip, left: h * cw, top: 0})
    }
    const combined = await sharp({create: {width: cw * 8, height: ch, channels: 4, background: '#00000000'}})
      .composite(layers).png().toBuffer()
    return sharp(combined)
      .resize(Math.round(384 * scale), Math.round(216 * scale), {kernel: sharp.kernel.lanczos3})
      .webp({quality: q, alphaQuality: aq, effort: 6, smartSubsample: true})
      .toBuffer()
  }

  // Decode spirit.webp (524 frames) directly and select 18 medoid poses
  const spReelPath = path.join(ROOT, 'studies/actions/spirit/spirit.webp')
  const spPixels = await sharp(spReelPath, {animated: true, limitInputPixels: false})
    .resize(198, 258).ensureAlpha().raw().toBuffer()
  const spStride = 198 * 258 * 4
  const spCount = spiritJson.frames.length
  const spTiles = [], spThumbs = []
  let spMs = 0
  const spSeq = []
  let spRestIdx = 0
  for (let i = 0; i < spCount; i++) {
    if (spMs <= 6200) spRestIdx = i
    spSeq.push({p: 100 * spMs / DURATION, idx: i, x: spiritJson.frames[i].x - 66, y: 614})
    spMs += spiritJson.frames[i].ms
    const buf = spPixels.subarray(i * spStride, (i + 1) * spStride)
    spTiles.push(buf)
    const th = await sharp(buf, {raw: {width: 198, height: 258, channels: 4}}).resize(24, 24, {fit: 'fill'}).raw().toBuffer()
    const arr = new Float32Array(24 * 24 * 4)
    for (let j = 0; j < th.length; j += 4) {
      const a = th[j + 3] / 255
      arr[j] = th[j] * a; arr[j + 1] = th[j + 1] * a; arr[j + 2] = th[j + 2] * a; arr[j + 3] = th[j + 3] * 1.2
    }
    spThumbs.push(arr)
  }

  const dist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d } return s }
  function selectSpirit(K) {
    const must = [spRestIdx]
    for (const pct of [0, 8, 20, 30, 50, 54, 58, 65, 78, 84, 91, 95]) {
      const k = spSeq.find(f => f.p >= pct)
      if (k) must.push(k.idx)
    }
    const sel = [...new Set(must)]
    const minD = new Float64Array(spCount).fill(Infinity)
    for (const s of sel) for (let u = 0; u < spCount; u++) minD[u] = Math.min(minD[u], dist(spThumbs[u], spThumbs[s]))
    while (sel.length < K) {
      let best = -1, bestD = -1
      for (let u = 0; u < spCount; u++) if (minD[u] > bestD) { bestD = minD[u]; best = u }
      if (best === -1 || bestD === 0) break
      sel.push(best)
      for (let u = 0; u < spCount; u++) minD[u] = Math.min(minD[u], dist(spThumbs[u], spThumbs[best]))
    }
    const map = new Int32Array(spCount)
    for (let u = 0; u < spCount; u++) {
      let bp = 0, bd = Infinity
      for (let i = 0; i < sel.length; i++) { const d = dist(spThumbs[u], spThumbs[sel[i]]); if (d < bd) { bd = d; bp = i } }
      map[u] = bp
    }
    return {sel, map}
  }

  // Smooth 60 FPS paths via RDP simplification
  const catPathSimple = simplifyPath(events.map(e => ({p: 100 * e.ms / DURATION, x: e.x - 74, y: 640 + e.translateY})), 0.5)
  const spPathSimple = simplifyPath(spSeq.map(e => ({p: e.p, x: e.x, y: e.y})), 0.6)
  const glowPathSimple = simplifyPath(events.map(e => ({p: 100 * e.ms / DURATION, x: e.x - 30, y: 0})), 0.8)

  const gradientsDark = v104.slice(0, v104.indexOf('<clipPath'))
  const starsDark = v104.match(/<(?:path|circle) class="twinkle-[abc]"[^>]+>/g).join('')
  const toLight = t => t.replaceAll('#9B8CFF', '#A78BFA').replaceAll('#38BDF8', '#93C5FD')
    .replaceAll('#7DD3FC', '#818CF8').replaceAll('#FDE047', '#E5B869')
    .replace('stop-opacity="0.28"', 'stop-opacity="0.18"').replaceAll('stop-opacity="0.38"', 'stop-opacity="0.30"')

  const uniqueKeys = [...new Set(events.map(e => e.key))]
  const keyToIdx = new Map(uniqueKeys.map((k, i) => [k, i]))
  const catCols = Math.ceil(Math.sqrt(uniqueKeys.length))
  const catRows = Math.ceil(uniqueKeys.length / catCols)

  const candidates = [
    {catPx: 84, catQ: 64, catAQ: 72, spK: 18, spW: 70, spH: 91, spQ: 66, spAQ: 74, faceScale: 0.85, faceQ: 74, faceAQ: 82},
    {catPx: 84, catQ: 63, catAQ: 72, spK: 18, spW: 70, spH: 91, spQ: 64, spAQ: 72, faceScale: 0.85, faceQ: 72, faceAQ: 80},
    {catPx: 84, catQ: 62, catAQ: 70, spK: 16, spW: 68, spH: 89, spQ: 64, spAQ: 72, faceScale: 0.85, faceQ: 72, faceAQ: 80},
  ]

  for (const cfg of candidates) {
    const catLayers = await Promise.all(uniqueKeys.map(async (key, i) => {
      const raw = getTileRaw(key)
      const input = await sharp(raw.buf, {raw: {width: raw.w, height: raw.h, channels: 4}})
        .resize(cfg.catPx, cfg.catPx, {kernel: sharp.kernel.lanczos3})
        .png().toBuffer()
      return {input, left: (i % catCols) * cfg.catPx, top: Math.floor(i / catCols) * cfg.catPx}
    }))
    const catAtlasBuf = await sharp({create: {width: cfg.catPx * catCols, height: cfg.catPx * catRows, channels: 4, background: '#00000000'}})
      .composite(catLayers)
      .webp({quality: cfg.catQ, alphaQuality: cfg.catAQ, effort: 6, smartSubsample: true})
      .toBuffer()

    const spSel = selectSpirit(cfg.spK)
    const spCols = Math.ceil(Math.sqrt(spSel.sel.length))
    const spRows = Math.ceil(spSel.sel.length / spCols)
    const spLayers = await Promise.all(spSel.sel.map(async (idx, i) => {
      const input = await sharp(spTiles[idx], {raw: {width: 198, height: 258, channels: 4}})
        .resize(cfg.spW, cfg.spH, {kernel: sharp.kernel.lanczos3})
        .png().toBuffer()
      return {input, left: (i % spCols) * cfg.spW, top: Math.floor(i / spCols) * cfg.spH}
    }))
    const spAtlasBuf = await sharp({create: {width: cfg.spW * spCols, height: cfg.spH * spRows, channels: 4, background: '#00000000'}})
      .composite(spLayers)
      .webp({quality: cfg.spQ, alphaQuality: cfg.spAQ, effort: 6, smartSubsample: true})
      .toBuffer()

    const faceBuf = await buildHalfFaceStrip(cfg.faceScale, cfg.faceQ, cfg.faceAQ)

    const catSteps = []
    for (const e of events) {
      const m = keyToIdx.get(e.key)
      if (catSteps.length && catSteps.at(-1).m === m) continue
      catSteps.push({p: 100 * e.ms / DURATION, m})
    }
    const faceSteps = []
    for (const e of events) {
      const st = e.face ? `${e.face.col},${e.face.row}` : 'off'
      if (faceSteps.length && faceSteps.at(-1).st === st) continue
      faceSteps.push({p: 100 * e.ms / DURATION, st, face: e.face})
    }
    const spSteps = []
    for (const k of spSeq) {
      const m = spSel.map[k.idx]
      if (spSteps.length && spSteps.at(-1).m === m) continue
      spSteps.push({p: k.p, m})
    }

    const catRestM = keyToIdx.get('type:34')
    const spRestM = spSel.map[spRestIdx]
    const css = [
      `.c{transform:translate(366px,640px);animation:c ${DURATION}ms linear infinite}`,
      cssPath('c', catPathSimple),
      `.cf{transform:translate(${-(catRestM % catCols) * 148}px,${-Math.floor(catRestM / catCols) * 148}px);animation:cf ${DURATION}ms steps(1,end) infinite}`,
      `@keyframes cf{${catSteps.map(k => `${fmt(k.p, 2)}%{transform:translate(${-(k.m % catCols) * 148}px,${-Math.floor(k.m / catCols) * 148}px)}`).join('')}}`,
      `.wf{opacity:0;animation:wf ${DURATION}ms steps(1,end) infinite}`,
      `@keyframes wf{${faceSteps.map(k => !k.face ? `${fmt(k.p, 2)}%{opacity:0}` : `${fmt(k.p, 2)}%{opacity:1;transform:translate(${-48 * k.face.col}px,${-36 * k.face.row}px)}`).join('')}}`,
      `.s{transform:translate(278px,614px);animation:s ${DURATION}ms linear infinite}`,
      cssPath('s', spPathSimple),
      `.sf{transform:translate(${-(spRestM % spCols) * 132}px,${-Math.floor(spRestM / spCols) * 172}px);animation:sf ${DURATION}ms steps(1,end) infinite}`,
      `@keyframes sf{${spSteps.map(k => `${fmt(k.p, 2)}%{transform:translate(${-(k.m % spCols) * 132}px,${-Math.floor(k.m / spCols) * 172}px)}`).join('')}}`,
      `.g{transform:translate(410px,0px);animation:g ${DURATION}ms linear infinite}`,
      cssPath('g', glowPathSimple),
      `.twinkle-a{animation:tw 2.7s ease-in-out infinite}.twinkle-b{animation:tw 3.6s ease-in-out -.8s infinite}.twinkle-c{animation:tw 2.4s ease-in-out -1.5s infinite}@keyframes tw{0%,100%{opacity:.35}50%{opacity:1}}`,
      `@media (prefers-reduced-motion:reduce){.c,.cf,.wf,.s,.sf,.g,.twinkle-a,.twinkle-b,.twinkle-c{animation:none}.wf{opacity:0}}`
    ].join('')

    const catB64 = catAtlasBuf.toString('base64')
    const spB64 = spAtlasBuf.toString('base64')
    const faceB64 = faceBuf.toString('base64')
    const render = mode => {
      const grad = mode === 'dark' ? gradientsDark : toLight(gradientsDark)
      const stars = mode === 'dark' ? starsDark : toLight(starsDark)
      return `${grad}<clipPath id="cc"><rect width="148" height="148"/></clipPath><clipPath id="fc"><rect x="58" y="30" width="48" height="36"/></clipPath><clipPath id="sc"><rect width="132" height="172"/></clipPath><style>${css}</style></defs>${stars}<rect x="70" y="784" width="700" height="2" rx="1" fill="url(#stardustLine)"/><ellipse class="g" cx="0" cy="780" rx="145" ry="18" fill="url(#floorGlow)"/><g class="s"><g clip-path="url(#sc)"><image class="sf" width="${132 * spCols}" height="${172 * spRows}" href="data:image/webp;base64,${spB64}"/></g></g><g class="c"><g clip-path="url(#cc)"><image class="cf" width="${148 * catCols}" height="${148 * catRows}" href="data:image/webp;base64,${catB64}"/></g><g clip-path="url(#fc)"><image class="wf" x="58" y="30" width="384" height="216" href="data:image/webp;base64,${faceB64}"/></g></g></svg>`
    }

    const darkSvg = render('dark')
    const lightSvg = render('light')
    const darkBytes = Buffer.byteLength(darkSvg, 'utf8')
    const lightBytes = Buffer.byteLength(lightSvg, 'utf8')
    console.log(`[svg] tiles=${uniqueKeys.length} @${cfg.catPx}px q=${cfg.catQ} -> ${(darkBytes / 1024).toFixed(1)} KiB`)
    if (darkBytes <= SVG_TARGET_LIMIT && lightBytes <= SVG_TARGET_LIMIT) {
      if (darkBytes > SVG_HARD_LIMIT || lightBytes > SVG_HARD_LIMIT) throw new Error('SVG exceeds 512 KiB')
      writeFileSync(path.join(ROOT, 'assets/chat-column-dark.svg'), darkSvg, 'utf8')
      writeFileSync(path.join(ROOT, 'assets/chat-column-light.svg'), lightSvg, 'utf8')
      console.log(`[svg] PASS! Wrote dark (${darkBytes} B) & light (${lightBytes} B)`)
      return
    }
  }
  throw new Error('Could not fit composer SVGs under 512 KiB')
}

if (runSvg) await optimizeComposerSvgs()
if (runHome) await optimizeHome()
