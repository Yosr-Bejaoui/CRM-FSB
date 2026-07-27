const express = require('express');
const request = require('supertest');
const authRoutes = require('../src/routes/auth.routes');

describe('auth routes', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
  });

  it('returns a role-aware token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@fsb.edu.tn', password: 'password123', role: 'ADMIN' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('ADMIN');
  });

  it('accepts forgot password requests for known emails', async () => {
    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'alice.dupont@fsb.edu.tn' });

    expect(res.status).toBe(200);
    expect(res.body.message).toContain('réinitialisation');
  });
});
