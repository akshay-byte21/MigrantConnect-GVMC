import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { registerFamily, getFamilies, getDashboardStats, updateFamily, transferHouse, applyForService } from '../controllers/familyController.js';

const router = express.Router();

// Configure Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const uploadFields = upload.fields([
  { name: 'aadhaar', maxCount: 1 },
  { name: 'rentalAgreement', maxCount: 1 },
  { name: 'photo', maxCount: 1 }
]);

router.post('/register', uploadFields, registerFamily);
router.get('/', getFamilies);
router.get('/stats', getDashboardStats);
router.put('/:id', updateFamily);
router.post('/:id/transfer', uploadFields, transferHouse);
router.post('/:id/services', applyForService);

export default router;
