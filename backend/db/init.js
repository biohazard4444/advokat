const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./database');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const uploadsDir = path.join(__dirname, '..', 'uploads', 'cases');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

db.exec(`
  CREATE TABLE IF NOT EXISTS cases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    result TEXT,
    image TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_name TEXT NOT NULL,
    city TEXT,
    text TEXT NOT NULL,
    rating INTEGER DEFAULT 0,
    approved INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    message TEXT,
    page TEXT,
    referrer TEXT,
    utm TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    is_read INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    login TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );
`);

console.log('Database initialized');

// Migration: add rating column if missing
const reviewCols = db.prepare("PRAGMA table_info(reviews)").all();
if (!reviewCols.some(c => c.name === 'rating')) {
  db.exec("ALTER TABLE reviews ADD COLUMN rating INTEGER DEFAULT 0");
  console.log('Added rating column to reviews table');
}

// Migration: add archived column to orders if missing
const orderCols = db.prepare("PRAGMA table_info(orders)").all();
if (!orderCols.some(c => c.name === 'archived')) {
  db.exec("ALTER TABLE orders ADD COLUMN archived INTEGER DEFAULT 0");
  console.log('Added archived column to orders table');
}

// Migration: add images column to cases if missing
const caseCols = db.prepare("PRAGMA table_info(cases)").all();
if (!caseCols.some(c => c.name === 'images')) {
  db.exec("ALTER TABLE cases ADD COLUMN images TEXT DEFAULT '[]'");
  // Migrate existing single image to images array
  const casesWithImage = db.prepare("SELECT id, image FROM cases WHERE image IS NOT NULL AND image != ''").all();
  for (const c of casesWithImage) {
    db.prepare("UPDATE cases SET images = ? WHERE id = ?").run(JSON.stringify([c.image]), c.id);
  }
  console.log('Added images column to cases table');
}

const login = process.env.ADMIN_LOGIN;
const password = process.env.ADMIN_PASSWORD;

if (login && password) {
  const existing = db.prepare('SELECT id FROM admin WHERE login = ?').get(login);
  if (!existing) {
    const hash = bcrypt.hashSync(password, 10);
    db.prepare('INSERT INTO admin (login, password_hash) VALUES (?, ?)').run(login, hash);
    console.log(`Admin user "${login}" created`);
  }
} else {
  console.log('ADMIN_LOGIN/ADMIN_PASSWORD not set, skipping admin user creation');
}
