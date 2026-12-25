/**
 * Official Antigravity Sidecar launcher for Gemini Starlight HD Companion.
 *
 * Locates the compiled Tauri v2 overlay binary (`bin/starlight-pet[.exe]` for
 * packaged releases, or `host/target/release/starlight-pet[.exe]` during local
 * development) and pipes stdin through so the overlay shuts down cleanly when
 * Antigravity stops the sidecar.
 *
 * On platforms without a built binary, exits cleanly with code 0 so the native
 * theme and Lite preset continue working with zero errors or restart loops.
 */
import {existsSync, mkdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PLUGIN_ROOT = process.env.PLUGIN_ROOT || path.resolve(__dirname, '../..')
const PLUGIN_DATA = process.env.PLUGIN_DATA || path.join(os.tmpdir(), 'gemini-starlight-companion')
const ASSETS_DIR = path.join(PLUGIN_ROOT, 'assets', 'pet-hd')
const STATE_FILE = path.join(PLUGIN_DATA, 'state.json')

const exeName = process.platform === 'win32' ? 'starlight-pet.exe' : 'starlight-pet'
const candidates = [
  path.join(__dirname, 'bin', exeName),
  path.join(__dirname, 'host', 'target', 'release', exeName),
  path.join(__dirname, 'host', 'target', 'debug', exeName),
]

const binary = candidates.find(p => existsSync(p))
if (!binary) {
  console.error(`[starlight-pet] No prebuilt overlay binary found for ${process.platform}; continuing with native theme only.`)
  process.exit(0)
}

if (!existsSync(path.join(ASSETS_DIR, 'manifest.json'))) {
  console.error(`[starlight-pet] Missing HD pet assets at ${ASSETS_DIR}; run 'node scripts/export_hd_pet.mjs' first.`)
  process.exit(0)
}

mkdirSync(PLUGIN_DATA, {recursive: true})

const child = spawn(
  binary,
  [
    '--assets-dir', ASSETS_DIR,
    '--state-file', STATE_FILE,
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
    },
  }
)

const cleanup = () => {
  try { child.kill() } catch {}
  process.exit(0)
}
process.on('SIGTERM', cleanup)
process.on('SIGINT', cleanup)
process.on('exit', () => {
  try { child.kill() } catch {}
})

child.on('exit', (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0))
})
