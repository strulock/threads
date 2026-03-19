import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Command } from 'commander';
import { registerProfileCommands } from '../../src/commands/profile.js';

vi.mock('../../src/config.js', () => ({
  loadConfig: vi.fn(() => ({
    accessToken: 'test-token',
    userId: '12345',
    baseUrl: 'https://graph.threads.net/v1.0',
  })),
}));

vi.mock('../../src/client.js', () => ({
  createClient: vi.fn(() => ({})),
}));

vi.mock('../../src/modules/profile.js', () => ({
  getProfile: vi.fn(),
  lookupProfile: vi.fn(),
  getProfilePosts: vi.fn(),
}));

import { getProfile, lookupProfile, getProfilePosts } from '../../src/modules/profile.js';

describe('profile commands', () => {
  let program: Command;

  beforeEach(() => {
    vi.clearAllMocks();
    program = new Command();
    program.option('--json', 'JSON output');
    program.option('--token <token>', 'Access token');
    program.option('--user-id <id>', 'User ID');
    registerProfileCommands(program);
    program.exitOverride();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('registers profile command group', () => {
    const profile = program.commands.find(c => c.name() === 'profile');
    expect(profile).toBeDefined();
    const subcommands = profile!.commands.map(c => c.name());
    expect(subcommands).toContain('me');
    expect(subcommands).toContain('lookup');
    expect(subcommands).toContain('posts');
  });

  it('me calls getProfile with "me"', async () => {
    vi.mocked(getProfile).mockResolvedValueOnce({ id: '12345', username: 'testuser' });

    await program.parseAsync(['node', 'test', 'profile', 'me']);

    expect(getProfile).toHaveBeenCalledWith(expect.anything(), 'me');
  });

  it('lookup calls lookupProfile with username', async () => {
    vi.mocked(lookupProfile).mockResolvedValueOnce({ id: '67890', username: 'other' });

    await program.parseAsync(['node', 'test', 'profile', 'lookup', 'other']);

    expect(lookupProfile).toHaveBeenCalledWith(expect.anything(), 'other');
  });

  it('posts calls getProfilePosts with default userId', async () => {
    vi.mocked(getProfilePosts).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'profile', 'posts']);

    expect(getProfilePosts).toHaveBeenCalledWith(expect.anything(), '12345', expect.any(Object));
  });

  it('posts accepts explicit userId', async () => {
    vi.mocked(getProfilePosts).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'profile', 'posts', '67890']);

    expect(getProfilePosts).toHaveBeenCalledWith(expect.anything(), '67890', expect.any(Object));
  });

  it('outputs JSON when --json flag set', async () => {
    vi.mocked(getProfile).mockResolvedValueOnce({ id: '12345', username: 'test' });

    await program.parseAsync(['node', 'test', '--json', 'profile', 'me']);

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('"username"'));
  });
});
