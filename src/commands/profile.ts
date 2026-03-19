import { Command } from 'commander';
import { createClient } from '../client.js';
import { loadConfig } from '../config.js';
import { getProfile, lookupProfile, getProfilePosts } from '../modules/profile.js';

export function registerProfileCommands(program: Command): void {
  const profile = program.command('profile').description('View Threads profiles');

  profile
    .command('me')
    .description('View your own profile')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await getProfile(client, 'me');

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`Username: @${result.username ?? 'unknown'}`);
        console.log(`Name: ${result.name ?? '(none)'}`);
        console.log(`Bio: ${result.threads_biography ?? '(none)'}`);
        console.log(`Verified: ${result.is_verified ? 'Yes' : 'No'}`);
        console.log(`ID: ${result.id}`);
      }
    });

  profile
    .command('lookup <username>')
    .description('Look up a profile by username')
    .action(async (username, opts, cmd) => {
      const globalOpts = cmd ? cmd.optsWithGlobals() : opts.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await lookupProfile(client, username);

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`Username: @${result.username ?? 'unknown'}`);
        console.log(`Name: ${result.name ?? '(none)'}`);
        console.log(`Bio: ${result.threads_biography ?? '(none)'}`);
        console.log(`Verified: ${result.is_verified ? 'Yes' : 'No'}`);
        console.log(`ID: ${result.id}`);
      }
    });

  profile
    .command('posts [userId]')
    .description('List posts for a profile (defaults to your own)')
    .option('-l, --limit <n>', 'Number of posts')
    .option('--after <cursor>', 'Pagination cursor')
    .option('--before <cursor>', 'Pagination cursor')
    .action(async (userId, opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const targetUserId = userId ?? config.userId;

      const result = await getProfilePosts(client, targetUserId, {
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
      }
    });
}
