import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Command } from 'commander';
import { registerSearchCommands } from '../../src/commands/search.js';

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

vi.mock('../../src/modules/search.js', () => ({
  searchPosts: vi.fn(),
}));

import { searchPosts } from '../../src/modules/search.js';

describe('search commands', () => {
  let program: Command;

  beforeEach(() => {
    vi.clearAllMocks();
    program = new Command();
    program.option('--json', 'JSON output');
    program.option('--token <token>', 'Access token');
    program.option('--user-id <id>', 'User ID');
    registerSearchCommands(program);
    program.exitOverride();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('registers search command', () => {
    const search = program.commands.find(c => c.name() === 'search');
    expect(search).toBeDefined();
  });

  it('calls searchPosts with query', async () => {
    vi.mocked(searchPosts).mockResolvedValueOnce({ data: [{ id: 's1', text: 'Found' }] });

    await program.parseAsync(['node', 'test', 'search', 'typescript']);

    expect(searchPosts).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ query: 'typescript' }),
      expect.any(Object),
    );
  });

  it('passes search type option', async () => {
    vi.mocked(searchPosts).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'search', 'test', '-t', 'RECENT']);

    expect(searchPosts).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ query: 'test', searchType: 'RECENT' }),
      expect.any(Object),
    );
  });

  it('passes limit option', async () => {
    vi.mocked(searchPosts).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'search', 'test', '-l', '10']);

    expect(searchPosts).toHaveBeenCalledWith(
      expect.anything(),
      expect.any(Object),
      expect.objectContaining({ limit: 10 }),
    );
  });

  it('outputs JSON when --json flag set', async () => {
    vi.mocked(searchPosts).mockResolvedValueOnce({ data: [{ id: '1', text: 'hi' }] });

    await program.parseAsync(['node', 'test', '--json', 'search', 'test']);

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('"data"'));
  });
});
