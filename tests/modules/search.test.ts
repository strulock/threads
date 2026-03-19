import { describe, it, expect, beforeEach } from 'vitest';
import { createMockClient } from '../helpers/mock-client.js';
import { searchPosts } from '../../src/modules/search.js';

describe('search module', () => {
  const mockClient = createMockClient();

  beforeEach(() => {
    mockClient.get.mockReset();
  });

  describe('searchPosts', () => {
    it('searches posts by keyword', async () => {
      mockClient.get.mockResolvedValueOnce({
        data: [{ id: 's1', text: 'Found this' }],
      });

      const result = await searchPosts(mockClient, { query: 'typescript' });

      expect(mockClient.get).toHaveBeenCalledWith('/keyword_search', expect.objectContaining({
        q: 'typescript',
        fields: expect.any(String),
      }));
      expect(result.data).toHaveLength(1);
    });

    it('passes search type', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await searchPosts(mockClient, { query: 'test', searchType: 'RECENT' });

      expect(mockClient.get).toHaveBeenCalledWith('/keyword_search', expect.objectContaining({
        q: 'test',
        search_type: 'RECENT',
      }));
    });

    it('passes pagination params', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await searchPosts(mockClient, { query: 'test' }, { limit: 5 });

      expect(mockClient.get).toHaveBeenCalledWith('/keyword_search', expect.objectContaining({
        q: 'test',
        limit: '5',
      }));
    });
  });
});
