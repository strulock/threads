import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Command } from 'commander';
import { registerReplyCommands } from '../../src/commands/reply.js';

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

vi.mock('../../src/modules/replies.js', () => ({
  getReplies: vi.fn(),
  createReply: vi.fn(),
  manageReply: vi.fn(),
}));

import { getReplies, createReply, manageReply } from '../../src/modules/replies.js';

describe('reply commands', () => {
  let program: Command;

  beforeEach(() => {
    vi.clearAllMocks();
    program = new Command();
    program.option('--json', 'JSON output');
    program.option('--token <token>', 'Access token');
    program.option('--user-id <id>', 'User ID');
    registerReplyCommands(program);
    program.exitOverride();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('registers reply command group with subcommands', () => {
    const reply = program.commands.find(c => c.name() === 'reply');
    expect(reply).toBeDefined();
    const subcommands = reply!.commands.map(c => c.name());
    expect(subcommands).toContain('list');
    expect(subcommands).toContain('create');
    expect(subcommands).toContain('hide');
    expect(subcommands).toContain('unhide');
  });

  it('list calls getReplies with post ID', async () => {
    vi.mocked(getReplies).mockResolvedValueOnce({ data: [{ id: 'r1', text: 'Nice' }] });

    await program.parseAsync(['node', 'test', 'reply', 'list', 'post-123']);

    expect(getReplies).toHaveBeenCalledWith(expect.anything(), 'post-123', expect.any(Object), undefined);
  });

  it('create calls createReply', async () => {
    vi.mocked(createReply).mockResolvedValueOnce({ id: 'reply-1' });

    await program.parseAsync(['node', 'test', 'reply', 'create', 'post-123', '-t', 'Great post!']);

    expect(createReply).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      text: 'Great post!',
      replyTo: 'post-123',
      userId: '12345',
    }));
  });

  it('hide calls manageReply with hide=true', async () => {
    vi.mocked(manageReply).mockResolvedValueOnce({ success: true });

    await program.parseAsync(['node', 'test', 'reply', 'hide', 'reply-1']);

    expect(manageReply).toHaveBeenCalledWith(expect.anything(), { replyId: 'reply-1', hide: true });
  });

  it('unhide calls manageReply with hide=false', async () => {
    vi.mocked(manageReply).mockResolvedValueOnce({ success: true });

    await program.parseAsync(['node', 'test', 'reply', 'unhide', 'reply-1']);

    expect(manageReply).toHaveBeenCalledWith(expect.anything(), { replyId: 'reply-1', hide: false });
  });
});
