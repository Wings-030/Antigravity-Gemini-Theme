/**
 * Official Antigravity Sidecar for Gemini Starlight v2.0.
 *
 * 1. Hosts the native Antigravity Auxiliary Pane control panel (`panel.html`)
 *    via `sidecar_sdk` (zero Windows system tray clutter).
 * 2. Persists user preferences (`edition: "hd" | "lite"`, AI hook auto-follow,
 *    manual mood, scale, X/Y offset, glow theme, visibility) in
 *    `$PLUGIN_DATA/config.json`.
 * 3. Automatically spawns or stops the zero-injection Tauri v2 HD overlay
 *    (`starlight-pet.exe`) whenever `edition === "hd"` (uses 0 overlay RAM/CPU
 *    in Pure-Static Lite mode).
 */
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PLUGIN_ROOT = process.env.PLUGIN_ROOT || path.resolve(__dirname, '../..')
const PLUGIN_DATA = process.env.PLUGIN_DATA || path.join(os.tmpdir(), 'gemini-starlight-companion')
const ASSETS_DIR = path.join(PLUGIN_ROOT, 'assets', 'pet-hd')
const STATE_FILE = path.join(PLUGIN_DATA, 'state.json')
const CONFIG_FILE = path.join(PLUGIN_DATA, 'config.json')
const PANEL_HTML = path.join(__dirname, 'panel.html')
const LOGO_SVG = path.join(PLUGIN_ROOT, 'assets', 'logo.svg')

mkdirSync(PLUGIN_DATA, {recursive: true})

const exeName = process.platform === 'win32' ? 'starlight-pet.exe' : 'starlight-pet'
const binaryPath = [
  path.join(__dirname, 'bin', exeName),
  path.join(__dirname, 'host', 'target', 'release', exeName),
  path.join(__dirname, 'host', 'target', 'debug', exeName),
].find(p => existsSync(p)) || null

const hasHdAssets = existsSync(path.join(ASSETS_DIR, 'manifest.json'))

const DEFAULT_CONFIG = Object.freeze({
  edition: (binaryPath && hasHdAssets) ? 'hd' : 'lite',
  lang: 'auto',
  visible: true,
  autoFollowHooks: true,
  mode: 'patrol',
  theme: 'dark',
  scale: 1.0,
  nudgeX: 0,
  nudgeY: 0,
})

const VALID_EDITIONS = new Set(['hd', 'lite'])
const VALID_LANGS = new Set(['auto', 'en', 'zh'])
const VALID_MODES = new Set(['patrol', 'working', 'celebrate', 'greet', 'rest'])
const VALID_THEMES = new Set(['dark', 'light'])

function normalizeConfig(input = {}, base = DEFAULT_CONFIG) {
  const next = {...base}
  if (VALID_EDITIONS.has(input.edition)) next.edition = input.edition
  if (VALID_LANGS.has(input.lang)) next.lang = input.lang
  if (typeof input.visible === 'boolean') next.visible = input.visible
  if (typeof input.autoFollowHooks === 'boolean') next.autoFollowHooks = input.autoFollowHooks
  if (VALID_MODES.has(input.mode)) next.mode = input.mode
  if (VALID_THEMES.has(input.theme)) next.theme = input.theme
  if (typeof input.scale === 'number' && Number.isFinite(input.scale)) {
    next.scale = Math.round(Math.min(1.4, Math.max(0.7, input.scale)) * 100) / 100
  }
  if (typeof input.nudgeX === 'number' && Number.isFinite(input.nudgeX)) {
    next.nudgeX = Math.round(Math.min(600, Math.max(-600, input.nudgeX)))
  }
  if (typeof input.nudgeY === 'number' && Number.isFinite(input.nudgeY)) {
    next.nudgeY = Math.round(Math.min(400, Math.max(-400, input.nudgeY)))
  }
  return next
}

function loadConfig() {
  try {
    if (existsSync(CONFIG_FILE)) {
      const parsed = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'))
      return normalizeConfig(parsed, DEFAULT_CONFIG)
    }
  } catch {}
  return {...DEFAULT_CONFIG}
}

function saveConfig(cfg) {
  const tmp = `${CONFIG_FILE}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify(cfg, null, 2) + '\n', 'utf8')
  renameSync(tmp, CONFIG_FILE)
}

function readHookState() {
  try {
    if (existsSync(STATE_FILE)) {
      return JSON.parse(readFileSync(STATE_FILE, 'utf8'))
    }
  } catch {}
  return {state: 'patrol', event: null, updatedAt: null}
}

let currentConfig = loadConfig()
if (!existsSync(CONFIG_FILE)) {
  saveConfig(currentConfig)
}

let overlayChild = null
let shuttingDown = false

function startOverlay() {
  if (overlayChild || !binaryPath || !hasHdAssets || currentConfig.edition !== 'hd') return
  const child = spawn(
    binaryPath,
    [
      '--assets-dir', ASSETS_DIR,
      '--state-file', STATE_FILE,
      '--config-file', CONFIG_FILE,
      '--parent-pid', String(process.pid),
    ],
    {
      stdio: ['ignore', 'inherit', 'inherit'],
      windowsHide: false,
      env: {
        ...process.env,
        PLUGIN_ROOT,
        PLUGIN_DATA,
        STARLIGHT_ASSETS_DIR: ASSETS_DIR,
        STARLIGHT_STATE_FILE: STATE_FILE,
        STARLIGHT_CONFIG_FILE: CONFIG_FILE,
      },
    }
  )
  overlayChild = child
  child.on('exit', (code, signal) => {
    if (overlayChild === child) overlayChild = null
    if (!shuttingDown && currentConfig.edition === 'hd') {
      console.error(`[starlight-pet] overlay exited unexpectedly (code=${code}, signal=${signal}); retrying in 2s`)
      setTimeout(() => {
        if (!shuttingDown && currentConfig.edition === 'hd') startOverlay()
      }, 2000)
    }
  })
}

function stopOverlay() {
  if (!overlayChild) return
  const c = overlayChild
  overlayChild = null
  try { c.kill() } catch {}
}

function syncThemeWallpapers(edition) {
  const isLite = edition === 'lite'
  for (const mode of ['dark', 'light']) {
    const themePath = path.join(PLUGIN_ROOT, 'themes', `gemini-starlight-${mode}.json`)
    if (!existsSync(themePath)) continue
    try {
      const theme = JSON.parse(readFileSync(themePath, 'utf8'))
      const wantSrc = isLite
        ? `assets/chat-column-${mode}.svg`
        : `assets/chat-column-hd-${mode}.svg`
      if (theme?.wallpapers?.chatColumn?.src !== wantSrc) {
        theme.wallpapers = theme.wallpapers || {}
        theme.wallpapers.chatColumn = {
          ...(theme.wallpapers.chatColumn || {}),
          src: wantSrc,
          rendering: 'auto',
          opacity: 1,
        }
        const tmp = `${themePath}.${process.pid}.tmp`
        writeFileSync(tmp, JSON.stringify(theme, null, 2) + '\n', 'utf8')
        renameSync(tmp, themePath)
      }
    } catch (err) {
      console.error(`[starlight-pet] failed to sync theme ${themePath}:`, err?.message || err)
    }
  }
}

function syncOverlayProcess() {
  syncThemeWallpapers(currentConfig.edition)
  if (currentConfig.edition === 'hd') {
    startOverlay()
  } else {
    stopOverlay()
  }
}

function buildStatus() {
  return {
    config: currentConfig,
    hookState: readHookState(),
    overlayRunning: Boolean(overlayChild),
    binaryAvailable: Boolean(binaryPath && hasHdAssets),
    platform: process.platform,
  }
}

const cleanup = () => {
  shuttingDown = true
  stopOverlay()
  process.exit(0)
}
process.on('SIGTERM', cleanup)
process.on('SIGINT', cleanup)
process.on('exit', () => {
  shuttingDown = true
  stopOverlay()
})

// Boot overlay immediately if configured for HD edition
syncOverlayProcess()

// Start Antigravity Sidecar Web UI panel if sidecar_sdk is available
let sdk = null
try {
  sdk = await import('sidecar_sdk')
} catch {
  console.error('[starlight-pet] sidecar_sdk not present (standalone run); overlay running without Web UI server.')
}

if (sdk?.SidecarApp) {
  const {SidecarApp, Response} = sdk
  const app = new SidecarApp()

  app.page('/', () => readFileSync(PANEL_HTML, 'utf8'))

  app.api('/logo.svg', () => {
    const svg = existsSync(LOGO_SVG) ? readFileSync(LOGO_SVG, 'utf8') : ''
    return new Response(svg, {contentType: 'image/svg+xml'})
  }, 'GET')

  app.api('/api/status', () => buildStatus(), 'GET')

  app.api('/api/config', (data = {}) => {
    currentConfig = normalizeConfig(data, currentConfig)
    saveConfig(currentConfig)
    syncOverlayProcess()
    return buildStatus()
  }, 'POST')

  app.api('/api/reset', () => {
    currentConfig = {...DEFAULT_CONFIG}
    saveConfig(currentConfig)
    syncOverlayProcess()
    return buildStatus()
  }, 'POST')

  app.run()
} else if (!overlayChild) {
  // Keep alive quietly if neither SDK nor binary is active
  setInterval(() => {}, 60_000)
}
