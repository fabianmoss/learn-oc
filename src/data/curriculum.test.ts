import { describe, expect, it } from 'vitest';
import { LESSONS, LESSON_IDS_BY_TRACK, TRACKS } from './index';

describe('curriculum data', () => {
  it('has unique lesson IDs and continuous lesson order', () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LESSONS.map((lesson) => lesson.order)).toEqual(
      LESSONS.map((_, index) => index + 1),
    );
  });

  it('links every lesson to a known track and every track to lessons', () => {
    const trackIds = new Set(TRACKS.map((track) => track.id));
    for (const lesson of LESSONS) {
      expect(trackIds.has(lesson.trackId)).toBe(true);
    }
    for (const track of TRACKS) {
      expect(LESSON_IDS_BY_TRACK[track.id]?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it('gives every lesson objectives, blocks, sources, and valid quizzes', () => {
    for (const lesson of LESSONS) {
      expect(lesson.objectives.length).toBeGreaterThan(0);
      expect(lesson.blocks.length).toBeGreaterThan(0);
      expect(lesson.sources.length).toBeGreaterThan(0);
      expect(lesson.xp).toBeGreaterThan(0);
      expect(lesson.quiz.length).toBeGreaterThan(0);
      for (const source of lesson.sources) {
        expect(source.url).toMatch(/^https:\/\/opencode\.ai\//);
      }
      for (const question of lesson.quiz) {
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        expect(question.correctIndex).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex).toBeLessThan(question.options.length);
        expect(question.explanation.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('has unique lab/builder IDs and compilable terminal matchers', () => {
    const labIds: string[] = [];
    for (const lesson of LESSONS) {
      for (const block of lesson.blocks) {
        if (block.type === 'terminal') {
          labIds.push(block.id);
          expect(block.matchers.length).toBeGreaterThan(0);
          for (const matcher of block.matchers) {
            expect(() => new RegExp(matcher.pattern, matcher.flags ?? 'i')).not.toThrow();
          }
        }
        if (block.type === 'builder') {
          labIds.push(block.id);
        }
      }
    }
    expect(new Set(labIds).size).toBe(labIds.length);
  });

  it('matches representative terminal lab commands', () => {
    const inputs = new Map<string, string[]>([
      ['lab-first-session', ['opencode']],
      ['lab-run-cli', ['opencode run "Explain this repo"']],
      ['lab-mcp', ['opencode mcp add context7 --global --url https://mcp.context7.com/mcp', 'opencode mcp list']],
      ['lab-troubleshoot', ['opencode service status', 'opencode api get /api/info']],
      ['lab-plugins', ['opencode plugin list --builtin']],
      ['lab-api', ['opencode api get /api/info', 'opencode api get /api/session']],
    ]);
    for (const lesson of LESSONS) {
      for (const block of lesson.blocks) {
        if (block.type !== 'terminal') continue;
        const commands = inputs.get(block.id);
        expect(commands, `missing sample for ${block.id}`).toBeDefined();
        commands!.forEach((command, index) => {
          const matcher = block.matchers[index];
          const regex = new RegExp(matcher.pattern, matcher.flags ?? 'i');
          expect(regex.test(command), `${block.id}: ${command}`).toBe(true);
        });
      }
    }
  });
});
