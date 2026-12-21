import type { Lesson, Track } from '../types';
import { TRACKS } from './tracks';
import { firstBootLessons } from './lessons/firstBoot';
import { dailyDriverLessons } from './lessons/dailyDriver';
import { makeItYoursLessons } from './lessons/makeItYours';
import { operateScaleLessons } from './lessons/operateScale';
import { buildOnOpencodeLessons } from './lessons/buildOnOpencode';

export { TRACKS };

const trackOrder = new Map(TRACKS.map((track, index) => [track.id, index]));

export const LESSONS: Lesson[] = [
  ...firstBootLessons,
  ...dailyDriverLessons,
  ...makeItYoursLessons,
  ...operateScaleLessons,
  ...buildOnOpencodeLessons,
].sort((a, b) => {
  const trackDelta = (trackOrder.get(a.trackId) ?? 0) - (trackOrder.get(b.trackId) ?? 0);
  return trackDelta !== 0 ? trackDelta : a.order - b.order;
});

export const LESSON_BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));

export function getTrack(trackId: string): Track | undefined {
  return TRACKS.find((track) => track.id === trackId);
}

export function lessonsForTrack(trackId: string): Lesson[] {
  return LESSONS.filter((lesson) => lesson.trackId === trackId);
}

export const LESSON_IDS_BY_TRACK: Record<string, string[]> = Object.fromEntries(
  TRACKS.map((track) => [track.id, lessonsForTrack(track.id).map((lesson) => lesson.id)]),
);

export const TOTAL_XP = LESSONS.reduce((sum, lesson) => {
  const labXp = lesson.blocks.reduce(
    (blockSum, block) =>
      block.type === 'terminal' || block.type === 'builder' ? blockSum + (block.xp ?? 0) : blockSum,
    0,
  );
  return sum + lesson.xp + labXp;
}, 0);

export function adjacentLessons(lessonId: string): { prev?: Lesson; next?: Lesson } {
  const index = LESSONS.findIndex((lesson) => lesson.id === lessonId);
  if (index === -1) return {};
  return { prev: LESSONS[index - 1], next: LESSONS[index + 1] };
}
