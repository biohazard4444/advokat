const fs = require('fs');
const path = require('path');
const db = require('../db/database');

function getAll(req, res) {
  const cases = db.prepare('SELECT * FROM cases ORDER BY sort_order ASC, created_at DESC').all();
  return res.json({ success: true, data: cases });
}

function getOne(req, res) {
  const item = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, error: 'Дело не найдено' });
  }
  return res.json({ success: true, data: item });
}

function create(req, res) {
  const { title, description, result, sort_order } = req.body;

  if (!title || !description) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({ success: false, error: 'Укажите название и описание' });
  }

  const image = req.file ? `/uploads/cases/${req.file.filename}` : null;
  const order = parseInt(sort_order, 10) || 0;

  const stmt = db.prepare(
    'INSERT INTO cases (title, description, result, image, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  const info = stmt.run(title, description, result || null, image, order);

  const item = db.prepare('SELECT * FROM cases WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({ success: true, data: item });
}

function update(req, res) {
  const existing = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id);
  if (!existing) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(404).json({ success: false, error: 'Дело не найдено' });
  }

  const { title, description, result, sort_order, remove_image } = req.body;

  let image = existing.image;
  if (req.file) {
    if (existing.image) {
      const oldPath = path.join(__dirname, '..', existing.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    image = `/uploads/cases/${req.file.filename}`;
  } else if (remove_image === 'true' || remove_image === '1') {
    if (existing.image) {
      const oldPath = path.join(__dirname, '..', existing.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    image = null;
  }

  db.prepare(
    'UPDATE cases SET title = ?, description = ?, result = ?, image = ?, sort_order = ?, updated_at = datetime(\'now\') WHERE id = ?'
  ).run(
    title || existing.title,
    description || existing.description,
    result !== undefined ? (result || null) : existing.result,
    image,
    sort_order !== undefined ? (parseInt(sort_order, 10) || 0) : existing.sort_order,
    req.params.id
  );

  const item = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id);
  return res.json({ success: true, data: item });
}

function remove(req, res) {
  const existing = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Дело не найдено' });
  }

  if (existing.image) {
    const imgPath = path.join(__dirname, '..', existing.image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  db.prepare('DELETE FROM cases WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Дело удалено' });
}

module.exports = { getAll, getOne, create, update, remove };
