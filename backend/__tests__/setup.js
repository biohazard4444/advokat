const path = require('path');
const fs = require('fs');

// Set required env vars before any imports
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.ADMIN_LOGIN = 'testadmin';
process.env.ADMIN_PASSWORD = 'testpassword123';
process.env.SMTP_HOST = 'smtp.test.com';
process.env.SMTP_PORT = '465';
process.env.SMTP_SECURE = 'true';
process.env.SMTP_USER = 'test@test.com';
process.env.SMTP_PASSWORD = 'testpass';
process.env.MAIL_FROM = 'test@test.com';
process.env.MAIL_TO = 'admin@test.com';
process.env.PORT = '0';
process.env.ALLOWED_ORIGIN = 'http://localhost:3001';

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Initialize database (creates tables and admin user)
require('../db/init');

// Seed test data
const db = require('../db/database');
const { cases, reviews } = require('../data/seed-data');

// Insert test cases if empty
const caseCount = db.prepare('SELECT COUNT(*) as count FROM cases').get().count;
if (caseCount === 0) {
  const insertCase = db.prepare('INSERT INTO cases (title, description, result, sort_order) VALUES (?, ?, ?, ?)');
  for (const c of cases) insertCase.run(c.title, c.description, c.result, c.sort_order);
}

// Insert test reviews if empty
const reviewCount = db.prepare('SELECT COUNT(*) as count FROM reviews').get().count;
if (reviewCount === 0) {
  const insertReview = db.prepare('INSERT INTO reviews (author_name, city, text, rating, approved) VALUES (?, ?, ?, ?, 1)');
  for (const r of reviews) insertReview.run(r.author_name, r.city || null, r.text, r.rating || 5);
}

// Clean up test database after all tests
afterAll(() => {
  const testDbPath = path.join(dataDir, 'advokat.db');
  // Close database connection
  db.close();
  // Remove test database
  if (fs.existsSync(testDbPath)) {
    try {
      fs.unlinkSync(testDbPath);
    } catch (e) {
      // Ignore cleanup errors
    }
  }
});
