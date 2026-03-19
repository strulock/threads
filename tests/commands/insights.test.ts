import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Command } from 'commander';
import { registerInsightsCommands } from '../../src/commands/insights.js';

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

vi.mock('../../src/modules/insights.js', () => ({
  getPostInsights: vi.fn(),
  getUserInsights: vi.fn(),
}));

import { getPostInsights, getUserInsights } from '../../src/modules/insights.js';

describe('insights commands', () => {
  let program: Command;

  beforeEach(() => {
    vi.clearAllMocks();
    program = new Command();
    program.option('--json', 'JSON output');
    program.option('--token <token>', 'Access token');
    program.option('--user-id <id>', 'User ID');
    registerInsightsCommands(program);
    program.exitOverride();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('registers insights command group', () => {
    const insights = program.commands.find(c => c.name() === 'insights');
    expect(insights).toBeDefined();
    const subcommands = insights!.commands.map(c => c.name());
    expect(subcommands).toContain('post');
    expect(subcommands).toContain('user');
  });

  it('post calls getPostInsights with ID', async () => {
    vi.mocked(getPostInsights).mockResolvedValueOnce({
      data: [{ name: 'views', period: 'lifetime', values: [{ value: 100 }], title: 'Views', description: '', id: '1' }],
    });

    await program.parseAsync(['node', 'test', 'insights', 'post', 'post-123']);

    expect(getPostInsights).toHaveBeenCalledWith(expect.anything(), 'post-123', undefined);
  });

  it('post passes custom metrics', async () => {
    vi.mocked(getPostInsights).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'insights', 'post', 'post-123', '-m', 'views,likes']);

    expect(getPostInsights).toHaveBeenCalledWith(expect.anything(), 'post-123', ['views', 'likes']);
  });

  it('user calls getUserInsights', async () => {
    vi.mocked(getUserInsights).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'insights', 'user']);

    expect(getUserInsights).toHaveBeenCalledWith(expect.anything(), '12345', expect.any(Object));
  });

  it('user passes date range', async () => {
    vi.mocked(getUserInsights).mockResolvedValueOnce({ data: [] });

    await program.parseAsync(['node', 'test', 'insights', 'user', '--since', '2024-01-01', '--until', '2024-01-31']);

    expect(getUserInsights).toHaveBeenCalledWith(expect.anything(), '12345', expect.objectContaining({
      since: '2024-01-01',
      until: '2024-01-31',
    }));
  });

  it('outputs JSON when --json flag set', async () => {
    vi.mocked(getPostInsights).mockResolvedValueOnce({
      data: [{ name: 'views', period: 'lifetime', values: [{ value: 50 }], title: 'Views', description: '', id: '1' }],
    });

    await program.parseAsync(['node', 'test', '--json', 'insights', 'post', 'p1']);

    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('"data"'));
  });
});
