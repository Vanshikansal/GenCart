import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('5000').transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGO_URI: z.string().optional(),
  MONGO_URL: z.string().optional(),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RAILWAY_PUBLIC_DOMAIN: z.string().optional(),
  RENDER_EXTERNAL_URL: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000').transform((val) => parseInt(val, 10)),
  RATE_LIMIT_MAX: z.string().default('500').transform((val) => parseInt(val, 10)),
  JWT_ACCESS_SECRET: z.string().default('gencart_jwt_access_super_secret_key_12345'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().default('gencart_jwt_refresh_super_secret_key_67890'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment variables:', parsedEnv.error.format());
  process.exit(1);
}

const corsOrigins = parsedEnv.data.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
if (parsedEnv.data.RAILWAY_PUBLIC_DOMAIN) {
  corsOrigins.push(`https://${parsedEnv.data.RAILWAY_PUBLIC_DOMAIN}`);
}
if (parsedEnv.data.RENDER_EXTERNAL_URL) {
  corsOrigins.push(parsedEnv.data.RENDER_EXTERNAL_URL);
}

const config = {
  port: parsedEnv.data.PORT,
  env: parsedEnv.data.NODE_ENV,
  isProduction: parsedEnv.data.NODE_ENV === 'production',
  isDevelopment: parsedEnv.data.NODE_ENV === 'development',
  isTest: parsedEnv.data.NODE_ENV === 'test',
  mongo: {
    uri: parsedEnv.data.MONGO_URI || parsedEnv.data.MONGO_URL || 'mongodb://localhost:27017/gencart',
  },
  cors: {
    origins: corsOrigins,
  },
  rateLimit: {
    windowMs: parsedEnv.data.RATE_LIMIT_WINDOW_MS,
    max: parsedEnv.data.RATE_LIMIT_MAX,
  },
  jwt: {
    accessSecret: parsedEnv.data.JWT_ACCESS_SECRET,
    accessExpiresIn: parsedEnv.data.JWT_ACCESS_EXPIRES_IN,
    refreshSecret: parsedEnv.data.JWT_REFRESH_SECRET,
    refreshExpiresIn: parsedEnv.data.JWT_REFRESH_EXPIRES_IN,
  },
};

export default config;
