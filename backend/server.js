require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const hpp = require('hpp');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { connectDB } = require('./config/db');
const { seedDefaultSuperAdmin } = require('./utils/seedAdmin');
const { seedJobOpenings } = require('./utils/seedOpenings');
const { seedSchoolProfile } = require('./utils/seedSchoolProfile');
const { seedClasses } = require('./utils/seedClasses');
const { sanitizeInput } = require('./middleware/sanitize.middleware');
const { notFound, errorHandler } = require('./middleware/error.middleware');
const apiRoutes = require('./routes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// 1. Core Security & Performance Tuning
app.disable('x-powered-by');
app.set('etag', 'strong');
app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(compression({
  level: 6,
  threshold: 1024
}));

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5174')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    const isDevLocalhost =
      process.env.NODE_ENV !== 'production' &&
      /^http:\/\/(localhost|127\.0\.0\.1):(51\d{2}|30\d{2})$/.test(origin || '');
    if (!origin || allowedOrigins.includes(origin) || isDevLocalhost) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

// 2. Request Body Caps, HPP & Sanitization
// Allow up to 6mb specifically for School Profile Base64 crest/signature/seal uploads
app.use('/api/school-profile', express.json({ limit: '6mb' }));
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));
app.use(hpp());
app.use(sanitizeInput);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// 3. Rate Limiting (Global API + Stricter Login Protection)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please wait 15 minutes.' }
});

app.use('/api', apiLimiter);
app.use('/api/auth/login', loginLimiter);

// 4. Health Probe & Versioned API Router
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'gurukul-sms-backend',
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

app.use('/api', apiRoutes);

// 5. 404 & Centralized Error Pipeline
app.use(notFound);
app.use(errorHandler);

// 6. Boot Database + Seed Default Super Admin + Graceful Shutdown
let server;

async function startServer() {
  try {
    await connectDB();
    await seedDefaultSuperAdmin();
    await seedJobOpenings();
    await seedSchoolProfile();
    await seedClasses();

    server = app.listen(PORT, () => {
      console.log(`Gurukul ERP Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start backend server:', err.message);
    process.exit(1);
  }
}

function shutdown(signal) {
  console.log(`${signal} received. Closing server gracefully...`);
  if (server) {
    server.close(() => {
      const mongoose = require('mongoose');
      mongoose.connection.close(false).then(() => process.exit(0));
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
