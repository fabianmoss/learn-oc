import { describe, expect, it } from 'vitest';
import {
  buildAchievementStats,
  completeLab,
  completeLesson,
  createInitialProgress,
  levelFromXp,
  levelProgress,
  nextStreak,
  parseProgress,
  xpForLevel,
} from './progress';

describe('xp and levels', () => {
  it('uses triangular thresholds', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(300);
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(100)).toBe(2);
    expect(levelFromXp(299)).toBe(2);
    expect(levelFromXp(300)).toBe(3);
  });

  it('reports progress within the current level', () => {
    const progress = levelProgress(150);
    expect(progress.level).toBe(2);
    expect(progress.intoLevel).toBe(50);
    expect(progress.levelSpan).toBe(200);
    expect(progress.percent).toBe(25);
  });
});

describe('completing work', () => {
  const day1 = new Date(2026, 0, 10, 12);
  const day2 = new Date(2026, 0, 11, 12);
  const day4 = new Date(2026, 0, 13, 12);

  it('awards XP once per lesson and tracks perfect quizzes', () => {
    let state = createInitialProgress();
    state = completeLesson(state, 'basics', 80, 100, day1);
    state = completeLesson(state, 'basics', 80, 100, day1);
    expect(state.xp).toBe(80);
    expect(Object.keys(state.completedLessons)).toEqual(['basics']);
    expect(Object.keys(state.perfectQuizzes)).toEqual(['basics']);
  });

  it('awards lab XP once', () => {
    let state = createInitialProgress();
    state = completeLab(state, 'lab-1', 25, day1);
    state = completeLab(state, 'lab-1', 25, day1);
    expect(state.xp).toBe(25);
    expect(Object.keys(state.completedLabs)).toEqual(['lab-1']);
  });

  it('increments streaks on consecutive days and resets after gaps', () => {
    let streak = nextStreak(createInitialProgress().streak, day1);
    expect(streak.current).toBe(1);
    streak = nextStreak(streak, day2);
    expect(streak.current).toBe(2);
    expect(streak.longest).toBe(2);
    streak = nextStreak(streak, day2);
    expect(streak.current).toBe(2);
    streak = nextStreak(streak, day4);
    expect(streak.current).toBe(1);
    expect(streak.longest).toBe(2);
  });
});

describe('persistence', () => {
  it('recovers from malformed or stale data', () => {
    expect(parseProgress('not json')).toEqual(createInitialProgress());
    expect(parseProgress(JSON.stringify({ version: 99 }))).toEqual(createInitialProgress());
  });

  it('round-trips valid data and fills missing fields', () => {
    const saved = completeLesson(createInitialProgress(), 'basics', 80, 100, new Date(2026, 0, 1));
    const restored = parseProgress(JSON.stringify(saved));
    expect(restored).toEqual(saved);
    const partial = parseProgress(JSON.stringify({ version: 1, xp: 50 }));
    expect(partial.xp).toBe(50);
    expect(partial.completedLessons).toEqual({});
    expect(partial.streak).toEqual({ current: 0, longest: 0, lastActiveDate: null });
  });
});

describe('achievement stats', () => {
  it('counts completed tracks only when every lesson is done', () => {
    let state = createInitialProgress();
    state = completeLesson(state, 'a1', 10, 100, new Date(2026, 0, 1));
    let stats = buildAchievementStats(state, { t1: ['a1', 'a2'], t2: ['b1'] });
    expect(stats.completedLessons).toBe(1);
    expect(stats.totalLessons).toBe(3);
    expect(stats.tracksCompleted).toBe(0);
    expect(stats.perfectQuizzes).toBe(1);
    state = completeLesson(state, 'a2', 10, 50, new Date(2026, 0, 1));
    stats = buildAchievementStats(state, { t1: ['a1', 'a2'], t2: ['b1'] });
    expect(stats.tracksCompleted).toBe(1);
    expect(stats.perfectQuizzes).toBe(1);
  });
});
