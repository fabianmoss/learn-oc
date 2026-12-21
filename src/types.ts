export type LessonBlock =
  | {
      type: 'prose';
      title?: string;
      body: string;
    }
  | {
      type: 'list';
      title?: string;
      items: string[];
      ordered?: boolean;
    }
  | {
      type: 'code';
      title?: string;
      language?: string;
      code: string;
      caption?: string;
    }
  | {
      type: 'callout';
      tone: 'tip' | 'warn' | 'info' | 'lore';
      title?: string;
      body: string;
    }
  | {
      type: 'table';
      title?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'terminal';
      id: string;
      title: string;
      xp?: number;
      brief: string;
      prompt?: string;
      placeholder?: string;
      hints: string[];
      /** Each matcher is tested against the trimmed input, case-insensitively. */
      matchers: {
        pattern: string;
        flags?: string;
        response: string[];
      }[];
      successMessage: string;
    }
  | {
      type: 'builder';
      id: string;
      title: string;
      xp?: number;
      brief: string;
      kind: 'config' | 'permissions' | 'mcp' | 'agent' | 'command';
    };

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type Lesson = {
  id: string;
  trackId: string;
  order: number;
  title: string;
  tagline: string;
  emoji: string;
  minutes: number;
  xp: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  objectives: string[];
  blocks: LessonBlock[];
  quiz: QuizQuestion[];
  sources: { label: string; url: string }[];
};

export type Track = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: (stats: AchievementStats) => boolean;
};

export type AchievementStats = {
  completedLessons: number;
  totalLessons: number;
  completedLabs: number;
  perfectQuizzes: number;
  tracksCompleted: number;
  totalTracks: number;
  longestStreak: number;
  xp: number;
  level: number;
};
