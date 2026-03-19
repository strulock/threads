import { describe, it, expect, beforeEach } from 'vitest';
import { createMockClient } from '../helpers/mock-client.js';
import { getReplies, createReply, manageReply } from '../../src/modules/replies.js';

describe('replies module', () => {
  const mockClient = createMockClient();

  beforeEach(() => {
    mockClient.get.mockReset();
    mockClient.post.mockReset();
  });

  describe('getReplies', () => {
    it('fetches replies for a post', async () => {
      mockClient.get.mockResolvedValueOnce({
        data: [{ id: 'r1', text: 'Nice post!' }],
      });

      const result = await getReplies(mockClient, 'post-123');

      expect(mockClient.get).toHaveBeenCalledWith('/post-123/replies', expect.objectContaining({
        fields: expect.any(String),
      }));
      expect(result.data).toHaveLength(1);
    });

    it('passes pagination params', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await getReplies(mockClient, 'post-123', { limit: 10, after: 'abc' });

      expect(mockClient.get).toHaveBeenCalledWith('/post-123/replies', expect.objectContaining({
        limit: '10',
        after: 'abc',
      }));
    });

    it('supports reverse flag', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await getReplies(mockClient, 'post-123', undefined, true);

      expect(mockClient.get).toHaveBeenCalledWith('/post-123/replies', expect.objectContaining({
        reverse: 'true',
      }));
    });
  });

  describe('createReply', () => {
    it('creates a text reply (two-step)', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'container-r1' });
      mockClient.post.mockResolvedValueOnce({ id: 'published-r1' });

      const result = await createReply(mockClient, {
        userId: '12345',
        text: 'Great thread!',
        replyTo: 'post-123',
        mediaType: 'TEXT',
      });

      expect(mockClient.post).toHaveBeenNthCalledWith(1, '/12345/threads', expect.objectContaining({
        text: 'Great thread!',
        media_type: 'TEXT',
        reply_to_id: 'post-123',
      }));
      expect(mockClient.post).toHaveBeenNthCalledWith(2, '/12345/threads_publish', {
        creation_id: 'container-r1',
      });
      expect(result.id).toBe('published-r1');
    });
  });

  describe('manageReply', () => {
    it('hides a reply', async () => {
      mockClient.post.mockResolvedValueOnce({ success: true });

      const result = await manageReply(mockClient, { replyId: 'r1', hide: true });

      expect(mockClient.post).toHaveBeenCalledWith('/r1/manage_reply', {
        hide: 'true',
      });
      expect(result).toEqual({ success: true });
    });

    it('unhides a reply', async () => {
      mockClient.post.mockResolvedValueOnce({ success: true });

      await manageReply(mockClient, { replyId: 'r1', hide: false });

      expect(mockClient.post).toHaveBeenCalledWith('/r1/manage_reply', {
        hide: 'false',
      });
    });
  });
});
