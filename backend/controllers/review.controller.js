const db = require('../db/database');

function sanitize(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').trim();
}

function getApproved(req, res) {
  const limit = Math.min(parseInt(req.query.limit, 10) || 100, 100);
  const offset = parseInt(req.query.offset, 10) || 0;

  const reviews = db.prepare(
    'SELECT * FROM reviews WHERE approved = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(limit, offset);

  const total = db.prepare('SELECT COUNT(*) as count FROM reviews WHERE approved = 1').get().count;

  return res.json({ success: true, data: reviews, total });
}

function getPending(req, res) {
  const reviews = db.prepare(
    'SELECT * FROM reviews WHERE approved = 0 ORDER BY created_at DESC'
  ).all();

  return res.json({ success: true, data: reviews });
}

function create(req, res) {
  const author_name = sanitize(req.body.author_name);
  const city = sanitize(req.body.city);
  const text = sanitize(req.body.text);
  const rating = Math.min(Math.max(parseInt(req.body.rating, 10) || 0, 0), 5);

  if (!author_name) {
    return res.status(400).json({ success: false, error: 'Укажите имя' });
  }
  if (!text) {
    return res.status(400).json({ success: false, error: 'Укажите текст отзыва' });
  }
  if (author_name.length > 100 || text.length > 2000 || (city && city.length > 100)) {
    return res.status(400).json({ success: false, error: 'Слишком длинные поля' });
  }

  db.prepare(
    'INSERT INTO reviews (author_name, city, text, rating) VALUES (?, ?, ?, ?)'
  ).run(author_name, city || null, text, rating);

  return res.status(201).json({
    success: true,
    message: 'Спасибо! Отзыв появится после проверки.',
  });
}

function approve(req, res) {
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Отзыв не найден' });
  }

  db.prepare('UPDATE reviews SET approved = 1 WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Отзыв одобрен' });
}

function remove(req, res) {
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Отзыв не найден' });
  }

  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Отзыв удалён' });
}

function getStats(req, res) {
  const row = db.prepare('SELECT COUNT(*) as count, AVG(rating) as avg FROM reviews WHERE approved = 1').get();
  return res.json({
    success: true,
    count: row.count || 0,
    avg: row.avg ? Math.round(row.avg * 10) / 10 : 0,
  });
}

module.exports = { getApproved, getPending, getStats, create, approve, remove };
