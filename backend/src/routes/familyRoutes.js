import express from 'express';
import multer from 'multer';
import {
  registerFamily,
  getFamilies,
  getDashboardStats,
  updateFamily,
  transferHouse,
  applyForService,
} from '../controllers/familyController.js';

const router = express.Router();

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP images and PDF files are allowed.'));
    }
  },
});

const uploadFields = upload.fields([
  { name: 'aadhaar', maxCount: 1 },
  { name: 'rentalAgreement', maxCount: 1 },
  { name: 'photo', maxCount: 1 },
]);

router.post('/register', uploadFields, registerFamily);
router.get('/', getFamilies);
router.get('/stats', getDashboardStats);
router.put('/:id', updateFamily);
router.post('/:id/transfer', uploadFields, transferHouse);
router.post('/:id/services', applyForService);

export default router;
