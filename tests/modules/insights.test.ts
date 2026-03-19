import { describe, it, expect, beforeEach } from 'vitest';
import { createMockClient } from '../helpers/mock-client.js';
import { getPostInsights, getUserInsights } from '../../src/modules/insights.js';

describe('insights module', () => {
  const mockClient = createMockClient();

  beforeEach(() => {
    mockClient.get.mockReset();
  });

  describe('getPostInsights', () => {
    it('fetches insights for a post', async () => {
      mockClient.get.mockResolvedValueOnce({
        data: [
          { name: 'views', period: 'lifetime', values: [{ value: 100 }], title: 'Views', description: 'Total views', id: '1' },
          { name: 'likes', period: 'lifetime', values: [{ value: 42 }], title: 'Likes', description: 'Total likes', id: '2' },
        ],
      });

      const result = await getPostInsights(mockClient, 'post-123');

      expect(mockClient.get).toHaveBeenCalledWith('/post-123/insights', {
        metric: 'views,likes,replies,reposts,quotes',
      });
      expect(result.data).toHaveLength(2);
      expect(result.data[0].name).toBe('views');
    });

    it('allows custom metrics', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await getPostInsights(mockClient, 'post-123', ['views', 'likes']);

      expect(mockClient.get).toHaveBeenCalledWith('/post-123/insights', {
        metric: 'views,likes',
      });
    });
  });

  describe('getUserInsights', () => {
    it('fetches user-level insights', async () => {
      mockClient.get.mockResolvedValueOnce({
        data: [
          { name: 'views', period: 'day', total_value: { value: 500 }, title: 'Views', description: 'Daily views', id: '3' },
        ],
      });

      const result = await getUserInsights(mockClient, '12345');

      expect(mockClient.get).toHaveBeenCalledWith('/12345/threads_insights', expect.objectContaining({
        metric: 'views,likes,replies,reposts,quotes,followers_count,follower_demographics',
      }));
      expect(result.data[0].total_value?.value).toBe(500);
    });

    it('allows custom metrics and date range', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await getUserInsights(mockClient, '12345', {
        metrics: ['views', 'followers_count'],
        since: '2024-01-01',
        until: '2024-01-31',
      });

      expect(mockClient.get).toHaveBeenCalledWith('/12345/threads_insights', {
        metric: 'views,followers_count',
        since: '2024-01-01',
        until: '2024-01-31',
      });
    });
  });
});
