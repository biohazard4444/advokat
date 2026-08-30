const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { getAll, getOne, create, update, remove } = require('../controllers/case.controller');
const auth = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads', 'cases'),
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Только изображения'));
  },
});

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', auth, upload.array('images', 10), create);
router.put('/:id', auth, upload.array('images', 10), update);
router.delete('/:id', auth, remove);

module.exports = router;
