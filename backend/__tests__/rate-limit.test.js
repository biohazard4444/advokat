const request = require('supertest');
const express = require('express');

// Setup test environment
require('./setup');

const { leadRateLimit } = require('../middleware/rate-limit');

describe('Rate Limiter', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.post('/test', leadRateLimit, (req, res) => {
      res.json({ success: true });
    });
  });

  it('should allow requests within limit', async () => {
    const res = await request(app)
      .post('/test')
      .send({ test: true });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should include rate limit headers', async () => {
    const res = await request(app)
      .post('/test')
      .send({ test: true });

    expect(res.headers['ratelimit-limit']).toBeDefined();
    expect(res.headers['ratelimit-remaining']).toBeDefined();
  });
});
