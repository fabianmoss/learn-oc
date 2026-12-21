import { LESSONS, TRACKS, lessonsForTrack } from '../data';
import type { ProgressState } from '../lib/progress';

type Route =
  | { name: 'home' }
  | { name: 'lesson'; id: string }
  | { name: 'achievements' };

type Props = {
  progress: ProgressState;
  route: Route;
  navigate: (path: string) => void;
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ progress, route, navigate, open, onClose }: Props) {
  function go(path: string) {
    navigate(path);
    onClose();
  }

  const completedCount = Object.keys(progress.completedLessons).length;

  return (
    <>
      {open && <div className="sidebar-scrim" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <button type="button" className="brand" onClick={() => go('/')}>
          <span className="brand-mark" aria-hidden="true">
            {'{ }'}
          </span>
          <span className="brand-text">
            <span className="brand-name">OpenCode Quest</span>
            <span className="brand-sub">V2 field guide</span>
          </span>
        </button>

        <nav className="sidebar-nav" aria-label="Curriculum">
          <button
            type="button"
            className={`nav-link ${route.name === 'home' ? 'active' : ''}`}
            onClick={() => go('/')}
          >
            <span>🏕️</span> Quest map
          </button>
          <button
            type="button"
            className={`nav-link ${route.name === 'achievements' ? 'active' : ''}`}
            onClick={() => go('/achievements')}
          >
            <span>🏆</span> Achievements
          </button>

          <div className="sidebar-divider">
            <span>Curriculum</span>
            <span className="muted">
              {completedCount}/{LESSONS.length}
            </span>
          </div>

          {TRACKS.map((track) => {
            const lessons = lessonsForTrack(track.id);
            const done = lessons.filter((lesson) => progress.completedLessons[lesson.id]).length;
            const activeTrack = route.name === 'lesson' && lessons.some((l) => l.id === route.id);
            return (
              <div className={`sidebar-track ${activeTrack ? 'active-track' : ''}`} key={track.id}>
                <div className="sidebar-track-head" style={{ borderColor: track.color }}>
                  <span className="sidebar-track-title">
                    <span>{track.emoji}</span> {track.title}
                  </span>
                  <span className="sidebar-track-count">
                    {done}/{lessons.length}
                  </span>
                </div>
                <div className="sidebar-lessons">
                  {lessons.map((lesson) => {
                    const isDone = Boolean(progress.completedLessons[lesson.id]);
                    const active = route.name === 'lesson' && route.id === lesson.id;
                    return (
                      <button
                        type="button"
                        key={lesson.id}
                        className={`sidebar-lesson ${active ? 'active' : ''} ${isDone ? 'done' : ''}`}
                        onClick={() => go(`/lesson/${lesson.id}`)}
                      >
                        <span className="lesson-dot">{isDone ? '✓' : lesson.order}</span>
                        <span className="lesson-name">{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <a href="https://opencode.ai/docs/" target="_blank" rel="noreferrer" className="sidebar-link">
            Official V2 docs ↗
          </a>
        </div>
      </aside>
    </>
  );
}
