import { GitHubClient } from './github-client.js';

export interface AuthorStats {
  prCount: number;
  recentPRs: { title: string; html_url: string }[];
  topModifiedFiles: string[];
}

export class StatsCollector {
  constructor(private client: GitHubClient) {}

  async getPRCount(owner: string, repo: string, author: string): Promise<number> {
    const { data: prs } = await this.client.octokit.rest.search.issuesAndPullRequests({
      q: `repo:${owner}/${repo} is:pr author:${author} is:merged`,
    });
    return prs.total_count;
  }

  async getLastPRs(owner: string, repo: string, author: string, limit = 3): Promise<{ title: string; html_url: string }[]> {
    const { data: prs } = await this.client.octokit.rest.search.issuesAndPullRequests({
      q: `repo:${owner}/${repo} is:pr author:${author} is:merged`,
      sort: 'created',
      order: 'desc',
      per_page: limit,
    });
    return prs.items.map(item => ({
      title: item.title,
      html_url: item.html_url || '',
    }));
  }

  async getTopModifiedFiles(owner: string, repo: string, author: string, limit = 3): Promise<string[]> {
    const { data: commits } = await this.client.octokit.rest.repos.listCommits({
      owner,
      repo,
      author,
      per_page: 50,
    });

    const fileCounts: Record<string, number> = {};

    for (const commit of commits) {
      const { data: commitDetail } = await this.client.octokit.rest.repos.getCommit({
        owner,
        repo,
        ref: commit.sha,
      });

      if (commitDetail.files) {
        for (const file of commitDetail.files) {
          const path = file.filename || '';
          const parts = path.split('/');
          // Focus on directories or top-level files
          const area = parts.length > 1 ? parts[0] + '/' : path;
          fileCounts[area] = (fileCounts[area] || 0) + 1;
        }
      }
    }

    return Object.entries(fileCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([area]) => area);
  }
}
