import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createMockClient } from '../helpers/mock-client.js';
import { createImageContainer, createVideoContainer, createCarouselContainer, publishContainer, waitForContainer } from '../../src/modules/media.js';

describe('media module', () => {
  const mockClient = createMockClient();

  beforeEach(() => {
    mockClient.get.mockReset();
    mockClient.post.mockReset();
  });

  describe('createImageContainer', () => {
    it('creates an image media container', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'img-container-1' });

      const result = await createImageContainer(mockClient, {
        userId: '12345',
        imageUrl: 'https://example.com/photo.jpg',
        text: 'My photo',
      });

      expect(mockClient.post).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        media_type: 'IMAGE',
        image_url: 'https://example.com/photo.jpg',
        text: 'My photo',
      }));
      expect(result.id).toBe('img-container-1');
    });

    it('creates image container as carousel item', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'img-c2' });

      await createImageContainer(mockClient, {
        userId: '12345',
        imageUrl: 'https://example.com/photo.jpg',
        isCarouselItem: true,
      });

      expect(mockClient.post).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        media_type: 'IMAGE',
        is_carousel_item: 'true',
      }));
    });
  });

  describe('createVideoContainer', () => {
    it('creates a video media container', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'vid-container-1' });

      const result = await createVideoContainer(mockClient, {
        userId: '12345',
        videoUrl: 'https://example.com/video.mp4',
        text: 'My video',
      });

      expect(mockClient.post).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        media_type: 'VIDEO',
        video_url: 'https://example.com/video.mp4',
        text: 'My video',
      }));
      expect(result.id).toBe('vid-container-1');
    });
  });

  describe('createCarouselContainer', () => {
    it('creates a carousel container with children', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'carousel-1' });

      const result = await createCarouselContainer(mockClient, {
        userId: '12345',
        children: ['child-1', 'child-2', 'child-3'],
        text: 'My carousel',
      });

      expect(mockClient.post).toHaveBeenCalledWith('/12345/threads', expect.objectContaining({
        media_type: 'CAROUSEL',
        children: 'child-1,child-2,child-3',
        text: 'My carousel',
      }));
      expect(result.id).toBe('carousel-1');
    });
  });

  describe('publishContainer', () => {
    it('publishes a container', async () => {
      mockClient.post.mockResolvedValueOnce({ id: 'published-1' });

      const result = await publishContainer(mockClient, '12345', 'container-1');

      expect(mockClient.post).toHaveBeenCalledWith('/12345/threads_publish', {
        creation_id: 'container-1',
      });
      expect(result.id).toBe('published-1');
    });
  });

  describe('waitForContainer', () => {
    it('returns immediately when status is FINISHED', async () => {
      mockClient.get.mockResolvedValueOnce({ id: 'c1', status: 'FINISHED' });

      const result = await waitForContainer(mockClient, 'c1', { pollInterval: 10 });

      expect(result.status).toBe('FINISHED');
      expect(mockClient.get).toHaveBeenCalledTimes(1);
    });

    it('polls until status is FINISHED', async () => {
      mockClient.get
        .mockResolvedValueOnce({ id: 'c1', status: 'IN_PROGRESS' })
        .mockResolvedValueOnce({ id: 'c1', status: 'IN_PROGRESS' })
        .mockResolvedValueOnce({ id: 'c1', status: 'FINISHED' });

      const result = await waitForContainer(mockClient, 'c1', { pollInterval: 10 });

      expect(result.status).toBe('FINISHED');
      expect(mockClient.get).toHaveBeenCalledTimes(3);
    });

    it('throws on ERROR status', async () => {
      mockClient.get.mockResolvedValueOnce({
        id: 'c1',
        status: 'ERROR',
        error_message: 'Upload failed',
      });

      await expect(waitForContainer(mockClient, 'c1', { pollInterval: 10 }))
        .rejects.toThrow('Upload failed');
    });

    it('throws on EXPIRED status', async () => {
      mockClient.get.mockResolvedValueOnce({ id: 'c1', status: 'EXPIRED' });

      await expect(waitForContainer(mockClient, 'c1', { pollInterval: 10 }))
        .rejects.toThrow('expired');
    });

    it('throws on timeout', async () => {
      mockClient.get.mockResolvedValue({ id: 'c1', status: 'IN_PROGRESS' });

      await expect(waitForContainer(mockClient, 'c1', { pollInterval: 10, timeout: 25 }))
        .rejects.toThrow('timed out');
    });
  });
});
