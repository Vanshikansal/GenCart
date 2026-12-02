import cron from 'node-cron';
import recommendationService from './recommendation.service.js';
import logger from '../../utils/logger.js';

let cronTask = null;

export function initRecommendationScheduler() {
  if (cronTask) return;

  // Run initial training on server boot (non-blocking)
  setTimeout(() => {
    logger.info('Scheduler: Triggering initial recommendation model training on startup...');
    recommendationService.buildModels().catch((err) => {
      logger.warn(`Startup model training notice: ${err.message}`);
    });
  }, 2000);

  // Scheduled cron job: Runs every 2 hours to rebuild similarities with latest interaction data
  // '0 */2 * * *'
  cronTask = cron.schedule('0 */2 * * *', async () => {
    logger.info('Cron Scheduler: Starting scheduled recommendation matrix rebuild...');
    try {
      await recommendationService.buildModels();
      logger.info('Cron Scheduler: Recommendation matrices successfully refreshed.');
    } catch (err) {
      logger.error('Cron Scheduler: Model refresh failed:', err.message);
    }
  });

  logger.info('Recommendation scheduler initialized (cron interval: every 2 hours).');
}

export function stopRecommendationScheduler() {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
  }
}

export default {
  initRecommendationScheduler,
  stopRecommendationScheduler,
};
