import * as github from '@actions/github';

export class GitHubClient {
  public octokit: ReturnType<typeof github.getOctokit>;

  constructor(token: string) {
    this.octokit = github.getOctokit(token);
  }
}
