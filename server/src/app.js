import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import config from './config/index.js';
import requestLogger from './middlewares/requestLogger.middleware.js';
import globalRateLimiter from './middlewares/rateLimiter.middleware.js';
import mongoSanitizeMiddleware from './middlewares/sanitize.middleware.js';
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.js';
import apiRouter from './routes/index.js';
import { getHealth } from './controllers/health.controller.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust Railway / cloud reverse proxy for rate limiting & secure cookies
app.set('trust proxy', 1);

// Security HTTP headers (allowing curated external product images & Google Fonts)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'", 'https:'],
      },
    },
  })
);

// CORS configuration with allow-list
const allowedOrigins = [
  ...config.cors.origins,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (
      config.isDevelopment ||
      allowedOrigins.includes(origin) ||
      config.cors.origins.includes('*')
    ) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
  ],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Rate limiting
app.use(globalRateLimiter);

// Request body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser for refresh token httpOnly cookies
app.use(cookieParser());

// NoSQL query injection sanitization
app.use(mongoSanitizeMiddleware);

// HTTP request logging
app.use(requestLogger);

// Static file serving for uploads (local disk fallback)
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Direct top-level health endpoint
app.get('/health', getHealth);

// Versioned API routes
app.use('/api/v1', apiRouter);

// Serve built React frontend when running in unified production mode
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (
  (config.isProduction || process.env.RENDER === 'true' || Boolean(process.env.RAILWAY_ENVIRONMENT)) &&
  fs.existsSync(path.join(clientDistPath, 'index.html'))
) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// 404 Route handler
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

export default app;
