import { describe, it, expect, beforeEach } from 'vitest';
import { createMockClient } from '../helpers/mock-client.js';
import { listPosts, createPost, getPost, deletePost, getContainerStatus, getPublishingLimit } from '../../src/modules/posts.js';

describe('posts module', () => {
  const mockClient = createMockClient();

  beforeEach(() => {
    mockClient.get.mockReset();
    mockClient.post.mockReset();
    mockClient.delete.mockReset();
  });

  describe('listPosts', () => {
    it('fetches posts for a user with fields', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [{ id: '1', text: 'Hello' }] });

      const result = await listPosts(mockClient, '12345');

      expect(mockClient.get).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        fields: expect.any(String),
      }));
      expect(result.data).toHaveLength(1);
    });

    it('passes pagination params', async () => {
      mockClient.get.mockResolvedValueOnce({ data: [] });

      await listPosts(mockClient, '12345', { limit: 5, after: 'cursor123' });

      expect(mockClient.get).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        limit: '5',
        after: 'cursor123',
      }));
    });
  });

  describe('createPost', () => {
    it('creates a text post in two steps (container + publish)', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'container-1' });
      mockClient.post.mockResolvedValueOnce({ id: 'published-1' });

      const result = await createPost(mockClient, {
        userId: '12345',
        text: 'Hello Threads!',
        mediaType: 'TEXT',
      });

      expect(mockClient.post).toHaveBeenCalledTimes(2);
      // First call: create container
      expect(mockClient.post).toHaveBeenNthCalledWith(1, '/12345/threads', expect.objectContaining({
        text: 'Hello Threads!',
        media_type: 'TEXT',
      }));
      // Second call: publish
      expect(mockClient.post).toHaveBeenNthCalledWith(2, '/12345/threads_publish', {
        creation_id: 'container-1',
      });
      expect(result.id).toBe('published-1');
    });

    it('creates an image post with image_url', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'container-2' });
      mockClient.post.mockResolvedValueOnce({ id: 'published-2' });

      await createPost(mockClient, {
        userId: '12345',
        mediaType: 'IMAGE',
        imageUrl: 'https://example.com/image.jpg',
        text: 'Check this out',
      });

      expect(mockClient.post).toHaveBeenNthCalledWith(1, '/12345/threads', expect.objectContaining({
        media_type: 'IMAGE',
        image_url: 'https://example.com/image.jpg',
        text: 'Check this out',
      }));
    });

    it('passes reply_control when specified', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'c1' });
      mockClient.post.mockResolvedValueOnce({ id: 'p1' });

      await createPost(mockClient, {
        userId: '12345',
        text: 'Limited replies',
        mediaType: 'TEXT',
        replyControl: 'mentioned_only',
      });

      expect(mockClient.post).toHaveBeenNthCalledWith(1, '/12345/threads', expect.objectContaining({
        reply_control: 'mentioned_only',
      }));
    });

    it('passes link_attachment when specified', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'c1' });
      mockClient.post.mockResolvedValueOnce({ id: 'p1' });

      await createPost(mockClient, {
        userId: '12345',
        text: 'Check this link',
        mediaType: 'TEXT',
        linkAttachment: 'https://example.com',
      });

      expect(mockClient.post).toHaveBeenNthCalledWith(1, '/12345/threads', expect.objectContaining({
        link_attachment: 'https://example.com',
      }));
    });
  });

  describe('getPost', () => {
    it('fetches a single post by ID', async () => {
      mockClient.get.mockResolvedValueOnce({ id: '999', text: 'Found it' });

      const result = await getPost(mockClient, '999');

      expect(mockClient.get).toHaveBeenCalledWith('/999', expect.objectContaining({
        fields: expect.any(String),
      }));
      expect(result.id).toBe('999');
    });
  });

  describe('deletePost', () => {
    it('deletes a post by ID', async () => {
      mockClient.delete.mockResolvedValueOnce({ success: true });

      const result = await deletePost(mockClient, '999');

      expect(mockClient.delete).toHaveBeenCalledWith('/999');
      expect(result).toEqual({ success: true });
    });
  });

  describe('getContainerStatus', () => {
    it('fetches container status', async () => {
      mockClient.get.mockResolvedValueOnce({
        id: 'c1',
        status: 'FINISHED',
      });

      const result = await getContainerStatus(mockClient, 'c1');

      expect(mockClient.get).toHaveBeenCalledWith('/c1', {
        fields: 'id,status,error_message',
      });
      expect(result.status).toBe('FINISHED');
    });
  });

  describe('getPublishingLimit', () => {
    it('fetches publishing quota', async () => {
      mockClient.get.mockResolvedValueOnce({
        data: [{ quota_usage: 3, config: { quota_total: 250, quota_duration: 86400 } }],
      });

      const result = await getPublishingLimit(mockClient, '12345');

      expect(mockClient.get).toHaveBeenCalledWith('/12345/threads_publishing_limit', {
        fields: 'quota_usage,config',
      });
      expect(result.data[0].quota_usage).toBe(3);
    });
  });
});
