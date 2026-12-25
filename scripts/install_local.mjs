/**
 * Install or hot-sync the Gemini Starlight v2.0 plugin (themes + HD sprites +
 * official Lifecycle Hooks + Tauri v2 Sidecar binary) into Antigravity's global
 * plugins directory (`~/.gemini/config/plugins/antigravity-gemini-theme`).
 *
 * Usage:
 *   node scripts/install_local.mjs
 */
import {copyFileSync, cpSync, existsSync, mkdirSync, statSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const TARGET = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'antigravity-gemini-theme')

mkdirSync(TARGET, {recursive: true})

const items = [
  'plugin.json',
  'hooks.json',
  'README.md',
  'README.zh-CN.md',
  'LICENSE',
  'themes',
  'assets',
  'companion',
  'sidecars/starlight-pet/sidecar.json',
  'sidecars/starlight-pet/launcher.mjs',
  'sidecars/starlight-pet/panel.html',
]

for (const rel of items) {
  const src = path.join(ROOT, rel)
  const dst = path.join(TARGET, rel)
  if (!existsSync(src)) continue
  mkdirSync(path.dirname(dst), {recursive: true})
  cpSync(src, dst, {recursive: true, force: true})
}

const exeName = process.platform === 'win32' ? 'starlight-pet.exe' : 'starlight-pet'
const builtBin = [
  path.join(ROOT, 'sidecars/starlight-pet/bin', exeName),
  path.join(ROOT, 'sidecars/starlight-pet/host/target/release', exeName),
].find(p => existsSync(p))

if (builtBin) {
  const dstBinDir = path.join(TARGET, 'sidecars/starlight-pet/bin')
  const dstExe = path.join(dstBinDir, exeName)
  mkdirSync(dstBinDir, {recursive: true})
  const srcStat = statSync(builtBin)
  const sameSizeAndOlder = existsSync(dstExe)
    && statSync(dstExe).size === srcStat.size
    && statSync(dstExe).mtimeMs >= srcStat.mtimeMs
  if (sameSizeAndOlder) {
    console.log(`[install] HD Companion binary unchanged (${exeName}, ${(srcStat.size / 1024 / 1024).toFixed(2)} MiB)`)
  } else {
    copyFileSync(builtBin, dstExe)
    console.log(`[install] Installed HD Companion binary (${exeName}, ${(srcStat.size / 1024 / 1024).toFixed(2)} MiB)`)
  }
} else {
  console.log(`[install] No compiled ${exeName} found yet; installed native themes + hooks (build with 'cargo build --release' in sidecars/starlight-pet/host).`)
}

console.log(`[install] Synced Gemini Starlight v2.0 -> ${TARGET}`)
