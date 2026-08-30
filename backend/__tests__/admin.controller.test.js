const request = require('supertest');
const express = require('express');

// Setup test environment
require('./setup');

const adminRoutes = require('../routes/admin.routes');
const errorHandler = require('../middleware/error-handler');

describe('Admin Controller', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/admin', adminRoutes);
    app.use(errorHandler);
  });

  describe('POST /api/admin/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/admin/login')
        .send({
          login: 'testadmin',
          password: 'testpassword123'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it('should reject invalid credentials', async () => {
      const res = await request(app)
        .post('/api/admin/login')
        .send({
          login: 'testadmin',
          password: 'wrongpassword'
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject missing credentials', async () => {
      const res = await request(app)
        .post('/api/admin/login')
        .send({
          login: '',
          password: ''
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/admin/me', () => {
    it('should return admin info with valid token', async () => {
      // First login to get token
      const loginRes = await request(app)
        .post('/api/admin/login')
        .send({
          login: 'testadmin',
          password: 'testpassword123'
        });

      const token = loginRes.body.token;

      const res = await request(app)
        .get('/api/admin/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.admin.login).toBe('testadmin');
    });

    it('should reject without token', async () => {
      const res = await request(app).get('/api/admin/me');
      expect(res.status).toBe(401);
    });

    it('should reject with invalid token', async () => {
      const res = await request(app)
        .get('/api/admin/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
    });
  });
});
