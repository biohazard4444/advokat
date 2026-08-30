const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

async function login(req, res) {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error('JWT_SECRET is not set in environment');
    return res.status(500).json({ success: false, error: 'Сервер не настроен' });
  }

  const { login, password } = req.body || {};

  if (!login || !password) {
    return res.status(400).json({ success: false, error: 'Укажите логин и пароль' });
  }

  const admin = db.prepare('SELECT * FROM admin WHERE login = ?').get(login);
  if (!admin) {
    return res.status(401).json({ success: false, error: 'Неверный логин или пароль' });
  }

  const valid = bcrypt.compareSync(password, admin.password_hash);
  if (!valid) {
    return res.status(401).json({ success: false, error: 'Неверный логин или пароль' });
  }

  const token = jwt.sign({ id: admin.id, login: admin.login }, JWT_SECRET, { expiresIn: '24h' });
  return res.json({ success: true, token });
}

function me(req, res) {
  const admin = db.prepare('SELECT id, login FROM admin WHERE id = ?').get(req.adminId);
  if (!admin) {
    return res.status(404).json({ success: false, error: 'Администратор не найден' });
  }
  return res.json({ success: true, admin });
}

module.exports = { login, me };
