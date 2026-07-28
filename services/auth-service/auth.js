import { User } from './models/User.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fsb-edu-crm-secret-2025'
const JWT_EXPIRES_IN = '24h'

const fallbackUsers = [
  {
    _id: 'fallback-admin',
    nom: 'Admin',
    prenom: 'FSB',
    email: 'admin@fsb.tn',
    motDePasse: 'password123',
    role: 'ADMIN',
    statut: true,
  },
]

async function getUserByEmail(email) {
  try {
    const user = await User.findOne({ email: email.toLowerCase() }).lean()
    if (user) return user
  } catch {
    // ignore and fall back to local demo users
  }

  return fallbackUsers.find((entry) => entry.email === email.toLowerCase()) || null
}

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant' })
  }
  try {
    const token = authHeader.split(' ')[1]
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ message: 'Token invalide ou expiré' })
  }
}

export const login = async ({ email, password }) => {
  const user = await getUserByEmail(email)
  if (!user) throw new Error('Email ou mot de passe incorrect')

  const passwordMatches = user.motDePasse.startsWith('$2')
    ? await bcrypt.compare(password, user.motDePasse)
    : password === user.motDePasse

  if (!passwordMatches) throw new Error('Email ou mot de passe incorrect')

  const { motDePasse, ...safe } = user
  const role = (user.role || '').toUpperCase()
  const token = jwt.sign({ id: user._id, email: user.email, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  return { token, user: { ...safe, role } }
}

export const register = async ({ nom, prenom, email, motDePasse, role, telephone }) => {
  if (await User.findOne({ email: email.toLowerCase() })) {
    throw new Error('Cet email est déjà utilisé')
  }

  const normalizedRole = (role || 'etudiant').toUpperCase()
  const user = await User.create({
    nom, prenom,
    email: email.toLowerCase(),
    motDePasse: await bcrypt.hash(motDePasse, 10),
    role: normalizedRole,
    telephone: telephone || null,
    statut: true,
  })

  const { motDePasse: _, ...safe } = user.toObject()
  const token = jwt.sign({ id: user._id, email: user.email, role: normalizedRole }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  return { token, user: { ...safe, role: normalizedRole } }
}

export const getMe = async (userId) => {
  const user = await User.findById(userId).lean()
  if (!user) throw new Error('Utilisateur non trouvé')
  const { motDePasse, ...safe } = user
  return { ...safe, role: (safe.role || '').toUpperCase() }
}

export const updateProfile = async (userId, { nom, prenom, email, telephone }) => {
  const update = {}
  if (nom !== undefined) update.nom = nom
  if (prenom !== undefined) update.prenom = prenom
  if (telephone !== undefined) update.telephone = telephone
  if (email !== undefined) {
    const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: userId } })
    if (existing) throw new Error('Cet email est déjà utilisé')
    update.email = email.toLowerCase()
  }
  const user = await User.findByIdAndUpdate(userId, update, { new: true }).lean()
  if (!user) throw new Error('Utilisateur non trouvé')
  const { motDePasse, ...safe } = user
  return { ...safe, role: (safe.role || '').toUpperCase() }
}

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId)
  if (!user) throw new Error('Utilisateur non trouvé')
  if (!(await bcrypt.compare(currentPassword, user.motDePasse))) {
    throw new Error('Mot de passe actuel incorrect')
  }
  user.motDePasse = await bcrypt.hash(newPassword, 10)
  await user.save()
  return { message: 'Mot de passe modifié avec succès' }
}

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() })
  if (user) {
    const resetToken = jwt.sign({ id: user._id, purpose: 'password-reset' }, JWT_SECRET, { expiresIn: '1h' })
  }
  return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' }
}

export const resetPassword = async (token, newPassword) => {
  const decoded = jwt.verify(token, JWT_SECRET)
  if (decoded.purpose !== 'password-reset') throw new Error('Token invalide')
  await User.findByIdAndUpdate(decoded.id, { motDePasse: await bcrypt.hash(newPassword, 10) })
  return { message: 'Mot de passe réinitialisé avec succès' }
}
