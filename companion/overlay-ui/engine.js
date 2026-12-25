/**
 * Gemini Starlight v2.0 HD Companion Engine
 *
 * Renders full-resolution 222x222px WebP sprite sheets on a HiDPI canvas
 * alongside the 60fps procedural vector Star Spirit SVG rig.
 *
 * Driven by:
 *   - Tauri host events (`pet://state`, `pet://config`, `pet://opacity`)
 *   - Standalone browser preview (`?preview=1` with interactive state buttons)
 */
import {SPIRIT_DEFS, patrolSpiritPose, reactiveSpiritPose, renderSpiritGroup} from './spirit-rig.js'

const STAGE_W = 840
const STAGE_H = 210
const RAIL_Y = 198
const LOGICAL_CELL = 148

const params = new URLSearchParams(location.search)
const IS_PREVIEW = params.get('preview') === '1'
if (IS_PREVIEW) document.body.classList.add('preview-mode')

function resolveAssetsBase() {
  const fromQuery = params.get('assets')
  if (fromQuery) return fromQuery
  if (window.__TAURI__) {
    // Tauri v2 maps custom URI schemes to http://<scheme>.localhost on Windows WebView2
    // and <scheme>://localhost on macOS/Linux.
    const isWin = /Windows/i.test(navigator.userAgent)
    return isWin ? 'http://petassets.localhost' : 'petassets://localhost'
  }
  return '../../assets/pet-hd'
}
const ASSETS_BASE = resolveAssetsBase()

const stageWrap = document.getElementById('stage-wrap')
const spiritSvg = document.getElementById('spirit-layer')
const catCanvas = document.getElementById('cat-canvas')
const ctx = catCanvas.getContext('2d')
const statusEl = document.getElementById('preview-status')

spiritSvg.setAttribute('viewBox', `0 0 ${STAGE_W} ${STAGE_H}`)
spiritSvg.innerHTML = `${SPIRIT_DEFS}<g id="spirit-root"></g>`
const spiritRoot = spiritSvg.querySelector('#spirit-root')

let manifest = null
const images = {}

// Live engine state
const state = {
  mode: 'patrol',        // 'patrol' | 'working' | 'celebrate' | 'greet' | 'rest'
  subPhase: 'loop',      // for 'working': 'enter' -> 'loop' -> 'exit'
  pendingMode: null,
  theme: 'dark',         // 'dark' | 'light'
  scale: 1.0,
  anchorX: 520,          // resting/working x on stage (out of 840)
  patrolMs: 0,
  clipMs: 0,
  stateElapsedMs: 0,
  lastActivityAt: performance.now(),
  manualLock: IS_PREVIEW,
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load ${url}`))
    img.src = url
  })
}

// Build complete zero-dropped-frame 21.6s patrol timeline from manifest
function buildPatrolTimeline(m) {
  const events = []
  let ms = 0
  const push = (dur, x, translateY, sheet, tile, face = null) => {
    events.push({start: ms, end: ms + dur, dur, x, translateY, sheet, tile, face})
    ms += dur
  }

  // Scene 1: out (0..3960ms)
  for (const f of m.clips.patrolOut) {
    const x = 220 + f.x
    if (f.walk !== undefined) {
      const col = f.walk % 16, row = Math.floor(f.walk / 16)
      push(f.ms, x, 0, 'walkPoses', col, {col, row})
    } else {
      push(f.ms, x, 0, 'turn', f.tile)
    }
  }
  // Scene 2: typing (3960..10800ms)
  const tDurs = m.clips.typing.patrolDurs
  for (let k = 0; k < tDurs.length; k++) {
    push(tDurs[k], 620, 0, 'typing', k)
  }
  for (const f of m.clips.patrolRise) {
    push(f.ms, 620 + f.x, 0, 'turn', f.tile)
  }
  // Scene 3: celebrate (10800..12960ms)
  for (let i = 0; i < m.clips.celebrate.length; i++) {
    const f = m.clips.celebrate[i]
    push(f.ms, 620, f.translateY, 'celebrate', i)
  }
  // Scene 4: non-mirrored left return (12960..16920ms)
  for (const f of m.clips.patrolBack) {
    push(f.ms, 620 + f.x, 0, 'turn', f.tile)
  }
  // Scene 5: rest (16920..19440ms)
  for (let i = 0; i < m.clips.rest.length; i++) {
    const f = m.clips.rest[i]
    push(f.ms, 220, f.translateY, 'rest', i)
  }
  // Scene 6: peace (19440..21600ms)
  for (let i = 0; i < m.clips.peace.length; i++) {
    const f = m.clips.peace[i]
    push(f.ms, 220, f.translateY, 'peace', i)
  }
  return {events, totalMs: ms}
}

let patrolTimeline = null

function samplePatrol(ms) {
  const t = ((ms % patrolTimeline.totalMs) + patrolTimeline.totalMs) % patrolTimeline.totalMs
  const evs = patrolTimeline.events
  // Binary search active frame
  let lo = 0, hi = evs.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (evs[mid].end <= t) lo = mid + 1
    else hi = mid
  }
  const cur = evs[lo]
  const next = evs[(lo + 1) % evs.length]
  const frac = cur.dur > 0 ? Math.min(1, Math.max(0, (t - cur.start) / cur.dur)) : 0
  const x = cur.x + (next.x - cur.x) * frac
  const y = cur.translateY + (next.translateY - cur.translateY) * frac
  return {sheet: cur.sheet, tile: cur.tile, face: cur.face, x, translateY: y}
}

function sampleClip(frames, ms, loop = false) {
  const total = frames.reduce((s, f) => s + (typeof f === 'number' ? f : f.ms), 0)
  let t = loop ? (ms % total) : Math.min(ms, total - 1)
  let acc = 0
  for (let i = 0; i < frames.length; i++) {
    const dur = typeof frames[i] === 'number' ? frames[i] : frames[i].ms
    if (t < acc + dur || i === frames.length - 1) {
      return {
        index: i,
        translateY: typeof frames[i] === 'number' ? 0 : (frames[i].translateY || 0),
        done: !loop && ms >= total,
      }
    }
    acc += dur
  }
  return {index: 0, translateY: 0, done: true}
}

export function setPetMode(nextMode, {manual = false} = {}) {
  if (manual) state.manualLock = true
  state.lastActivityAt = performance.now()

  if (nextMode === state.mode && !state.pendingMode) return

  // Graceful sit/stand transitions around `working`
  if (state.mode === 'working' && state.subPhase === 'loop' && nextMode !== 'working') {
    state.subPhase = 'exit'
    state.pendingMode = nextMode
    state.clipMs = 0
    return
  }

  state.mode = nextMode
  state.pendingMode = null
  state.clipMs = 0
  state.stateElapsedMs = 0
  state.subPhase = nextMode === 'working' ? 'enter' : 'loop'
  updateHudButtons()
}

function updateHudButtons() {
  if (!IS_PREVIEW) return
  for (const btn of document.querySelectorAll('#preview-hud button[data-state]')) {
    btn.classList.toggle('active', btn.dataset.state === state.mode)
  }
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const rect = catCanvas.getBoundingClientRect()
  const w = Math.max(1, Math.round(rect.width * dpr))
  const h = Math.max(1, Math.round(rect.height * dpr))
  if (catCanvas.width !== w || catCanvas.height !== h) {
    catCanvas.width = w
    catCanvas.height = h
  }
}

function drawSprite(sheetName, tileIdx, x, y, drawSize) {
  const meta = manifest.sheets[sheetName]
  const img = images[sheetName]
  if (!meta || !img) return
  const col = tileIdx % meta.cols
  const row = Math.floor(tileIdx / meta.cols)
  ctx.drawImage(
    img,
    col * meta.cellW, row * meta.cellH, meta.cellW, meta.cellH,
    x, y, drawSize, drawSize
  )
}

function drawWalkFace(face, catLeft, catTop, drawSize) {
  if (!face) return
  const meta = manifest.sheets.walkFeatures
  const img = images.walkFeatures
  const fr = manifest.faceRect
  const ratio = drawSize / LOGICAL_CELL
  ctx.drawImage(
    img,
    face.col * meta.cellW, face.row * meta.cellH, meta.cellW, meta.cellH,
    catLeft + fr.x * ratio, catTop + fr.y * ratio, fr.w * ratio, fr.h * ratio
  )
}

function drawFloorGlow(centerX, lift) {
  const isLight = state.theme === 'light'
  const r = (isLight ? 72 : 84) * (1 - 0.15 * lift)
  const g = ctx.createRadialGradient(centerX, RAIL_Y - 2, 4, centerX, RAIL_Y - 2, r)
  if (isLight) {
    g.addColorStop(0, `rgba(139, 124, 246, ${(0.22 - 0.08 * lift).toFixed(3)})`)
    g.addColorStop(1, 'rgba(139, 124, 246, 0)')
  } else {
    g.addColorStop(0, `rgba(155, 140, 255, ${(0.34 - 0.14 * lift).toFixed(3)})`)
    g.addColorStop(1, 'rgba(155, 140, 255, 0)')
  }
  ctx.save()
  ctx.translate(centerX, RAIL_Y - 2)
  ctx.scale(1, 0.18)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

let lastNow = performance.now()
function frame(now) {
  requestAnimationFrame(frame)
  if (!manifest) return

  const dt = Math.min(64, Math.max(0, now - lastNow))
  lastNow = now
  state.clipMs += dt
  state.stateElapsedMs += dt

  let catPose = null
  let spiritPose = null

  if (state.mode === 'patrol') {
    state.patrolMs = (state.patrolMs + dt) % patrolTimeline.totalMs
    catPose = samplePatrol(state.patrolMs)
    spiritPose = patrolSpiritPose(state.patrolMs)
  } else if (state.mode === 'working') {
    const tClip = manifest.clips.typing
    const anchorX = state.anchorX
    if (state.subPhase === 'enter') {
      const enterDurs = tClip.nativeDurs.slice(0, tClip.enterEnd)
      const s = sampleClip(enterDurs, state.clipMs, false)
      catPose = {sheet: 'typing', tile: s.index, face: null, x: anchorX, translateY: 0}
      if (s.done) {
        state.subPhase = 'loop'
        state.clipMs = 0
      }
    } else if (state.subPhase === 'loop') {
      const loopDurs = tClip.nativeDurs.slice(tClip.loopStart, tClip.loopEnd)
      const s = sampleClip(loopDurs, state.clipMs, true)
      catPose = {sheet: 'typing', tile: tClip.loopStart + s.index, face: null, x: anchorX, translateY: 0}
    } else if (state.subPhase === 'exit') {
      const exitDurs = tClip.nativeDurs.slice(tClip.loopEnd)
      const s = sampleClip(exitDurs, state.clipMs, false)
      catPose = {sheet: 'typing', tile: tClip.loopEnd + s.index, face: null, x: anchorX, translateY: 0}
      if (s.done) {
        const next = state.pendingMode || 'patrol'
        state.pendingMode = null
        state.mode = next
        state.subPhase = 'loop'
        state.clipMs = 0
        state.stateElapsedMs = 0
        updateHudButtons()
      }
    }
    spiritPose = reactiveSpiritPose({
      tSec: now / 1000,
      mode: 'working',
      anchorX,
      stateElapsedSec: state.stateElapsedMs / 1000,
    })
  } else if (state.mode === 'celebrate') {
    const s = sampleClip(manifest.clips.celebrate, state.clipMs, false)
    catPose = {sheet: 'celebrate', tile: s.index, face: null, x: state.anchorX, translateY: s.translateY}
    spiritPose = reactiveSpiritPose({
      tSec: now / 1000,
      mode: 'celebrate',
      anchorX: state.anchorX,
      stateElapsedSec: state.stateElapsedMs / 1000,
    })
    if (s.done && !state.manualLock) {
      setPetMode('patrol')
    } else if (s.done) {
      state.clipMs = 0
      state.stateElapsedMs = 0
    }
  } else if (state.mode === 'greet') {
    const s = sampleClip(manifest.clips.peace, state.clipMs, false)
    catPose = {sheet: 'peace', tile: s.index, face: null, x: state.anchorX, translateY: s.translateY}
    spiritPose = reactiveSpiritPose({
      tSec: now / 1000,
      mode: 'greet',
      anchorX: state.anchorX,
      stateElapsedSec: state.stateElapsedMs / 1000,
    })
    if (s.done && !state.manualLock) {
      setPetMode('patrol')
    } else if (s.done) {
      state.clipMs = 0
      state.stateElapsedMs = 0
    }
  } else if (state.mode === 'rest') {
    const s = sampleClip(manifest.clips.rest, state.clipMs, true)
    catPose = {sheet: 'rest', tile: s.index, face: null, x: state.anchorX, translateY: s.translateY}
    spiritPose = reactiveSpiritPose({
      tSec: now / 1000,
      mode: 'rest',
      anchorX: state.anchorX,
      stateElapsedSec: state.stateElapsedMs / 1000,
    })
  }

  // Render HiDPI Canvas aligned with SVG viewBox (xMidYMax meet)
  resizeCanvas()
  const cw = catCanvas.width
  const ch = catCanvas.height
  ctx.clearRect(0, 0, cw, ch)

  const scale = Math.min(cw / STAGE_W, ch / STAGE_H) * state.scale
  const offsetX = (cw - STAGE_W * scale) / 2
  const offsetY = ch - STAGE_H * scale

  ctx.save()
  ctx.translate(offsetX, offsetY)
  ctx.scale(scale, scale)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const lift = Math.max(0, -catPose.translateY) / 33
  drawFloorGlow(catPose.x, lift)

  const catLeft = catPose.x - LOGICAL_CELL / 2
  const catTop = RAIL_Y - LOGICAL_CELL + catPose.translateY + 4
  drawSprite(catPose.sheet, catPose.tile, catLeft, catTop, LOGICAL_CELL)
  drawWalkFace(catPose.face, catLeft, catTop, LOGICAL_CELL)
  ctx.restore()

  // Update vector Star Spirit SVG
  spiritRoot.innerHTML = renderSpiritGroup(spiritPose, RAIL_Y)
}

function wireTauriBridge() {
  const tauri = window.__TAURI__
  if (!tauri?.event?.listen) return

  tauri.event.listen('pet://state', ({payload}) => {
    if (!payload) return
    state.manualLock = Boolean(payload.manual)
    if (payload.mode) setPetMode(payload.mode, {manual: Boolean(payload.manual)})
    if (payload.theme) {
      state.theme = payload.theme
      document.body.classList.toggle('light', payload.theme === 'light')
    }
    if (typeof payload.scale === 'number') state.scale = payload.scale
  })

  tauri.event.listen('pet://opacity', ({payload}) => {
    if (typeof payload === 'number') {
      stageWrap.style.opacity = String(payload)
    }
  })
}

function wirePreviewHud() {
  if (!IS_PREVIEW) return
  for (const btn of document.querySelectorAll('#preview-hud button[data-state]')) {
    btn.addEventListener('click', () => setPetMode(btn.dataset.state, {manual: true}))
  }
  document.getElementById('btn-theme')?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark'
    document.body.classList.toggle('light', state.theme === 'light')
  })
}

function hostLog(msg) {
  try {
    window.__TAURI__?.core?.invoke?.('ui_log', {msg: String(msg)})
  } catch {}
}

async function boot() {
  try {
    hostLog(`booting with ASSETS_BASE=${ASSETS_BASE}`)
    const res = await fetch(`${ASSETS_BASE}/manifest.json`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    manifest = await res.json()

    await Promise.all(
      Object.entries(manifest.sheets).map(async ([key, meta]) => {
        images[key] = await loadImage(`${ASSETS_BASE}/${meta.file}`)
      })
    )

    patrolTimeline = buildPatrolTimeline(manifest)
    hostLog(`HD Ready: ${Object.keys(images).length} sheets loaded (${patrolTimeline.events.length} patrol events)`)
    if (statusEl) {
      statusEl.textContent = `HD Ready · 222×222px · 60fps Vector Spirit`
    }

    wireTauriBridge()
    wirePreviewHud()
    requestAnimationFrame(frame)
  } catch (err) {
    console.error('[starlight-pet] boot failed:', err)
    hostLog(`BOOT ERROR: ${err?.stack || err?.message || err}`)
    if (statusEl) statusEl.textContent = `Error: ${err.message}`
  }
}

boot()
