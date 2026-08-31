const fs = require('fs');
const path = require('path');
const db = require('../db/database');

function getAll(req, res) {
  const cases = db.prepare('SELECT * FROM cases ORDER BY created_at DESC').all();
  return res.json({ success: true, data: cases });
}

function getOne(req, res) {
  const item = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, error: 'Дело не найдено' });
  }
  return res.json({ success: true, data: item });
}

function getImages(caseItem) {
  try {
    return JSON.parse(caseItem.images || '[]');
  } catch {
    return caseItem.image ? [caseItem.image] : [];
  }
}

function create(req, res) {
  const { title, description, result } = req.body;

  if (!title || !description) {
    if (req.files) req.files.forEach((f) => fs.unlinkSync(f.path));
    return res.status(400).json({ success: false, error: 'Укажите название и описание' });
  }

  const images = (req.files || []).map((f) => `/uploads/cases/${f.filename}`);

  const stmt = db.prepare(
    'INSERT INTO cases (title, description, result, image, images) VALUES (?, ?, ?, ?, ?)'
  );
  const info = stmt.run(title, description, result || null, images[0] || null, JSON.stringify(images));

  const item = db.prepare('SELECT * FROM cases WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({ success: true, data: item });
}

function update(req, res) {
  const existing = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id);
  if (!existing) {
    if (req.files) req.files.forEach((f) => fs.unlinkSync(f.path));
    return res.status(404).json({ success: false, error: 'Дело не найдено' });
  }

  const { title, description, result, remove_images, keep_images } = req.body;
  let existingImages = getImages(existing);

  // Remove specific images
  if (keep_images !== undefined) {
    let keep;
    try { keep = JSON.parse(keep_images); } catch {
      return res.status(400).json({ success: false, error: 'Некорректный формат keep_images' });
    }
    const toRemove = existingImages.filter((img) => !keep.includes(img));
    toRemove.forEach((img) => {
      const imgPath = path.join(__dirname, '..', img);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    });
    existingImages = keep;
  } else if (remove_images === 'true') {
    existingImages.forEach((img) => {
      const imgPath = path.join(__dirname, '..', img);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    });
    existingImages = [];
  }

  // Add new images
  const newImages = (req.files || []).map((f) => `/uploads/cases/${f.filename}`);
  const allImages = [...existingImages, ...newImages].slice(0, 10);

  db.prepare(
    'UPDATE cases SET title = ?, description = ?, result = ?, image = ?, images = ?, updated_at = datetime(\'now\') WHERE id = ?'
  ).run(
    title || existing.title,
    description || existing.description,
    result !== undefined ? (result || null) : existing.result,
    allImages[0] || null,
    JSON.stringify(allImages),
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

  const images = getImages(existing);
  images.forEach((img) => {
    const imgPath = path.join(__dirname, '..', img);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  });

  db.prepare('DELETE FROM cases WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Дело удалено' });
}

module.exports = { getAll, getOne, create, update, remove };
