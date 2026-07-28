import test from 'node:test'
import assert from 'node:assert/strict'
import { connectDB } from '../db.js'
import { login } from '../auth.js'

test('login works with fallback credentials when MongoDB is unavailable', async () => {
  await connectDB()
  const result = await login({ email: 'admin@fsb.tn', password: 'password123' })

  assert.ok(result.token, 'expected a JWT token')
  assert.equal(result.user.email, 'admin@fsb.tn')
  assert.equal(result.user.role, 'ADMIN')
})
