import { Command } from 'commander';
import { createClient } from '../client.js';
import { loadConfig } from '../config.js';
import { exchangeToken, refreshToken } from '../modules/auth.js';

export function registerAuthCommands(program: Command): void {
  const auth = program.command('auth').description('Authentication management');

  auth
    .command('exchange')
    .description('Exchange authorization code for access token')
    .requiredOption('--code <code>', 'Authorization code')
    .requiredOption('--redirect-uri <uri>', 'Redirect URI used in authorization')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token ?? 'placeholder', userId: globalOpts.userId ?? 'placeholder' });
      const client = createClient(config);

      if (!config.appId || !config.appSecret) {
        console.error('Error: THREADS_APP_ID and THREADS_APP_SECRET must be set in .env');
        process.exit(1);
      }

      const result = await exchangeToken(client, {
        appId: config.appId,
        appSecret: config.appSecret,
        code: opts.code,
        redirectUri: opts.redirectUri,
      });

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`Access Token: ${result.access_token}`);
        console.log(`Token Type: ${result.token_type}`);
        if (result.expires_in) console.log(`Expires In: ${result.expires_in}s`);
      }
    });

  auth
    .command('refresh')
    .description('Refresh a long-lived access token')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId ?? 'placeholder' });
      const client = createClient(config);

      const result = await refreshToken(client, {
        accessToken: config.accessToken,
      });

      if (globalOpts.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`New Access Token: ${result.access_token}`);
        console.log(`Token Type: ${result.token_type}`);
        if (result.expires_in) console.log(`Expires In: ${result.expires_in}s`);
      }
    });

  auth
    .command('status')
    .description('Check current token status')
    .action(async (opts, cmd) => {
      const globalOpts = cmd.optsWithGlobals();
      const config = loadConfig({ accessToken: globalOpts.token, userId: globalOpts.userId });
      const client = createClient(config);

      // Use the /me endpoint to verify token
      const { getProfile } = await import('../modules/profile.js');
      const profile = await getProfile(client, 'me');

      if (globalOpts.json) {
        console.log(JSON.stringify({ authenticated: true, ...profile }, null, 2));
      } else {
        console.log(`Authenticated as: @${profile.username ?? profile.id}`);
        console.log(`User ID: ${profile.id}`);
      }
    });
}
