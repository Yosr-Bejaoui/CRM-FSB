import mongoose from 'mongoose'

export async function connectDB() {
  const MONGO_URI = process.env.MONGO_URI
  await mongoose.connect(MONGO_URI)
}
