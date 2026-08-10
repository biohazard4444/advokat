const express = require('express');
const router = express.Router();
const { handleLead } = require('../controllers/lead.controller');
const { leadRateLimit } = require('../middleware/rate-limit');

router.post('/', leadRateLimit, handleLead);

module.exports = router;