const express = require('express');
const router = express.Router();
const { getAll, markRead, remove } = require('../controllers/order.controller');
const auth = require('../middleware/auth');

router.get('/', auth, getAll);
router.patch('/:id/read', auth, markRead);
router.delete('/:id', auth, remove);

module.exports = router;
