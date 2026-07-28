import { execSync } from 'child_process'
import { setTimeout as sleep } from 'timers/promises'

const ports = process.argv.slice(2).map(Number).filter(Boolean)
const myPid = String(process.pid)

function killPid(pid) {
  try { execSync(`taskkill /PID ${pid} /F`, { stdio: 'pipe', timeout: 3000 }) } catch {}
}

function getPortPids(port) {
  try {
    const out = execSync(`netstat -ano -p TCP`, {
      encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 5000
    })
    const pids = new Set()
    for (const line of out.split('\n')) {
      if (!line.includes(`:${port}`) || !line.includes('LISTENING')) continue
      const pid = line.trim().split(/\s+/).pop()
      if (/^\d+$/.test(pid) && pid !== '0' && pid !== myPid) pids.add(pid)
    }
    return [...pids]
  } catch { return [] }
}

const killed = new Set()
for (const port of ports) {
  for (const pid of getPortPids(port)) {
    if (!killed.has(pid)) {
      killed.add(pid)
      killPid(pid)
    }
  }
}

if (killed.size > 0) await sleep(2000)
console.log('Cleanup complete')
