// src/config/env.ts

const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'CLIENT_URL',
  'NODE_ENV',
] as const;

export const validateEnv = (): void => {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error('Missing environment variables:', missing.join(', '));
    process.exit(1); // crash immediately — better than running broken
  }

  console.log('Environment variables validated');
};