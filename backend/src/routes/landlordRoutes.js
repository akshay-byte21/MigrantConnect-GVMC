import express from 'express';
import { getTenants, verifyTenant, registerLandlord, addProperty, getLandlords, verifyLandlordProperty } from '../controllers/landlordController.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Setup multer for document uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/properties';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `prop-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

const router = express.Router();

router.get('/tenants/:phone', getTenants);
router.post('/verify-tenant', verifyTenant);
router.post('/register', registerLandlord);
router.post('/properties', upload.single('propertyDocument'), addProperty);
router.get('/all', getLandlords);
router.post('/verify-property', verifyLandlordProperty);

export default router;
