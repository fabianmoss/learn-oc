import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LESSONS,
  LESSON_BY_ID,
  LESSON_IDS_BY_TRACK,
} from './data';
import { unlockedAchievements } from './data/achievements';
import {
  STORAGE_KEY,
  buildAchievementStats,
  completeLab,
  completeLesson,
  createInitialProgress,
  levelFromXp,
  parseProgress,
  type ProgressState,
} from './lib/progress';
import type { Lesson } from './types';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { AchievementsPage } from './pages/AchievementsPage';

type Route = { name: 'home' } | { name: 'lesson'; id: string } | { name: 'achievements' };
type Toast = { id: number; message: string };

const CONFETTI_COLORS = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#34d399', '#fb7185'];

function readRoute(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [first, second] = raw.split('/');
  if (first === 'lesson' && second) {
    return { name: 'lesson', id: decodeURIComponent(second) };
  }
  if (first === 'achievements') return { name: 'achievements' };
  return { name: 'home' };
}

function loadProgress(): ProgressState {
  try {
    return parseProgress(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createInitialProgress();
  }
}

function ConfettiBurst() {
  return (
    <div className="confetti-layer" aria-hidden="true">
      {Array.from({ length: 36 }).map((_, index) => (
        <span
          key={index}
          className="confetti-piece"
          style={{
            left: `${(index * 37) % 100}%`,
            background: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
            animationDelay: `${(index % 9) * 35}ms`,
            ['--drift' as string]: `${(index % 2 === 0 ? 1 : -1) * ((index % 5) * 14)}px`,
          }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => readRoute());
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [burst, setBurst] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toastId = useRef(0);

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage can be unavailable in private/locked-down contexts; the app still works in memory.
    }
  }, [progress]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  useEffect(() => {
    document.title =
      route.name === 'lesson'
        ? `${LESSON_BY_ID.get(route.id)?.title ?? 'Lesson'} · OpenCode Quest`
        : route.name === 'achievements'
          ? 'Achievements · OpenCode Quest'
          : 'OpenCode Quest';
  }, [route]);

  function navigate(path: string) {
    const target = path.startsWith('/') ? path : `/${path}`;
    if (window.location.hash === `#${target}`) {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    } else {
      window.location.hash = target;
    }
  }

  function pushToast(message: string) {
    const id = ++toastId.current;
    setToasts((current) => [...current, { id, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4200);
  }

  function announceNewBadges(before: ProgressState, after: ProgressState) {
    const beforeIds = new Set(
      unlockedAchievements(buildAchievementStats(before, LESSON_IDS_BY_TRACK)).map((a) => a.id),
    );
    unlockedAchievements(buildAchievementStats(after, LESSON_IDS_BY_TRACK))
      .filter((achievement) => !beforeIds.has(achievement.id))
      .forEach((achievement) => {
        pushToast(`Badge unlocked: ${achievement.emoji} ${achievement.title}`);
      });
  }

  function handleCompleteLesson(lesson: Lesson, score: number) {
    if (progress.completedLessons[lesson.id]) return;
    const next = completeLesson(progress, lesson.id, lesson.xp, score);
    setProgress(next);
    const levelUp = levelFromXp(next.xp) > levelFromXp(progress.xp);
    pushToast(
      `Lesson cleared: ${lesson.title} · +${lesson.xp} XP${score === 100 ? ' · Perfect quiz!' : ''}${
        levelUp ? ` · Level ${levelFromXp(next.xp)}!` : ''
      }`,
    );
    announceNewBadges(progress, next);
    setBurst((value) => value + 1);
  }

  function handleCompleteLab(labId: string, xp: number) {
    if (progress.completedLabs[labId]) return;
    const next = completeLab(progress, labId, xp);
    setProgress(next);
    const levelUp = levelFromXp(next.xp) > levelFromXp(progress.xp);
    pushToast(`Lab cleared! +${xp} XP${levelUp ? ` · Level ${levelFromXp(next.xp)}!` : ''}`);
    announceNewBadges(progress, next);
    setBurst((value) => value + 1);
  }

  function handleReset() {
    if (!window.confirm('Reset all lesson progress, XP, streak, and badges? This cannot be undone.')) {
      return;
    }
    setProgress(createInitialProgress());
    pushToast('Progress reset. Fresh save file!');
  }

  const stats = useMemo(
    () => buildAchievementStats(progress, LESSON_IDS_BY_TRACK),
    [progress],
  );

  const nextLesson = useMemo(
    () => LESSONS.find((lesson) => !progress.completedLessons[lesson.id]) ?? LESSONS[0],
    [progress.completedLessons],
  );

  let page;
  if (route.name === 'lesson') {
    const lesson = LESSON_BY_ID.get(route.id);
    page = lesson ? (
      <LessonPage
        key={lesson.id}
        lesson={lesson}
        progress={progress}
        navigate={navigate}
        onCompleteLesson={handleCompleteLesson}
        onCompleteLab={handleCompleteLab}
      />
    ) : (
      <div className="page not-found">
        <div className="section-kicker">404 · Lost in the multiverse</div>
        <h1>That lesson does not exist.</h1>
        <p className="page-lead">Pick a track from the quest map and jump back in.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
          Back to the quest map
        </button>
      </div>
    );
  } else if (route.name === 'achievements') {
    page = (
      <AchievementsPage
        progress={progress}
        stats={stats}
        navigate={navigate}
        onReset={handleReset}
      />
    );
  } else {
    page = (
      <HomePage
        progress={progress}
        stats={stats}
        nextLesson={nextLesson}
        navigate={navigate}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        progress={progress}
        route={route}
        navigate={navigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="main-area">
        <header className="mobile-header">
          <button
            type="button"
            className="menu-btn"
            aria-label="Open curriculum menu"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <button type="button" className="mobile-brand" onClick={() => navigate('/')}>
            {'{ }'} OpenCode Quest
          </button>
          <span className="mobile-level">Lv {levelFromXp(progress.xp)}</span>
        </header>
        <main>{page}</main>
      </div>

      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div className="toast" key={toast.id}>
            <span className="toast-icon">✨</span>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {burst > 0 && <ConfettiBurst key={burst} />}
    </div>
  );
}
