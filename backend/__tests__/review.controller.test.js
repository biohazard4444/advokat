const request = require('supertest');
const express = require('express');

// Setup test environment
require('./setup');

const reviewRoutes = require('../routes/review.routes');
const errorHandler = require('../middleware/error-handler');

describe('Review Controller', () => {
  let app;
  let authToken;

  beforeAll(async () => {
    app = express();
    app.use(express.json());
    app.use('/api/reviews', reviewRoutes);
    app.use(errorHandler);

    // Get auth token
    const jwt = require('jsonwebtoken');
    const db = require('../db/database');
    const admin = db.prepare('SELECT * FROM admin WHERE login = ?').get('testadmin');
    authToken = jwt.sign({ id: admin.id, login: admin.login }, process.env.JWT_SECRET, { expiresIn: '1h' });
  });

  describe('POST /api/reviews', () => {
    it('should create a review', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          author_name: 'Тест Тестович',
          city: 'Донецк',
          text: 'Тестовый отзыв'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('should reject review without name', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          author_name: '',
          text: 'Тест'
        });

      expect(res.status).toBe(400);
    });

    it('should reject review without text', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          author_name: 'Тест',
          text: ''
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/reviews', () => {
    it('should return approved reviews', async () => {
      const res = await request(app).get('/api/reviews');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/reviews/pending', () => {
    it('should return pending reviews with auth', async () => {
      const res = await request(app)
        .get('/api/reviews/pending')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject without auth', async () => {
      const res = await request(app).get('/api/reviews/pending');
      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/reviews/:id/approve', () => {
    it('should approve a review', async () => {
      // Create a review first
      await request(app)
        .post('/api/reviews')
        .send({
          author_name: 'Для одобрения',
          text: 'Тест'
        });

      const db = require('../db/database');
      const review = db.prepare('SELECT * FROM reviews WHERE author_name = ?').get('Для одобрения');

      const res = await request(app)
        .patch(`/api/reviews/${review.id}/approve`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
