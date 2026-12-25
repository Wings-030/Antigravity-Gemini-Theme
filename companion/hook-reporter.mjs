/**
 * Ultra-fast, zero-dependency Antigravity Lifecycle Hook reporter.
 *
 * Reads the official hook payload on stdin, maps the event to a high-level pet
 * mood (`greet` | `working` | `celebrate` | `patrol`), atomically writes
 * `$PLUGIN_DATA/state.json`, and emits `{}` on stdout so it never blocks or
 * alters agent execution.
 */
import {mkdirSync, renameSync, writeFileSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const chunks = []
process.stdin.on('data', c => chunks.push(c))
process.stdin.on('end', () => {
  try {
    const raw = Buffer.concat(chunks).toString('utf8').trim()
    const payload = raw ? JSON.parse(raw) : {}
    const event = payload.hookEventName || ''

    let state = null
    if (event === 'SessionStart') {
      state = 'greet'
    } else if (event === 'PreInvocation' || event === 'PreToolUse' || event === 'PostToolUse') {
      state = 'working'
    } else if (event === 'Stop') {
      const canceled = payload.terminationReason === 'USER_CANCELED' || Boolean(payload.error)
      state = canceled ? 'patrol' : 'celebrate'
    }

    if (state) {
      const dataDir = process.env.PLUGIN_DATA || path.join(os.tmpdir(), 'gemini-starlight-companion')
      mkdirSync(dataDir, {recursive: true})
      const target = path.join(dataDir, 'state.json')
      const tmp = `${target}.${process.pid}.tmp`
      writeFileSync(tmp, JSON.stringify({state, event, updatedAt: Date.now()}), 'utf8')
      renameSync(tmp, target)
    }
  } catch {
    // Always fail open — never interrupt the agent loop
  }
  process.stdout.write('{}')
})
