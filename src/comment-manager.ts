import { GitHubClient } from './github-client.js';
import { COMMENT_SIGNATURE, getFullComment } from './formatter.js';

export class CommentManager {
  constructor(private client: GitHubClient) {}

  async findComment(owner: string, repo: string, issue_number: number): Promise<number | undefined> {
    const { data: comments } = await this.client.octokit.rest.issues.listComments({
      owner,
      repo,
      issue_number,
    });

    const comment = comments.find(c => c.body?.includes(COMMENT_SIGNATURE));
    return comment?.id;
  }

  async upsertComment(owner: string, repo: string, issue_number: number, content: string): Promise<void> {
    const commentId = await this.findComment(owner, repo, issue_number);
    const body = getFullComment(content);

    if (commentId) {
      await this.client.octokit.rest.issues.updateComment({
        owner,
        repo,
        comment_id: commentId,
        body,
      });
    } else {
      await this.client.octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number,
        body,
      });
    }
  }
}
