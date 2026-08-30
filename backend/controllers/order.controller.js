const db = require('../db/database');

function getAll(req, res) {
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
  const offset = parseInt(req.query.offset, 10) || 0;
  const archived = req.query.archived === '1' ? 1 : 0;

  const orders = db.prepare(
    'SELECT * FROM orders WHERE archived = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(archived, limit, offset);

  const total = db.prepare('SELECT COUNT(*) as count FROM orders WHERE archived = ?').get(archived).count;

  return res.json({ success: true, data: orders, total });
}

function markRead(req, res) {
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Заявка не найдена' });
  }

  db.prepare('UPDATE orders SET is_read = 1 WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Заявка отмечена как прочитанная' });
}

function archive(req, res) {
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Заявка не найдена' });
  }

  db.prepare('UPDATE orders SET archived = 1 WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Заявка перемещена в архив' });
}

function unarchive(req, res) {
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Заявка не найдена' });
  }

  db.prepare('UPDATE orders SET archived = 0 WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Заявка возвращена из архива' });
}

function remove(req, res) {
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Заявка не найдена' });
  }

  db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
  return res.json({ success: true, message: 'Заявка удалена' });
}

module.exports = { getAll, markRead, archive, unarchive, remove };
