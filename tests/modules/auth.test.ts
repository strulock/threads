import { describe, it, expect, beforeEach } from 'vitest';
import { createMockClient } from '../helpers/mock-client.js';
import { exchangeToken, refreshToken } from '../../src/modules/auth.js';

describe('auth module', () => {
  const mockClient = createMockClient();

  beforeEach(() => {
    mockClient.get.mockReset();
    mockClient.post.mockReset();
  });

  describe('exchangeToken', () => {
    it('calls oauth/access_token with correct params', async () => {
      mockClient.get.mockResolvedValueOnce({
        access_token: 'short-lived-token',
        token_type: 'bearer',
      });

      const result = await exchangeToken(mockClient, {
        appId: 'app123',
        appSecret: 'secret456',
        code: 'auth-code',
        redirectUri: 'https://example.com/callback',
      });

      expect(mockClient.get).toHaveBeenCalledWith('/oauth/access_token', {
        client_id: 'app123',
        client_secret: 'secret456',
        code: 'auth-code',
        grant_type: 'authorization_code',
        redirect_uri: 'https://example.com/callback',
      });
      expect(result.access_token).toBe('short-lived-token');
    });
  });

  describe('refreshToken', () => {
    it('calls refresh_access_token with correct params', async () => {
      mockClient.get.mockResolvedValueOnce({
        access_token: 'new-long-lived-token',
        token_type: 'bearer',
        expires_in: 5184000,
      });

      const result = await refreshToken(mockClient, { accessToken: 'old-token' });

      expect(mockClient.get).toHaveBeenCalledWith('/refresh_access_token', {
        grant_type: 'th_refresh_token',
        access_token: 'old-token',
      });
      expect(result.access_token).toBe('new-long-lived-token');
      expect(result.expires_in).toBe(5184000);
    });
  });
});
