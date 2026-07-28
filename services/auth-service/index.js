import { connectDB } from './db.js'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { authenticate, login, register, getMe, updateProfile, changePassword, forgotPassword, resetPassword } from './auth.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '.env') })

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis' })
    res.json(await login({ email, password }))
  } catch (e) {
    res.status(401).json({ message: e.message })
  }
})

app.post('/api/auth/register', async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, role, telephone } = req.body
    if (!nom || !prenom || !email || !motDePasse) return res.status(400).json({ message: 'Nom, prénom, email et mot de passe requis' })
    res.status(201).json(await register({ nom, prenom, email, motDePasse, role, telephone }))
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.get('/api/auth/me', authenticate, async (req, res) => {
  try { res.json(await getMe(req.user.id)) }
  catch (e) { res.status(401).json({ message: e.message }) }
})

app.patch('/api/auth/profile', authenticate, async (req, res) => {
  try {
    const { nom, prenom, email, telephone } = req.body
    const updated = await updateProfile(req.user.id, { nom, prenom, email, telephone })
    res.json({ user: updated })
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.patch('/api/auth/password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Ancien et nouveau mot de passe requis' })
    if (newPassword.length < 6) return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' })
    res.json(await changePassword(req.user.id, { currentPassword, newPassword }))
  } catch (e) {
    res.status(400).json({ message: e.message })
  }
})

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    if (!req.body.email) return res.status(400).json({ message: 'Email requis' })
    res.json(await forgotPassword(req.body.email))
  } catch (e) { res.status(500).json({ message: e.message }) }
})

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body
    if (!token || !newPassword) return res.status(400).json({ message: 'Token et nouveau mot de passe requis' })
    res.json(await resetPassword(token, newPassword))
  } catch (e) { res.status(400).json({ message: e.message }) }
})

app.get('/health', (_, res) => res.json({ status: 'Auth Service is running' }))

connectDB()
  .then(() => {
    const server = app.listen(PORT, () => console.log(`Auth Service → http://localhost:${PORT}`))
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} busy, retrying in 2s...`)
        setTimeout(() => { server.close(); server.listen(PORT) }, 2000)
      }
    })
  })
  .catch((err) => {
    console.error('[Auth] Failed to connect to MongoDB:', err.message)
    process.exit(1)
  })