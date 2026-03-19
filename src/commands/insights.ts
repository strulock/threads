import { Command } from 'commander';
import { createClient } from '../client.js';
import { loadConfig } from '../config.js';
import { getPostInsights, getUserInsights } from '../modules/insights.js';

export function registerInsightsCommands(program: Command): void {
  const insights = program.command('insights').description('View analytics and insights');

  insights
    .command('post <postId>')
    .description('Get insights for a specific post')
    .option('-m, --metrics <metrics>', 'Comma-separated metrics (default: views,likes,replies,reposts,quotes)')
    .action(async (postId, opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const metrics = opts.metrics ? opts.metrics.split(',') : undefined;
      const result = await getPostInsights(client, postId, metrics);

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        for (const insight of result.data) {
          const value = insight.values?.[0]?.value ?? 'N/A';
          console.log(`${insight.name}: ${value}`);
        }
      }
    });

  insights
    .command('user')
    .description('Get user-level insights')
    .option('-m, --metrics <metrics>', 'Comma-separated metrics')
    .option('--since <date>', 'Start date (YYYY-MM-DD)')
    .option('--until <date>', 'End date (YYYY-MM-DD)')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      const result = await getUserInsights(client, config.userId, {
        metrics: opts.metrics ? opts.metrics.split(',') : undefined,
        since: opts.since,
        until: opts.until,
      });

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        for (const insight of result.data) {
          const value = insight.total_value?.value ?? 'N/A';
          console.log(`${insight.name}: ${value}`);
        }
      }
    });
}
