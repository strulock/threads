import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Command } from 'commander';
import { registerPostCommands } from '../../src/commands/post.js';

// Mock all dependencies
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

vi.mock('../../src/modules/posts.js', () => ({
  listPosts: vi.fn(),
  createPost: vi.fn(),
  getPost: vi.fn(),
  deletePost: vi.fn(),
  getContainerStatus: vi.fn(),
  getPublishingLimit: vi.fn(),
}));

import { listPosts, createPost, getPost, deletePost, getContainerStatus, getPublishingLimit } from '../../src/modules/posts.js';

describe('post commands', () => {
  let program: Command;

  beforeEach(() => {
    vi.clearAllMocks();
    program = new Command();
    program.option('--json', 'JSON output');
    program.option('--token <token>', 'Access token');
    program.option('--user-id <id>', 'User ID');
    registerPostCommands(program);
    // Suppress process.exit on commander errors
    program.exitOverride();
    // Capture console output
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('registers post command group with subcommands', () => {
    const post = program.commands.find(c => c.name() === 'post');
    expect(post).toBeDefined();

    const subcommands = post!.commands.map(c => c.name());
    expect(subcommands).toContain('create');
    expect(subcommands).toContain('list');
    expect(subcommands).toContain('get');
    expect(subcommands).toContain('delete');
    expect(subcommands).toContain('status');
    expect(subcommands).toContain('quota');
  });

  it('create calls createPost with correct params', async () => {
    vi.mocked(createPost).mockResolvedValueOnce({ id: 'new-post-1' });

    await program.parseAsync(['node', 'test', 'post', 'create', '-t', 'Hello world']);

    expect(createPost).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      text: 'Hello world',
      mediaType: 'TEXT',
      userId: '12345',
    }));
  });

  it('list calls listPosts', async () => {
    vi.mocked(listPosts).mockResolvedValueOnce({ data: [{ id: '1', text: 'Hi' }] });

    await program.parseAsync(['node', 'test', 'post', 'list']);

    expect(listPosts).toHaveBeenCalled();
  });

  it('list respects --limit option', async () => {
    vi.mocked(listPosts).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'post', 'list', '--limit', '5']);

    expect(listPosts).toHaveBeenCalledWith(expect.anything(), '12345', expect.objectContaining({
      limit: 5,
    }));
  });

  it('get calls getPost with ID', async () => {
    vi.mocked(getPost).mockResolvedValueOnce({ id: '999', text: 'Found' });

    await program.parseAsync(['node', 'test', 'post', 'get', '999']);

    expect(getPost).toHaveBeenCalledWith(expect.anything(), '999');
  });

  it('delete calls deletePost with ID', async () => {
    vi.mocked(deletePost).mockResolvedValueOnce({ success: true });

    await program.parseAsync(['node', 'test', 'post', 'delete', '999']);

    expect(deletePost).toHaveBeenCalledWith(expect.anything(), '999');
  });

  it('quota calls getPublishingLimit', async () => {
    vi.mocked(getPublishingLimit).mockResolvedValueOnce({
      data: [{ quota_usage: 5, config: { quota_total: 250, quota_duration: 86400 } }],
    });

    await program.parseAsync(['node', 'test', 'post', 'quota']);

    expect(getPublishingLimit).toHaveBeenCalledWith(expect.anything(), '12345');
  });

  it('outputs JSON when --json flag is set', async () => {
    vi.mocked(getPost).mockResolvedValueOnce({ id: '1', text: 'Hi' });

    await program.parseAsync(['node', 'test', '--json', 'post', 'get', '1']);

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('"id"'));
  });
});
