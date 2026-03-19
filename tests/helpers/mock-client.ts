import { vi } from 'vitest';
import type { ThreadsClient } from '../../src/types.js';

export function createMockClient(): ThreadsClient & {
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
} {
  return {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  };
}
