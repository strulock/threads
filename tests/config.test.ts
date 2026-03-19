import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadConfig } from '../src/config.js';

describe('loadConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('loads required variables from env', () => {
    process.env.THREADS_ACCESS_TOKEN = 'test-token';
    process.env.THREADS_USER_ID = '12345';

    const config = loadConfig();
    expect(config.accessToken).toBe('test-token');
    expect(config.userId).toBe('12345');
    expect(config.baseUrl).toBe('https://graph.threads.net/v1.0');
  });

  it('throws when THREADS_ACCESS_TOKEN is missing', () => {
    process.env.THREADS_USER_ID = '12345';
    delete process.env.THREADS_ACCESS_TOKEN;
    expect(() => loadConfig()).toThrow('THREADS_ACCESS_TOKEN');
  });

  it('throws when THREADS_USER_ID is missing', () => {
    process.env.THREADS_ACCESS_TOKEN = 'test-token';
    delete process.env.THREADS_USER_ID;
    expect(() => loadConfig()).toThrow('THREADS_USER_ID');
  });

  it('loads optional variables', () => {
    process.env.THREADS_ACCESS_TOKEN = 'test-token';
    process.env.THREADS_USER_ID = '12345';
    process.env.THREADS_APP_ID = 'app-id';
    process.env.THREADS_APP_SECRET = 'app-secret';

    const config = loadConfig();
    expect(config.appId).toBe('app-id');
    expect(config.appSecret).toBe('app-secret');
  });

  it('allows base URL override', () => {
    process.env.THREADS_ACCESS_TOKEN = 'test-token';
    process.env.THREADS_USER_ID = '12345';
    process.env.THREADS_BASE_URL = 'https://custom.api.com/v2';

    const config = loadConfig();
    expect(config.baseUrl).toBe('https://custom.api.com/v2');
  });

  it('accepts overrides from options parameter', () => {
    process.env.THREADS_ACCESS_TOKEN = 'env-token';
    process.env.THREADS_USER_ID = 'env-user';

    const config = loadConfig({ accessToken: 'override-token', userId: 'override-user' });
    expect(config.accessToken).toBe('override-token');
    expect(config.userId).toBe('override-user');
  });

  it('options override only specified fields', () => {
    process.env.THREADS_ACCESS_TOKEN = 'env-token';
    process.env.THREADS_USER_ID = 'env-user';

    const config = loadConfig({ accessToken: 'override-token' });
    expect(config.accessToken).toBe('override-token');
    expect(config.userId).toBe('env-user');
  });
});
