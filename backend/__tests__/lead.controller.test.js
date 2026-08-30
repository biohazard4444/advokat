const request = require('supertest');
const express = require('express');

// Setup test environment
require('./setup');

const leadRoutes = require('../routes/lead.routes');
const errorHandler = require('../middleware/error-handler');

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: () => ({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' })
  })
}));

describe('Lead Controller', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/lead', leadRoutes);
    app.use(errorHandler);
  });

  describe('POST /api/lead', () => {
    it('should create a lead with valid data', async () => {
      const res = await request(app)
        .post('/api/lead')
        .send({
          name: 'Тест Тестович',
          phone: '+7 999 123 4567',
          message: 'Тестовое сообщение',
          page: 'http://localhost:3001/',
          referrer: '',
          utm: ''
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject lead without name', async () => {
      const res = await request(app)
        .post('/api/lead')
        .send({
          name: '',
          phone: '+7 999 123 4567'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject lead without phone', async () => {
      const res = await request(app)
        .post('/api/lead')
        .send({
          name: 'Тест',
          phone: ''
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject lead with invalid phone', async () => {
      const res = await request(app)
        .post('/api/lead')
        .send({
          name: 'Тест',
          phone: '123'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should handle honeypot (bot detection)', async () => {
      const res = await request(app)
        .post('/api/lead')
        .send({
          name: 'Bot',
          phone: '+7 999 123 4567',
          website: 'http://spam.com'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
