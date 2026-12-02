import morgan from 'morgan';
import config from '../config/index.js';
import logger from '../utils/logger.js';

const stream = {
  write: (message) => logger.http(message.trim()),
};

const format = config.isProduction
  ? ':remote-addr - :method :url HTTP/:http-version :status :res[content-length] - :response-time ms'
  : ':method :url :status :response-time ms - :res[content-length]';

export const requestLogger = morgan(format, {
  stream,
  skip: (req) => config.isTest || req.url === '/health' || req.url === '/api/v1/health',
});

export default requestLogger;
