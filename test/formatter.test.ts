import { describe, it, expect } from '@jest/globals';
import { formatSummary } from '../src/formatter.js';

describe('Formatter', () => {
  it('formats summary for new contributor', () => {
    const stats = {
      prCount: 0,
      recentPRs: [],
      topModifiedFiles: [],
    };
    const summary = formatSummary('newbie', stats);
    expect(summary).toContain('First Contribution');
    expect(summary).toContain('@newbie');
  });

  it('formats summary for regular contributor', () => {
    const stats = {
      prCount: 15,
      recentPRs: [{ title: 'Fix bug', html_url: 'url' }],
      topModifiedFiles: ['src/', 'test/'],
    };
    const summary = formatSummary('expert', stats);
    expect(summary).toContain('15 Merged PRs');
    expect(summary).toContain('src/');
    expect(summary).toContain('Fix bug');
  });
});
