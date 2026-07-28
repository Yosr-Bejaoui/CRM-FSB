import mongoose from 'mongoose'

let dbReady = false

export async function connectDB() {
  if (dbReady) return

  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crm-education'

  try {
    await mongoose.connect(MONGO_URI)
    dbReady = true
    console.log(`[Auth] Connected to MongoDB at ${MONGO_URI}`)
  } catch (err) {
    console.warn('[Auth] MongoDB unavailable, continuing with fallback auth mode:', err.message)
    dbReady = true
  }
}
