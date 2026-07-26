import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import { User } from './models/User.js'

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crm-education'

const USERS = [
  { nom: 'Admin',     prenom: 'FSB',     email: 'admin@fsb.tn',            motDePasse: 'password123', role: 'ADMIN' },
  { nom: 'Ben Ali',   prenom: 'Karim',   email: 'karim.benali@fsb.tn',     motDePasse: 'password123', role: 'ENSEIGNANT' },
  { nom: 'Trabelsi',  prenom: 'Amira',   email: 'amira.trabelsi@fsb.tn',   motDePasse: 'password123', role: 'ETUDIANT' },
  { nom: 'Mansouri',  prenom: 'Youssef', email: 'youssef.mansouri@fsb.tn',  motDePasse: 'password123', role: 'ETUDIANT' },
  { nom: 'Trabelsi',  prenom: 'Salma',   email: 'salma.trabelsi@fsb.tn',   motDePasse: 'password123', role: 'AGENT_ADMINISTRATIF' },
  { nom: 'Mansouri',  prenom: 'Hichem',  email: 'hichem.mansouri@fsb.tn',  motDePasse: 'password123', role: 'CHEF_DEPARTEMENT' },
  { nom: 'Gharbi',    prenom: 'Nadia',   email: 'nadia.gharbi@fsb.tn',     motDePasse: 'password123', role: 'DIRECTION' },
  { nom: 'Ben Salah', prenom: 'Ahmed',   email: 'ahmed.bensalah@gmail.com', motDePasse: 'password123', role: 'CANDIDAT' },
]

async function seed() {
  await mongoose.connect(MONGO_URI)
  console.log(`Connected to ${MONGO_URI}`)

  for (const u of USERS) {
    const existing = await User.findOne({ email: u.email })
    if (existing) {
      await User.updateOne({ email: u.email }, { role: u.role })
      console.log(`  updated role: ${u.email} -> ${u.role}`)
      continue
    }
    await User.create({
      ...u,
      email: u.email.toLowerCase(),
      motDePasse: await bcrypt.hash(u.motDePasse, 10),
      statut: true,
    })
    console.log(`  created: ${u.email} (${u.role})`)
  }

  console.log('Seed complete.')
  await mongoose.disconnect()
}

seed().catch((e) => { console.error(e); process.exit(1) })
