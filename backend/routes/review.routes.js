const express = require('express');
const router = express.Router();
const { getApproved, getPending, create, approve, remove } = require('../controllers/review.controller');
const auth = require('../middleware/auth');

router.get('/', getApproved);
router.post('/', create);
router.get('/pending', auth, getPending);
router.patch('/:id/approve', auth, approve);
router.delete('/:id', auth, remove);

module.exports = router;
