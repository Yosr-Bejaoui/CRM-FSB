import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import httpProxy from 'http-proxy'
import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())

const proxy = httpProxy.createProxyServer()

function safeReply(res, status, body) {
  if (!res || res.writableEnded || res.destroyed) return
  try {
    if (!res.headersSent) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
    }
    res.end(JSON.stringify(body))
  } catch {}
}

proxy.on('error', (err, req, res) => {
  safeReply(res, 502, { message: 'Service indisponible' })
})

const services = {
  auth:         process.env.AUTH_SERVICE_URL         || 'http://localhost:3001',
  user:         process.env.USER_SERVICE_URL         || 'http://localhost:3002',
  academic:     process.env.ACADEMIC_SERVICE_URL     || 'http://localhost:3003',
  notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004',
  copilote:     process.env.COPILOTE_SERVICE_URL     || 'http://localhost:3005',
  risk:         process.env.RISK_AGENT_SERVICE_URL   || 'http://localhost:3007',
  candidats:    process.env.CANDIDATS_SERVICE_URL    || 'http://localhost:5010',
  recrutement:  process.env.RECRUTEMENT_SERVICE_URL  || 'http://localhost:5020',
  partenariats: process.env.PARTENARIATS_SERVICE_URL || 'http://localhost:5030',
  forms:        process.env.FORMS_SERVICE_URL         || 'http://localhost:5040',
  dashboard:    process.env.DASHBOARD_SERVICE_URL     || 'http://localhost:5050',
}

const serviceDefinitions = {
  user: { port: 3002, cwd: path.resolve(__dirname, '..', 'user-service') },
  academic: { port: 3003, cwd: path.resolve(__dirname, '..', 'academic-service') },
  notification: { port: 3004, cwd: path.resolve(__dirname, '..', 'notification-service') },
  copilote: { port: 3005, cwd: path.resolve(__dirname, '..', 'copilote-service'), command: 'uvicorn main:app --host 0.0.0.0 --port 3005' },
  risk: { port: 3007, cwd: path.resolve(__dirname, '..', 'risk-agent-service') },
  candidats: { port: 5010, cwd: path.resolve(__dirname, '..', 'candidats-service') },
  recrutement: { port: 5020, cwd: path.resolve(__dirname, '..', 'recrutement-service') },
  partenariats: { port: 5030, cwd: path.resolve(__dirname, '..', 'partenariats-service') },
  forms: { port: 5040, cwd: path.resolve(__dirname, '..', 'forms-service') },
  dashboard: { port: 5050, cwd: path.resolve(__dirname, '..', 'dashboard-service') },
}

const routeMap = [
  ['/api/auth', 'auth'],
  ['/api/users', 'user'],
  ['/api/students', 'user'],
  ['/api/enseignants', 'user'],
  ['/api/cours', 'academic'],
  ['/api/notes', 'academic'],
  ['/api/absences', 'academic'],
  ['/api/rooms', 'academic'],
  ['/api/schedules', 'academic'],
  ['/api/alerts', 'notification'],
  ['/api/copilote', 'copilote'],
  ['/api/risk', 'risk'],
  ['/api/candidats', 'candidats'],
  ['/api/postes', 'recrutement'],
  ['/api/candidatures', 'recrutement'],
  ['/api/partenaires', 'partenariats'],
  ['/api/offres-stages', 'partenariats'],
  ['/api/candidatures-stage', 'partenariats'],
  ['/api/opportunites', 'partenariats'],
  ['/api/forms', 'forms'],
  ['/api/polls', 'forms'],
  ['/api/dashboard-config', 'dashboard'],
]

const startupPromises = new Map()
const isWindows = process.platform === 'win32'

async function isServiceReachable(target) {
  try {
    const response = await fetch(target + '/health', { signal: AbortSignal.timeout(2000) })
    return response.ok || response.status < 500
  } catch {
    return false
  }
}

async function startServiceIfNeeded(serviceKey, target) {
  if (!serviceDefinitions[serviceKey]) return

  if (await isServiceReachable(target)) return

  const existing = startupPromises.get(serviceKey)
  if (existing) return existing

  const promise = (async () => {
    const definition = serviceDefinitions[serviceKey]
    let cmd, args
    if (definition.command) {
      cmd = isWindows ? (process.env.ComSpec || 'cmd.exe') : 'sh'
      args = isWindows ? ['/d', '/s', '/c', definition.command] : ['-c', definition.command]
    } else {
      cmd = isWindows ? (process.env.ComSpec || 'cmd.exe') : 'npm'
      args = isWindows ? ['/d', '/s', '/c', 'npm run dev'] : ['run', 'dev']
    }
    const child = spawn(cmd, args, {
      cwd: definition.cwd,
      env: { ...process.env },
      stdio: 'ignore',
    })

    let exited = false
    child.on('exit', (code) => {
      exited = true
      startupPromises.delete(serviceKey)
    })

    child.on('error', (error) => {
      exited = true
      startupPromises.delete(serviceKey)
    })

    for (let attempt = 0; attempt < 30; attempt += 1) {
      if (exited) return
      if (await isServiceReachable(target)) return
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  })()

  startupPromises.set(serviceKey, promise)
  try {
    await promise
  } finally {
    startupPromises.delete(serviceKey)
  }
}

app.get('/health', (_, res) => {
  const map = {}
  for (const [routePath, serviceKey] of routeMap) map[routePath] = services[serviceKey]
  res.json({ status: 'API Gateway is running', routes: map })
})

app.use(async (req, res, next) => {
  const routeEntry = routeMap.find(([prefix]) => req.url.startsWith(prefix))
  if (!routeEntry) return res.status(404).json({ message: 'Route introuvable' })

  const [, serviceKey] = routeEntry
  const target = services[serviceKey]
  if (!target) return res.status(404).json({ message: 'Route introuvable' })

  try {
    await startServiceIfNeeded(serviceKey, target)
  } catch (err) {
    return safeReply(res, 502, { message: 'Service indisponible' })
  }

  if (res.writableEnded || res.destroyed) return

  proxy.web(req, res, {
    target,
    changeOrigin: true,
    selfHandleResponse: false,
    timeout: 30000,
    proxyTimeout: 30000,
  })
})

app.use((err, _, res, _next) => {
  safeReply(res, 500, { message: 'Internal server error' })
})

const server = app.listen(PORT, () => {
  console.log(`API Gateway → http://localhost:${PORT}`)
})
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} busy, retrying in 2s...`)
    setTimeout(() => { server.close(); server.listen(PORT) }, 2000)
  }
})
