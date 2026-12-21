import type { AchievementStats } from '../types';

export type ProgressState = {
  version: 1;
  completedLessons: Record<string, { completedAt: number; score: number }>;
  completedLabs: Record<string, number>;
  perfectQuizzes: Record<string, number>;
  xp: number;
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string | null;
  };
};

export const STORAGE_KEY = 'opencode-quest.progress.v1';

export function createInitialProgress(): ProgressState {
  return {
    version: 1,
    completedLessons: {},
    completedLabs: {},
    perfectQuizzes: {},
    xp: 0,
    streak: { current: 0, longest: 0, lastActiveDate: null },
  };
}

export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function previousDateKey(date: Date): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() - 1);
  return dateKey(copy);
}

export function nextStreak(
  streak: ProgressState['streak'],
  now: Date = new Date(),
): ProgressState['streak'] {
  const today = dateKey(now);
  if (streak.lastActiveDate === today) return streak;
  const current = streak.lastActiveDate === previousDateKey(now) ? streak.current + 1 : 1;
  return {
    current,
    longest: Math.max(streak.longest, current),
    lastActiveDate: today,
  };
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  return level;
}

/** Cumulative XP required to reach `level` (level 1 starts at 0). */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return 100 * ((level - 1) * level) / 2;
}

export function levelProgress(xp: number): {
  level: number;
  intoLevel: number;
  levelSpan: number;
  percent: number;
  nextLevelXp: number;
} {
  const level = levelFromXp(xp);
  const floor = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const levelSpan = nextLevelXp - floor;
  const intoLevel = xp - floor;
  return {
    level,
    intoLevel,
    levelSpan,
    percent: Math.min(100, Math.round((intoLevel / levelSpan) * 100)),
    nextLevelXp,
  };
}

export function xpForRank(level: number): string {
  if (level >= 10) return 'OpenCode Legend';
  if (level >= 8) return 'Systems Architect';
  if (level >= 6) return 'Agent Wrangler';
  if (level >= 4) return 'Config Wizard';
  if (level >= 2) return 'Prompt Apprentice';
  return 'Curious Newcomer';
}

export function completeLesson(
  state: ProgressState,
  lessonId: string,
  xp: number,
  score: number,
  now: Date = new Date(),
): ProgressState {
  if (state.completedLessons[lessonId]) return state;
  const perfect = score >= 100;
  return {
    ...state,
    completedLessons: {
      ...state.completedLessons,
      [lessonId]: { completedAt: now.getTime(), score },
    },
    perfectQuizzes: perfect
      ? { ...state.perfectQuizzes, [lessonId]: now.getTime() }
      : state.perfectQuizzes,
    xp: state.xp + xp,
    streak: nextStreak(state.streak, now),
  };
}

export function completeLab(
  state: ProgressState,
  labId: string,
  xp: number,
  now: Date = new Date(),
): ProgressState {
  if (state.completedLabs[labId]) return state;
  return {
    ...state,
    completedLabs: { ...state.completedLabs, [labId]: now.getTime() },
    xp: state.xp + xp,
    streak: nextStreak(state.streak, now),
  };
}

export function parseProgress(raw: string | null): ProgressState {
  if (!raw) return createInitialProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return createInitialProgress();
    }
    return {
      ...createInitialProgress(),
      ...parsed,
      completedLessons: parsed.completedLessons ?? {},
      completedLabs: parsed.completedLabs ?? {},
      perfectQuizzes: parsed.perfectQuizzes ?? {},
      streak: {
        current: parsed.streak?.current ?? 0,
        longest: parsed.streak?.longest ?? 0,
        lastActiveDate: parsed.streak?.lastActiveDate ?? null,
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function buildAchievementStats(
  state: ProgressState,
  lessonIdsByTrack: Record<string, string[]>,
): AchievementStats {
  const completedLessons = Object.keys(state.completedLessons).length;
  const totalLessons = Object.values(lessonIdsByTrack).flat().length;
  const tracksCompleted = Object.values(lessonIdsByTrack).filter(
    (ids) => ids.length > 0 && ids.every((id) => state.completedLessons[id]),
  ).length;
  return {
    completedLessons,
    totalLessons,
    completedLabs: Object.keys(state.completedLabs).length,
    perfectQuizzes: Object.keys(state.perfectQuizzes).length,
    tracksCompleted,
    totalTracks: Object.keys(lessonIdsByTrack).filter((k) => lessonIdsByTrack[k].length > 0)
      .length,
    longestStreak: state.streak.longest,
    xp: state.xp,
    level: levelFromXp(state.xp),
  };
}
