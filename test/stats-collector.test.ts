import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { StatsCollector } from '../src/stats-collector.js';
import { GitHubClient } from '../src/github-client.js';

jest.mock('../src/github-client.js');

describe('StatsCollector', () => {
  let mockClient: jest.Mocked<GitHubClient>;
  let collector: StatsCollector;

  beforeEach(() => {
    mockClient = new GitHubClient('fake-token') as jest.Mocked<GitHubClient>;
    mockClient.octokit = {
      rest: {
        search: {
          issuesAndPullRequests: jest.fn(),
        },
        repos: {
          listCommits: jest.fn(),
          getCommit: jest.fn(),
        },
      },
    } as any;
    collector = new StatsCollector(mockClient);
  });

  it('gets PR count', async () => {
    (mockClient.octokit.rest.search.issuesAndPullRequests as jest.Mock).mockResolvedValue({
      data: { total_count: 5 },
    } as any);

    const count = await collector.getPRCount('owner', 'repo', 'author');
    expect(count).toBe(5);
  });

  it('gets last PRs', async () => {
    (mockClient.octokit.rest.search.issuesAndPullRequests as jest.Mock).mockResolvedValue({
      data: {
        items: [
          { title: 'PR 1', html_url: 'url1' },
          { title: 'PR 2', html_url: 'url2' },
        ],
      },
    } as any);

    const prs = await collector.getLastPRs('owner', 'repo', 'author');
    expect(prs).toHaveLength(2);
    expect(prs[0].title).toBe('PR 1');
  });

  it('gets top modified files', async () => {
    (mockClient.octokit.rest.repos.listCommits as jest.Mock).mockResolvedValue({
      data: [{ sha: 'sha1' }, { sha: 'sha2' }],
    } as any);

    (mockClient.octokit.rest.repos.getCommit as jest.Mock).mockImplementation(async ({ ref }: any) => {
      if (ref === 'sha1') {
        return { data: { files: [{ filename: 'src/main.ts' }, { filename: 'src/utils.ts' }] } };
      }
      return { data: { files: [{ filename: 'docs/README.md' }] } };
    });

    const areas = await collector.getTopModifiedFiles('owner', 'repo', 'author');
    expect(areas).toContain('src/');
    expect(areas).toContain('docs/');
  });
});
