function errorHandler(err, _req, res, _next) {
  console.error('Unhandled error:', err.message);

  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ success: false, error: 'Доступ запрещён' });
  }

  res.status(500).json({ success: false, error: 'Внутренняя ошибка сервера' });
}

module.exports = errorHandler;
