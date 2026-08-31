const express = require('express');
const router = express.Router();
const { getApproved, getPending, getStats, create, approve, remove } = require('../controllers/review.controller');
const auth = require('../middleware/auth');
const { reviewRateLimit } = require('../middleware/rate-limit');

router.get('/stats', getStats);
router.get('/', getApproved);
router.post('/', reviewRateLimit, create);
router.get('/pending', auth, getPending);
router.patch('/:id/approve', auth, approve);
router.delete('/:id', auth, remove);

module.exports = router;
