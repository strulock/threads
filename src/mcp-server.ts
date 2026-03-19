#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { loadConfig } from './config.js';
import { createClient } from './client.js';
import { listPosts, createPost, getPost, deletePost, getContainerStatus, getPublishingLimit } from './modules/posts.js';
import { getReplies, createReply, manageReply } from './modules/replies.js';
import { getProfile, lookupProfile, getProfilePosts } from './modules/profile.js';
import { getPostInsights, getUserInsights } from './modules/insights.js';
import { searchPosts } from './modules/search.js';
import { createImageContainer, createVideoContainer, createCarouselContainer } from './modules/media.js';

const config = loadConfig();
const client = createClient(config);

const server = new McpServer({
  name: 'threads',
  version: '0.1.0',
});

function ok(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function err(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return { content: [{ type: 'text' as const, text: message }], isError: true as const };
}

// --- Posts ---

server.tool(
  'threads_list_posts',
  'List posts from a Threads user profile',
  {
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
    limit: z.number().optional().describe('Max posts to return'),
    before: z.string().optional().describe('Pagination cursor'),
    after: z.string().optional().describe('Pagination cursor'),
  },
  async ({ userId, limit, before, after }) => {
    try {
      const result = await listPosts(client, userId ?? config.userId, { limit, before, after });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_create_post',
  'Create a new Threads post',
  {
    text: z.string().describe('Post text content'),
    mediaType: z.enum(['TEXT', 'IMAGE', 'VIDEO']).optional().describe('Media type (defaults to TEXT)'),
    imageUrl: z.string().optional().describe('Image URL (required for IMAGE type)'),
    videoUrl: z.string().optional().describe('Video URL (required for VIDEO type)'),
    linkAttachment: z.string().optional().describe('Link to attach to the post'),
    replyControl: z.enum(['everyone', 'accounts_you_follow', 'mentioned_only']).optional().describe('Who can reply'),
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
  },
  async ({ text, mediaType, imageUrl, videoUrl, linkAttachment, replyControl, userId }) => {
    try {
      const result = await createPost(client, {
        userId: userId ?? config.userId,
        text,
        mediaType: mediaType ?? 'TEXT',
        imageUrl,
        videoUrl,
        linkAttachment,
        replyControl,
      });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_get_post',
  'Get a specific Threads post by ID',
  { postId: z.string().describe('The post ID') },
  async ({ postId }) => {
    try {
      const result = await getPost(client, postId);
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_delete_post',
  'Delete a Threads post',
  { postId: z.string().describe('The post ID to delete') },
  async ({ postId }) => {
    try {
      const result = await deletePost(client, postId);
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_get_container_status',
  'Check the publishing status of a media container',
  { containerId: z.string().describe('The container ID') },
  async ({ containerId }) => {
    try {
      const result = await getContainerStatus(client, containerId);
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_get_publishing_limit',
  'Check your posting rate limit quota',
  { userId: z.string().optional().describe('User ID (defaults to configured user)') },
  async ({ userId }) => {
    try {
      const result = await getPublishingLimit(client, userId ?? config.userId);
      return ok(result);
    } catch (e) { return err(e); }
  },
);

// --- Replies ---

server.tool(
  'threads_get_replies',
  'List replies to a Threads post',
  {
    postId: z.string().describe('The post ID to get replies for'),
    limit: z.number().optional().describe('Max replies to return'),
    before: z.string().optional().describe('Pagination cursor'),
    after: z.string().optional().describe('Pagination cursor'),
    reverse: z.boolean().optional().describe('Reverse chronological order'),
  },
  async ({ postId, limit, before, after, reverse }) => {
    try {
      const result = await getReplies(client, postId, { limit, before, after }, reverse);
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_create_reply',
  'Reply to a Threads post',
  {
    replyTo: z.string().describe('The post ID to reply to'),
    text: z.string().describe('Reply text content'),
    mediaType: z.enum(['TEXT', 'IMAGE', 'VIDEO']).optional().describe('Media type (defaults to TEXT)'),
    imageUrl: z.string().optional().describe('Image URL'),
    videoUrl: z.string().optional().describe('Video URL'),
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
  },
  async ({ replyTo, text, mediaType, imageUrl, videoUrl, userId }) => {
    try {
      const result = await createReply(client, {
        userId: userId ?? config.userId,
        text,
        replyTo,
        mediaType: mediaType ?? 'TEXT',
        imageUrl,
        videoUrl,
      });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_manage_reply',
  'Hide or unhide a reply',
  {
    replyId: z.string().describe('The reply ID'),
    hide: z.boolean().describe('True to hide, false to unhide'),
  },
  async ({ replyId, hide }) => {
    try {
      const result = await manageReply(client, { replyId, hide });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

// --- Profile ---

server.tool(
  'threads_get_profile',
  'Get a Threads user profile',
  { userId: z.string().optional().describe('User ID (defaults to "me" for your own profile)') },
  async ({ userId }) => {
    try {
      const result = await getProfile(client, userId ?? 'me');
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_lookup_profile',
  'Look up a Threads profile by username',
  { username: z.string().describe('Username to look up') },
  async ({ username }) => {
    try {
      const result = await lookupProfile(client, username);
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_get_profile_posts',
  'List posts from a user profile',
  {
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
    limit: z.number().optional().describe('Max posts to return'),
    before: z.string().optional().describe('Pagination cursor'),
    after: z.string().optional().describe('Pagination cursor'),
  },
  async ({ userId, limit, before, after }) => {
    try {
      const result = await getProfilePosts(client, userId ?? config.userId, { limit, before, after });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

// --- Insights ---

server.tool(
  'threads_get_post_insights',
  'Get engagement insights for a specific post',
  {
    postId: z.string().describe('The post ID'),
    metrics: z.array(z.string()).optional().describe('Metrics to fetch (defaults to views,likes,replies,reposts,quotes)'),
  },
  async ({ postId, metrics }) => {
    try {
      const result = await getPostInsights(client, postId, metrics);
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_get_user_insights',
  'Get account-level insights',
  {
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
    metrics: z.array(z.string()).optional().describe('Metrics to fetch'),
    since: z.string().optional().describe('Start date (YYYY-MM-DD)'),
    until: z.string().optional().describe('End date (YYYY-MM-DD)'),
  },
  async ({ userId, metrics, since, until }) => {
    try {
      const result = await getUserInsights(client, userId ?? config.userId, { metrics, since, until });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

// --- Search ---

server.tool(
  'threads_search_posts',
  'Search Threads posts by keyword',
  {
    query: z.string().describe('Search query'),
    searchType: z.enum(['TOP', 'RECENT']).optional().describe('Search type'),
    limit: z.number().optional().describe('Max results to return'),
    before: z.string().optional().describe('Pagination cursor'),
    after: z.string().optional().describe('Pagination cursor'),
  },
  async ({ query, searchType, limit, before, after }) => {
    try {
      const result = await searchPosts(client, { query, searchType }, { limit, before, after });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

// --- Media ---

server.tool(
  'threads_create_image_container',
  'Create an image media container (for carousel or direct publish)',
  {
    imageUrl: z.string().describe('Image URL'),
    text: z.string().optional().describe('Caption text'),
    isCarouselItem: z.boolean().optional().describe('Whether this is a carousel item'),
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
  },
  async ({ imageUrl, text, isCarouselItem, userId }) => {
    try {
      const result = await createImageContainer(client, {
        userId: userId ?? config.userId,
        imageUrl,
        text,
        isCarouselItem,
      });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_create_video_container',
  'Create a video media container',
  {
    videoUrl: z.string().describe('Video URL'),
    text: z.string().optional().describe('Caption text'),
    isCarouselItem: z.boolean().optional().describe('Whether this is a carousel item'),
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
  },
  async ({ videoUrl, text, isCarouselItem, userId }) => {
    try {
      const result = await createVideoContainer(client, {
        userId: userId ?? config.userId,
        videoUrl,
        text,
        isCarouselItem,
      });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

server.tool(
  'threads_create_carousel_container',
  'Create a carousel container from child media containers',
  {
    children: z.array(z.string()).describe('Array of child container IDs'),
    text: z.string().optional().describe('Caption text'),
    userId: z.string().optional().describe('User ID (defaults to configured user)'),
  },
  async ({ children, text, userId }) => {
    try {
      const result = await createCarouselContainer(client, {
        userId: userId ?? config.userId,
        children,
        text,
      });
      return ok(result);
    } catch (e) { return err(e); }
  },
);

// --- Start server ---

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error('MCP server failed to start:', error);
  process.exit(1);
});
