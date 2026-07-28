import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

const MONGO_URI = 'mongodb+srv://minyar1820_db_user:btsjhope1618@cluster0.qlduxwd.mongodb.net/CRM_FSB?appName=Cluster0'

const User = mongoose.model('User', new mongoose.Schema({
  nom: String, prenom: String, email: String, motDePasse: String, role: String,
  telephone: String, statut: Boolean,
}, { strict: false, timestamps: true }))

const USERS = [
  { email: 'admin@fsb.tn', nom: 'Admin', prenom: 'FSB', role: 'ADMIN' },
  { email: 'karim.benali@fsb.tn', nom: 'Ben Ali', prenom: 'Karim', role: 'ENSEIGNANT' },
  { email: 'amira.trabelsi@fsb.tn', nom: 'Trabelsi', prenom: 'Amira', role: 'ETUDIANT' },
  { email: 'youssef.mansouri@fsb.tn', nom: 'Mansouri', prenom: 'Youssef', role: 'ETUDIANT' },
  { email: 'salma.trabelsi@fsb.tn', nom: 'Trabelsi', prenom: 'Salma', role: 'AGENT_ADMINISTRATIF' },
  { email: 'hichem.mansouri@fsb.tn', nom: 'Mansouri', prenom: 'Hichem', role: 'CHEF_DEPARTEMENT' },
  { email: 'nadia.gharbi@fsb.tn', nom: 'Gharbi', prenom: 'Nadia', role: 'DIRECTION' },
  { email: 'ahmed.bensalah@gmail.com', nom: 'Ben Salah', prenom: 'Ahmed', role: 'CANDIDAT' },
  { email: 'contact@techcorp.com', nom: 'TechCorp', prenom: 'Contact', role: 'PARTENAIRE' },
]

async function sync() {
  await mongoose.connect(MONGO_URI)
  console.log('Connected to Atlas CRM_FSB')
  const hash = await bcrypt.hash('password123', 10)

  for (const u of USERS) {
    const existing = await User.findOne({ email: u.email })
    if (existing) {
      await User.updateOne({ email: u.email }, { role: u.role, motDePasse: hash })
      console.log(`  updated: ${u.email} -> ${u.role}`)
    } else {
      await User.create({ ...u, motDePasse: hash, statut: true })
      console.log(`  created: ${u.email} -> ${u.role}`)
    }
  }

  // Fix any lowercase roles
  const lowerUsers = await User.find({ role: { $in: ['admin','etudiant','enseignant','direction','candidat'] } }).lean()
  for (const u of lowerUsers) {
    await User.updateOne({ _id: u._id }, { role: u.role.toUpperCase() })
    console.log(`  fixed case: ${u.email} ${u.role} -> ${u.role.toUpperCase()}`)
  }

  const all = await User.find({}, { email: 1, role: 1 }).lean()
  console.log('\nAll users:')
  for (const u of all) console.log(`  ${u.email} | ${u.role}`)
  
  await mongoose.disconnect()
}

sync().catch(e => { console.error(e); process.exit(1) })
