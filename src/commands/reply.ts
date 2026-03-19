import { Command } from 'commander';
import { createClient } from '../client.js';
import { loadConfig } from '../config.js';
import { getReplies, createReply, manageReply } from '../modules/replies.js';

export function registerReplyCommands(program: Command): void {
  const reply = program.command('reply').description('Manage replies');

  reply
    .command('list <postId>')
    .description('List replies to a post')
    .option('-l, --limit <n>', 'Number of replies')
    .option('--after <cursor>', 'Pagination cursor')
    .option('--before <cursor>', 'Pagination cursor')
    .option('--reverse', 'Reverse chronological order')
    .action(async (postId, opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await getReplies(client, postId, {
        limit: opts.limit ? parseInt(opts.limit) : undefined,
        after: opts.after,
        before: opts.before,
      }, opts.reverse);

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        for (const r of result.data) {
          const text = r.text ? r.text.substring(0, 80) : '(no text)';
          console.log(`${r.id}  @${r.username ?? 'unknown'}  ${text}`);
        }
      }
    });

  reply
    .command('create <postId>')
    .description('Reply to a post')
    .requiredOption('-t, --text <text>', 'Reply text')
    .option('--image <url>', 'Image URL')
    .option('--video <url>', 'Video URL')
    .action(async (postId, opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      let mediaType: 'TEXT' | 'IMAGE' | 'VIDEO' = 'TEXT';
      if (opts.image) mediaType = 'IMAGE';
      if (opts.video) mediaType = 'VIDEO';

      const result = await createReply(client, {
        userId: config.userId,
        text: opts.text,
        replyTo: postId,
        mediaType,
        imageUrl: opts.image,
        videoUrl: opts.video,
      });

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`Reply created: ${result.id}`);
      }
    });

  reply
    .command('hide <replyId>')
    .description('Hide a reply')
    .action(async (replyId, opts, cmd) => {
      const globalOpts = cmd ? cmd.optsWithGlobals() : opts.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      await manageReply(client, { replyId, hide: true });

      if (globalOpts.json) {
        console.log(JSON.stringify({ success: true }));
      } else {
        console.log(`Reply ${replyId} hidden.`);
      }
    });

  reply
    .command('unhide <replyId>')
    .description('Unhide a reply')
    .action(async (replyId, opts, cmd) => {
      const globalOpts = cmd ? cmd.optsWithGlobals() : opts.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      await manageReply(client, { replyId, hide: false });

      if (globalOpts.json) {
        console.log(JSON.stringify({ success: true }));
      } else {
        console.log(`Reply ${replyId} unhidden.`);
      }
    });
}
