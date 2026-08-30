const express = require('express');
const router = express.Router();
const { getAll, markRead, archive, unarchive, remove } = require('../controllers/order.controller');
const auth = require('../middleware/auth');

router.get('/', auth, getAll);
router.patch('/:id/read', auth, markRead);
router.patch('/:id/archive', auth, archive);
router.patch('/:id/unarchive', auth, unarchive);
router.delete('/:id', auth, remove);

module.exports = router;
