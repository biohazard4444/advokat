const express = require('express');
const router = express.Router();
const { login, me } = require('../controllers/admin.controller');
const auth = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Слишком много попыток. Попробуйте позже.' },
});

router.post('/login', loginRateLimit, login);
router.get('/me', auth, me);

module.exports = router;
