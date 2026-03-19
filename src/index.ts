#!/usr/bin/env node

import { Command } from 'commander';
import { registerPostCommands } from './commands/post.js';
import { registerReplyCommands } from './commands/reply.js';
import { registerProfileCommands } from './commands/profile.js';
import { registerInsightsCommands } from './commands/insights.js';
import { registerSearchCommands } from './commands/search.js';
import { registerAuthCommands } from './commands/auth.js';

const program = new Command();

program
  .name('threads')
  .description('CLI wrapper for the Meta Threads API')
  .version('0.1.0')
  .option('--json', 'Output raw JSON instead of formatted text')
  .option('--token <token>', 'Override access token')
  .option('--user-id <id>', 'Override user ID');

// Register all command groups
registerPostCommands(program);
registerReplyCommands(program);
registerProfileCommands(program);
registerInsightsCommands(program);
registerSearchCommands(program);
registerAuthCommands(program);

program.parseAsync().catch((err) => {
  if (err.name === 'ThreadsApiError' || err.name === 'AuthenticationError' || err.name === 'RateLimitError') {
    console.error(`Error: ${err.message}`);
    if (err.code) console.error(`Code: ${err.code}`);
    process.exit(1);
  }
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
