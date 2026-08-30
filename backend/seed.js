require('dotenv').config();
const db = require('./db/database');
const { cases, reviews } = require('./data/seed-data');

// Clear existing data
db.exec('DELETE FROM reviews');
db.exec('DELETE FROM cases');

const insertReview = db.prepare('INSERT INTO reviews (author_name, city, text, rating, approved) VALUES (?, ?, ?, ?, 1)');
const insertCase = db.prepare('INSERT INTO cases (title, description, result) VALUES (?, ?, ?)');

const insertReviews = db.transaction(() => {
  for (const r of reviews) insertReview.run(r.author_name, r.city || null, r.text, r.rating || 5);
});

const insertCases = db.transaction(() => {
  for (const c of cases) insertCase.run(c.title, c.description, c.result);
});

insertReviews();
insertCases();

console.log(`Seeded ${reviews.length} reviews and ${cases.length} cases`);
