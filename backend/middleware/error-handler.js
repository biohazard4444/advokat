function errorHandler(err, _req, res, _next) {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, error: 'Внутренняя ошибка сервера' });
}

module.exports = errorHandler;