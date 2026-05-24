import * as core from '@actions/core';
import * as github from '@actions/github';
import { GitHubClient } from './github-client.js';
import { StatsCollector } from './stats-collector.js';
import { CommentManager } from './comment-manager.js';
import { formatSummary } from './formatter.js';

async function run() {
  try {
    const token = core.getInput('github-token', { required: true });
    const client = new GitHubClient(token);
    const collector = new StatsCollector(client);
    const manager = new CommentManager(client);

    const { owner, repo } = github.context.repo;
    const pr = github.context.payload.pull_request;

    if (!pr) {
      core.setFailed('This action only runs on pull requests.');
      return;
    }

    const author = pr.user.login;
    const issue_number = pr.number;

    core.info(`Collecting stats for author: ${author}`);

    const [prCount, recentPRs, topFiles] = await Promise.all([
      collector.getPRCount(owner, repo, author),
      collector.getLastPRs(owner, repo, author),
      collector.getTopModifiedFiles(owner, repo, author),
    ]);

    const summary = formatSummary(author, {
      prCount,
      recentPRs,
      topModifiedFiles: topFiles,
    });

    core.info('Upserting PR comment...');
    await manager.upsertComment(owner, repo, issue_number, summary);

    core.info('Done!');
  } catch (error: any) {
    core.setFailed(error.message);
  }
}

run();
