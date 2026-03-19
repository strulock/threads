import { Command } from 'commander';
import { createClient } from '../client.js';
import { loadConfig } from '../config.js';
import { listPosts, createPost, getPost, deletePost, getContainerStatus, getPublishingLimit } from '../modules/posts.js';

export function registerPostCommands(program: Command): void {
  const post = program.command('post').description('Manage Threads posts');

  post
    .command('create')
    .description('Create a new post')
    .requiredOption('-t, --text <text>', 'Post text content')
    .option('--image <url>', 'Image URL')
    .option('--video <url>', 'Video URL')
    .option('--link <url>', 'Link attachment URL')
    .option('--reply-control <type>', 'Reply control: everyone, accounts_you_follow, mentioned_only')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      let mediaType: 'TEXT' | 'IMAGE' | 'VIDEO' = 'TEXT';
      if (opts.image) mediaType = 'IMAGE';
      if (opts.video) mediaType = 'VIDEO';

      const result = await createPost(client, {
        userId: config.userId,
        text: opts.text,
        mediaType,
        imageUrl: opts.image,
        videoUrl: opts.video,
        linkAttachment: opts.link,
        replyControl: opts.replyControl,
      });

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`Post created: ${result.id}`);
      }
    });

  post
    .command('list')
    .description('List your posts')
    .option('-l, --limit <n>', 'Number of posts to fetch')
    .option('--after <cursor>', 'Pagination cursor')
    .option('--before <cursor>', 'Pagination cursor')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await listPosts(client, config.userId, {
        limit: opts.limit ? parseInt(opts.limit) : undefined,
        after: opts.after,
        before: opts.before,
      });

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        for (const p of result.data) {
          const text = p.text ? p.text.substring(0, 80) : '(no text)';
          console.log(`${p.id}  ${p.timestamp ?? ''}  ${text}`);
        }
        if (result.paging?.cursors?.after) {
          console.log(`\nNext page: --after ${result.paging.cursors.after}`);
        }
      }
    });

  post
    .command('get <id>')
    .description('Get a specific post')
    .action(async (id, opts, cmd) => {
      const globalOpts = cmd ? cmd.optsWithGlobals() : opts.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await getPost(client, id);

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`ID: ${result.id}`);
        console.log(`Text: ${result.text ?? '(none)'}`);
        console.log(`Type: ${result.media_type ?? 'unknown'}`);
        console.log(`URL: ${result.permalink ?? '(none)'}`);
        console.log(`Time: ${result.timestamp ?? '(none)'}`);
      }
    });

  post
    .command('delete <id>')
    .description('Delete a post')
    .action(async (id, opts, cmd) => {
      const globalOpts = cmd ? cmd.optsWithGlobals() : opts.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await deletePost(client, id);

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`Post ${id} deleted.`);
      }
    });

  post
    .command('status <containerId>')
    .description('Check media container status')
    .action(async (containerId, opts, cmd) => {
      const globalOpts = cmd ? cmd.optsWithGlobals() : opts.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await getContainerStatus(client, containerId);

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`Container: ${result.id}`);
        console.log(`Status: ${result.status}`);
        if (result.error_message) console.log(`Error: ${result.error_message}`);
      }
    });

  post
    .command('quota')
    .description('Check publishing rate limit')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await getPublishingLimit(client, config.userId);

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        const d = result.data[0];
        console.log(`Usage: ${d.quota_usage} / ${d.config.quota_total}`);
        console.log(`Window: ${d.config.quota_duration}s`);
      }
    });
}
