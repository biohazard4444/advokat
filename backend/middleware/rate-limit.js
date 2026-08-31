const rateLimit = require('express-rate-limit');

const leadRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Слишком много запросов. Попробуйте позже.'
  }
});

const reviewRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Слишком много отзывов. Попробуйте позже.'
  }
});

module.exports = { leadRateLimit, reviewRateLimit };
