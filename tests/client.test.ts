import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createClient, ThreadsApiError, AuthenticationError, RateLimitError } from '../src/client.js';

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('createClient', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  const client = createClient({
    accessToken: 'test-token',
    userId: '12345',
    baseUrl: 'https://graph.threads.net/v1.0',
  });

  describe('GET requests', () => {
    it('appends access_token to query params', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      });

      await client.get('/me/threads');

      const calledUrl = new URL(mockFetch.mock.calls[0][0]);
      expect(calledUrl.searchParams.get('access_token')).toBe('test-token');
    });

    it('prepends base URL to path', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ id: '1' }),
      });

      await client.get('/me/threads');

      const calledUrl = new URL(mockFetch.mock.calls[0][0]);
      expect(calledUrl.origin + calledUrl.pathname).toBe('https://graph.threads.net/v1.0/me/threads');
    });

    it('merges additional query params', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      });

      await client.get('/me/threads', { limit: '10', fields: 'id,text' });

      const calledUrl = new URL(mockFetch.mock.calls[0][0]);
      expect(calledUrl.searchParams.get('limit')).toBe('10');
      expect(calledUrl.searchParams.get('fields')).toBe('id,text');
      expect(calledUrl.searchParams.get('access_token')).toBe('test-token');
    });

    it('returns parsed JSON response', async () => {
      const responseData = { data: [{ id: '1', text: 'Hello' }] };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(responseData),
      });

      const result = await client.get('/me/threads');
      expect(result).toEqual(responseData);
    });
  });

  describe('POST requests', () => {
    it('sends POST method with params as query string', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ id: '123' }),
      });

      await client.post('/me/threads', { text: 'Hello', media_type: 'TEXT' });

      expect(mockFetch.mock.calls[0][1].method).toBe('POST');
      const calledUrl = new URL(mockFetch.mock.calls[0][0]);
      expect(calledUrl.searchParams.get('text')).toBe('Hello');
      expect(calledUrl.searchParams.get('media_type')).toBe('TEXT');
    });
  });

  describe('DELETE requests', () => {
    it('sends DELETE method', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });

      await client.delete('/123456');

      expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
    });
  });

  describe('error handling', () => {
    it('throws AuthenticationError on 401', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({
          error: { message: 'Invalid token', type: 'OAuthException', code: 190 },
        }),
      });

      await expect(client.get('/me')).rejects.toThrow(AuthenticationError);
    });

    it('throws RateLimitError on 429', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 429,
        json: () => Promise.resolve({
          error: { message: 'Rate limit exceeded', type: 'OAuthException', code: 32 },
        }),
      });

      await expect(client.get('/me')).rejects.toThrow(RateLimitError);
    });

    it('throws ThreadsApiError on other errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({
          error: { message: 'Bad request', type: 'OAuthException', code: 100 },
        }),
      });

      await expect(client.get('/me')).rejects.toThrow(ThreadsApiError);
    });

    it('includes error details in ThreadsApiError', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({
          error: { message: 'Invalid parameter', type: 'OAuthException', code: 100 },
        }),
      });

      try {
        await client.get('/me');
      } catch (e) {
        expect(e).toBeInstanceOf(ThreadsApiError);
        const err = e as ThreadsApiError;
        expect(err.message).toBe('Invalid parameter');
        expect(err.statusCode).toBe(400);
        expect(err.code).toBe(100);
        expect(err.type).toBe('OAuthException');
      }
    });

    it('handles non-JSON error responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('not json')),
      });

      await expect(client.get('/me')).rejects.toThrow(ThreadsApiError);
    });
  });
});
