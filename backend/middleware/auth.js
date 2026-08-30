const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error('JWT_SECRET is not set in environment');
    return res.status(500).json({ success: false, error: 'Сервер не настроен' });
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Требуется авторизация' });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.adminId = payload.id;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Недействительный токен' });
  }
}

module.exports = authMiddleware;
