const express = require('express');
const router = express.Router();
const { login, me } = require('../controllers/admin.controller');
const auth = require('../middleware/auth');

router.post('/login', login);
router.get('/me', auth, me);

module.exports = router;
