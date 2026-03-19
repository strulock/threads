import 'dotenv/config';
import type { ThreadsConfig } from './types.js';

export interface ConfigOverrides {
  accessToken?: string;
  userId?: string;
  baseUrl?: string;
}

export function loadConfig(overrides?: ConfigOverrides): ThreadsConfig {
  const accessToken = overrides?.accessToken ?? process.env.THREADS_ACCESS_TOKEN;
  const userId = overrides?.userId ?? process.env.THREADS_USER_ID;
  const baseUrl = overrides?.baseUrl ?? process.env.THREADS_BASE_URL ?? 'https://graph.threads.net/v1.0';

  if (!accessToken) {
    throw new Error('Missing required environment variable: THREADS_ACCESS_TOKEN');
  }
  if (!userId) {
    throw new Error('Missing required environment variable: THREADS_USER_ID');
  }

  return {
    accessToken,
    userId,
    baseUrl,
    appId: process.env.THREADS_APP_ID,
    appSecret: process.env.THREADS_APP_SECRET,
  };
}
