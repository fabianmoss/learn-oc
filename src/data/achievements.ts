import type { Achievement, AchievementStats } from '../types';

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Complete your first lesson.',
    emoji: '🌱',
    unlocked: (s) => s.completedLessons >= 1,
  },
  {
    id: 'lab-rat',
    title: 'Lab Rat',
    description: 'Complete 3 interactive labs.',
    emoji: '🧪',
    unlocked: (s) => s.completedLabs >= 3,
  },
  {
    id: 'quiz-whiz',
    title: 'Quiz Whiz',
    description: 'Ace 5 checkpoint quizzes with 100%.',
    emoji: '🧠',
    unlocked: (s) => s.perfectQuizzes >= 5,
  },
  {
    id: 'config-champ',
    title: 'Config Champ',
    description: 'Reach level 3.',
    emoji: '⚙️',
    unlocked: (s) => s.level >= 3,
  },
  {
    id: 'on-fire',
    title: 'On Fire',
    description: 'Reach a 3-day learning streak.',
    emoji: '🔥',
    unlocked: (s) => s.longestStreak >= 3,
  },
  {
    id: 'trackblazer',
    title: 'Trackblazer',
    description: 'Finish every lesson in a track.',
    emoji: '🏁',
    unlocked: (s) => s.tracksCompleted >= 1,
  },
  {
    id: 'builder',
    title: 'Agent Architect',
    description: 'Complete 10 lessons.',
    emoji: '🏗️',
    unlocked: (s) => s.completedLessons >= 10,
  },
  {
    id: 'legend',
    title: 'OpenCode Legend',
    description: 'Complete the entire curriculum.',
    emoji: '👑',
    unlocked: (s: AchievementStats) =>
      s.totalLessons > 0 && s.completedLessons >= s.totalLessons,
  },
];

export function unlockedAchievements(stats: AchievementStats): Achievement[] {
  return ACHIEVEMENTS.filter((achievement) => achievement.unlocked(stats));
}
