import app from './app.js';
import config from './config/index.js';
import { connectDB, disconnectDB } from './config/database.js';
import { initRecommendationScheduler, stopRecommendationScheduler } from './services/recommendation/scheduler.js';
import Product from './models/Product.js';
import { seedDefaultUsers } from './scripts/seedAdmin.js';
import { seedCatalog } from './scripts/seedProducts.js';
import logger from './utils/logger.js';

let server;

async function startServer() {
  try {
    // Attempt database connection
    await connectDB();

    if (process.env.AUTO_SEED === 'true') {
      const existingProducts = await Product.countDocuments();
      if (existingProducts === 0) {
        logger.info('Empty database detected with AUTO_SEED=true. Seeding initial users & catalog...');
        await seedDefaultUsers();
        await seedCatalog();
      }
    }

    // Start background recommendation similarity matrix trainer & cron scheduler
    initRecommendationScheduler();

    server = app.listen(config.port, () => {
      logger.info(
        `GenCart Server running in [${config.env}] mode on port http://localhost:${config.port}`
      );
      logger.info(`Health check available at http://localhost:${config.port}/api/v1/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown handler
async function handleShutdown(signal) {
  logger.info(`Received ${signal}. Initiating graceful shutdown...`);
  stopRecommendationScheduler();
  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed.');
      await disconnectDB();
      logger.info('Process terminated gracefully.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();
