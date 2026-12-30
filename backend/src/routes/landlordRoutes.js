import express from 'express';
import multer from 'multer';
import {
  getTenants,
  verifyTenant,
  registerLandlord,
  addProperty,
  getLandlords,
  verifyLandlordProperty,
} from '../controllers/landlordController.js';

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

const router = express.Router();

router.get('/tenants/:phone', getTenants);
router.post('/verify-tenant', verifyTenant);
router.post('/register', registerLandlord);
router.post('/properties', upload.single('propertyDocument'), addProperty);
router.get('/all', getLandlords);
router.post('/verify-property', verifyLandlordProperty);

export default router;
