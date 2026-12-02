import { ApiResponse } from '../utils/ApiResponse.js';
import { getConnectionState } from '../config/database.js';
import config from '../config/index.js';

function formatUptime(seconds) {
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${d}d ${h}h ${m}m ${s}s`;
}

export function getHealth(req, res) {
  const uptimeSeconds = process.uptime();
  const dbState = getConnectionState();
  const memoryUsage = process.memoryUsage();

  const healthData = {
    status: dbState.isConnected ? 'ok' : 'degraded',
    service: 'GenCart API Server',
    environment: config.env,
    timestamp: new Date().toISOString(),
    uptime: {
      seconds: Math.floor(uptimeSeconds),
      human: formatUptime(uptimeSeconds),
    },
    database: {
      status: dbState.state,
      connected: dbState.isConnected,
      host: dbState.host,
      name: dbState.dbName,
    },
    system: {
      nodeVersion: process.version,
      platform: process.platform,
      memory: {
        rssMb: Math.round((memoryUsage.rss / 1024 / 1024) * 100) / 100,
        heapUsedMb: Math.round((memoryUsage.heapUsed / 1024 / 1024) * 100) / 100,
        heapTotalMb: Math.round((memoryUsage.heapTotal / 1024 / 1024) * 100) / 100,
      },
    },
  };

  const statusCode = dbState.isConnected ? 200 : 503;
  return ApiResponse.success(res, healthData, 'Server health check', statusCode);
}

export default { getHealth };
