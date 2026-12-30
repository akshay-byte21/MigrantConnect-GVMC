import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Routes
import authRoutes from './src/routes/authRoutes.js';
import familyRoutes from './src/routes/familyRoutes.js';
import landlordRoutes from './src/routes/landlordRoutes.js';

dotenv.config();

const app = express();

// Trust reverse proxy headers on Render / Railway for accurate rate limiting
app.set('trust proxy', 1);

// CORS configuration
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (no Origin header) or when FRONTEND_URL is not restricted yet
      if (!origin || allowedOrigins.length === 0) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
// Legacy fallback for any local /uploads paths
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});
app.use('/api/', apiLimiter);

const PORT = process.env.PORT || 5000;

const secretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const isRealKey = Boolean(secretKey) && !secretKey.includes('REPLACE_WITH');

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'MigrantConnect API is running smoothly.',
    supabaseConfigured: Boolean(process.env.SUPABASE_URL && isRealKey),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/families', familyRoutes);
app.use('/api/landlord', landlordRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack || err.message);
  const status = err.name === 'MulterError' ? 400 : 500;
  res.status(status).json({
    status: 'error',
    message:
      process.env.NODE_ENV === 'production' && status === 500
        ? 'Something went wrong!'
        : err.message || 'Something went wrong!',
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
