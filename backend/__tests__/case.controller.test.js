const request = require('supertest');
const express = require('express');

// Setup test environment
require('./setup');

const caseRoutes = require('../routes/case.routes');
const errorHandler = require('../middleware/error-handler');

describe('Case Controller', () => {
  let app;
  let authToken;

  beforeAll(async () => {
    app = express();
    app.use(express.json());
    app.use('/api/cases', caseRoutes);
    app.use(errorHandler);

    // Get auth token
    const jwt = require('jsonwebtoken');
    const db = require('../db/database');
    const admin = db.prepare('SELECT * FROM admin WHERE login = ?').get('testadmin');
    authToken = jwt.sign({ id: admin.id, login: admin.login }, process.env.JWT_SECRET, { expiresIn: '1h' });
  });

  describe('GET /api/cases', () => {
    it('should return empty array initially', async () => {
      const res = await request(app).get('/api/cases');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/cases', () => {
    it('should create a case with auth', async () => {
      const res = await request(app)
        .post('/api/cases')
        .set('Authorization', `Bearer ${authToken}`)
        .field('title', 'Тестовое дело')
        .field('description', 'Описание тестового дела')
        .field('result', 'Результат')
        .field('sort_order', '1');

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Тестовое дело');
    });

    it('should reject case without auth', async () => {
      const res = await request(app)
        .post('/api/cases')
        .field('title', 'Тест')
        .field('description', 'Описание');

      expect(res.status).toBe(401);
    });

    it('should reject case without required fields', async () => {
      const res = await request(app)
        .post('/api/cases')
        .set('Authorization', `Bearer ${authToken}`)
        .field('title', '');

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/cases/:id', () => {
    it('should update an existing case', async () => {
      // First create a case
      const createRes = await request(app)
        .post('/api/cases')
        .set('Authorization', `Bearer ${authToken}`)
        .field('title', 'Дело для обновления')
        .field('description', 'Описание');

      const caseId = createRes.body.data.id;

      const res = await request(app)
        .put(`/api/cases/${caseId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .field('title', 'Обновлённое дело');

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Обновлённое дело');
    });
  });

  describe('DELETE /api/cases/:id', () => {
    it('should delete a case', async () => {
      // First create a case
      const createRes = await request(app)
        .post('/api/cases')
        .set('Authorization', `Bearer ${authToken}`)
        .field('title', 'Дело для удаления')
        .field('description', 'Описание');

      const caseId = createRes.body.data.id;

      const res = await request(app)
        .delete(`/api/cases/${caseId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
