import { Command } from 'commander';
import { createClient } from '../client.js';
import { loadConfig } from '../config.js';
import { searchPosts } from '../modules/search.js';

export function registerSearchCommands(program: Command): void {
  program
    .command('search <query>')
    .description('Search Threads posts by keyword')
    .option('-t, --type <type>', 'Search type: TOP or RECENT')
    .option('-l, --limit <n>', 'Number of results')
    .option('--after <cursor>', 'Pagination cursor')
    .option('--before <cursor>', 'Pagination cursor')
    .action(async (query, opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await searchPosts(client, {
        query,
        searchType: opts.type as 'TOP' | 'RECENT' | undefined,
      }, {
        limit: opts.limit ? parseInt(opts.limit) : undefined,
        after: opts.after,
        before: opts.before,
      });

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        for (const p of result.data) {
          const text = p.text ? p.text.substring(0, 80) : '(no text)';
          console.log(`${p.id}  @${p.username ?? 'unknown'}  ${text}`);
        }
        if (result.paging?.cursors?.after) {
          console.log(`\nNext page: --after ${result.paging.cursors.after}`);
        }
      }
    });
}
