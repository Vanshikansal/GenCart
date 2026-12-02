import config from '../config/index.js';
import logger from '../utils/logger.js';
import { ApiError } from '../utils/ApiError.js';
import { ZodError } from 'zod';

export function notFoundHandler(req, res, next) {
  const error = ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`);
  next(error);
}

export function errorHandler(err, req, res, _next) {
  let error = err;

  // Handle Zod Validation Error
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    error = ApiError.badRequest('Validation failed', formattedErrors);
  }
  // Handle Mongoose CastError (e.g., invalid ObjectId)
  else if (err.name === 'CastError') {
    const message = `Invalid ${err.path}: ${err.value}`;
    error = ApiError.badRequest(message);
  }
  // Handle Mongoose Validation Error
  else if (err.name === 'ValidationError') {
    const formattedErrors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    error = ApiError.badRequest('Validation Error', formattedErrors);
  }
  // Handle Mongo Duplicate Key Error (code 11000)
  else if (err.code === 11000) {
    const keys = Object.keys(err.keyValue || {});
    const field = keys.length ? keys[0] : 'field';
    const message = `Duplicate value entered for ${field}. Value must be unique.`;
    error = ApiError.conflict(message);
  }
  // Handle JSON Syntax Error in body
  else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    error = ApiError.badRequest('Malformed JSON in request body');
  }
  // If not already an ApiError, wrap it
  else if (!(err instanceof ApiError)) {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, [], err.stack);
  }

  // Log error in non-test environment
  if (!config.isTest) {
    if (error.statusCode >= 500) {
      logger.error(`[${req.method}] ${req.originalUrl} - ${error.message}`, error.stack);
    } else {
      logger.warn(`[${req.method}] ${req.originalUrl} - ${error.statusCode} ${error.message}`);
    }
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors || [],
    ...(config.isDevelopment && { stack: error.stack }),
  };

  return res.status(error.statusCode).json(response);
}

export default { notFoundHandler, errorHandler };
