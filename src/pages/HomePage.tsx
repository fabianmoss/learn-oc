import { LESSONS, TOTAL_XP, TRACKS, lessonsForTrack } from '../data';
import { ACHIEVEMENTS, unlockedAchievements } from '../data/achievements';
import type { AchievementStats, Lesson } from '../types';
import { levelProgress, xpForRank, type ProgressState } from '../lib/progress';

type Props = {
  progress: ProgressState;
  stats: AchievementStats;
  nextLesson: Lesson;
  navigate: (path: string) => void;
};

export function HomePage({ progress, stats, nextLesson, navigate }: Props) {
  const levelInfo = levelProgress(progress.xp);
  const unlocked = unlockedAchievements(stats);
  const completedCount = Object.keys(progress.completedLessons).length;
  const started = completedCount > 0 || progress.xp > 0;

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> Interactive OpenCode V2 curriculum
          </div>
          <h1>
            Level up your <span className="gradient-text">OpenCode</span> skills.
          </h1>
          <p className="hero-lead">
            {started
              ? 'Pick up where you left off, run lab commands, build real configs, and turn every capability into muscle memory.'
              : 'A gamified quest through every OpenCode capability — CLI, TUI, config, agents, skills, MCP, permissions, plugins, SDK, and more.'}
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => navigate(`/lesson/${nextLesson.id}`)}
            >
              {started ? 'Continue quest' : 'Start the quest'} <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => navigate('/achievements')}
            >
              View achievements
            </button>
          </div>
          <div className="hero-next">
            <span className="hero-next-label">{started ? 'Up next' : 'First lesson'}</span>
            <span className="hero-next-title">
              {nextLesson.emoji} {nextLesson.title}
            </span>
            <span className="muted">· {nextLesson.minutes} min · {nextLesson.xp} XP</span>
          </div>
        </div>

        <div className="hero-stats">
          <div className="level-card">
            <div className="level-ring" style={{ ['--pct' as string]: `${levelInfo.percent}%` }}>
              <div className="level-ring-inner">
                <span className="level-num">{levelInfo.level}</span>
                <span className="level-label">LEVEL</span>
              </div>
            </div>
            <div className="level-copy">
              <div className="level-rank">{xpForRank(levelInfo.level)}</div>
              <div className="muted">
                {levelInfo.intoLevel} / {levelInfo.levelSpan} XP to level {levelInfo.level + 1}
              </div>
            </div>
          </div>
          <div className="xp-bar" aria-label={`${progress.xp} of ${TOTAL_XP} total XP`}>
            <div
              className="xp-bar-fill"
              style={{ width: `${Math.min(100, Math.round((progress.xp / TOTAL_XP) * 100))}%` }}
            />
          </div>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-icon">⚡</span>
              <span className="stat-value">{progress.xp}</span>
              <span className="stat-label">Total XP</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🔥</span>
              <span className="stat-value">{progress.streak.current}</span>
              <span className="stat-label">Day streak</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">📘</span>
              <span className="stat-value">
                {completedCount}/{LESSONS.length}
              </span>
              <span className="stat-label">Lessons done</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🏆</span>
              <span className="stat-value">
                {unlocked.length}/{ACHIEVEMENTS.length}
              </span>
              <span className="stat-label">Badges</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">The campaign</div>
            <h2>Five tracks to mastery</h2>
          </div>
          <p className="section-sub">
            Learn in order or jump straight to the boss fights. Every lesson ends with a checkpoint quiz;
            labs and builders award bonus XP.
          </p>
        </div>

        <div className="track-grid">
          {TRACKS.map((track, index) => {
            const lessons = lessonsForTrack(track.id);
            const done = lessons.filter((lesson) => progress.completedLessons[lesson.id]).length;
            const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
            const next = lessons.find((lesson) => !progress.completedLessons[lesson.id]) ?? lessons[0];
            return (
              <article className="track-card" key={track.id} style={{ ['--track-color' as string]: track.color }}>
                <div className="track-card-top">
                  <span className="track-emoji">{track.emoji}</span>
                  <span className="track-index">Track {index + 1}</span>
                </div>
                <h3>{track.title}</h3>
                <p>{track.description}</p>
                <div className="track-progress">
                  <div className="track-progress-labels">
                    <span>
                      {done}/{lessons.length} lessons
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="track-bar">
                    <div className="track-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="track-lessons">
                  {lessons.map((lesson) => (
                    <button
                      type="button"
                      key={lesson.id}
                      className={`track-lesson-btn ${
                        progress.completedLessons[lesson.id] ? 'done' : ''
                      }`}
                      onClick={() => navigate(`/lesson/${lesson.id}`)}
                    >
                      <span className="track-lesson-status">
                        {progress.completedLessons[lesson.id] ? '✓' : lesson.order}
                      </span>
                      <span>{lesson.title}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-track"
                  onClick={() => navigate(`/lesson/${next.id}`)}
                >
                  {done === lessons.length ? 'Review track' : done > 0 ? 'Continue track' : 'Start track'} →
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">Trophy shelf</div>
            <h2>Badges to chase</h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/achievements')}>
            See all achievements →
          </button>
        </div>
        <div className="badge-strip">
          {ACHIEVEMENTS.slice(0, 5).map((achievement) => {
            const isUnlocked = achievement.unlocked(stats);
            return (
              <div className={`badge-mini ${isUnlocked ? 'unlocked' : 'locked'}`} key={achievement.id}>
                <span className="badge-mini-emoji">{achievement.emoji}</span>
                <div>
                  <div className="badge-mini-title">{achievement.title}</div>
                  <div className="badge-mini-desc">{achievement.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
