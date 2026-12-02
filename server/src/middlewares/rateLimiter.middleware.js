import rateLimit from 'express-rate-limit';
import config from '../config/index.js';
import { ApiError } from '../utils/ApiError.js';

export const globalRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  skip: () => config.isDevelopment || config.isTest,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, _next) => {
    const error = ApiError.tooManyRequests(
      `Too many requests from this IP. Please try again after ${Math.ceil(config.rateLimit.windowMs / 60000)} minutes.`
    );
    res.status(error.statusCode).json({
      success: false,
      statusCode: error.statusCode,
      message: error.message,
      errors: [],
    });
  },
});

export default globalRateLimiter;
