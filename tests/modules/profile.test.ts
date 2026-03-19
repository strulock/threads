import { describe, it, expect, beforeEach } from 'vitest';
import { createMockClient } from '../helpers/mock-client.js';
import { getProfile, lookupProfile, getProfilePosts } from '../../src/modules/profile.js';

describe('profile module', () => {
  const mockClient = createMockClient();

  beforeEach(() => {
    mockClient.get.mockReset();
  });

  describe('getProfile', () => {
    it('fetches profile by user ID', async () => {
      mockClient.get.mockResolvedValueOnce({
        id: '12345',
        username: 'testuser',
        name: 'Test User',
      });

      const result = await getProfile(mockClient, '12345');

      expect(mockClient.get).toHaveBeenCalledWith('/12345', {
        fields: 'id,username,name,threads_profile_picture_url,threads_biography,is_verified',
      });
      expect(result.username).toBe('testuser');
    });

    it('fetches own profile with "me"', async () => {
      mockClient.get.mockResolvedValueOnce({ id: '12345', username: 'me' });

      await getProfile(mockClient, 'me');

      expect(mockClient.get).toHaveBeenCalledWith('/me', expect.any(Object));
    });
  });

  describe('lookupProfile', () => {
    it('looks up profile by username', async () => {
      mockClient.get.mockResolvedValueOnce({
        id: '67890',
        username: 'otheruser',
      });

      const result = await lookupProfile(mockClient, 'otheruser');

      expect(mockClient.get).toHaveBeenCalledWith('/profile_lookup', {
        username: 'otheruser',
        fields: 'id,username,name,threads_profile_picture_url,threads_biography,is_verified',
      });
      expect(result.id).toBe('67890');
    });
  });

  describe('getProfilePosts', () => {
    it('fetches posts for a profile', async () => {
      mockClient.get.mockResolvedValueOnce({
        data: [{ id: 'p1', text: 'Hello' }],
      });

      const result = await getProfilePosts(mockClient, '12345');

      expect(mockClient.get).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        fields: expect.any(String),
      }));
      expect(result.data).toHaveLength(1);
    });

    it('passes pagination params', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await getProfilePosts(mockClient, '12345', { limit: 5, before: 'cur1' });

      expect(mockClient.get).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        limit: '5',
        before: 'cur1',
      }));
    });
  });
});
