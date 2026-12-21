import { ACHIEVEMENTS, unlockedAchievements } from '../data/achievements';
import { LESSONS, TOTAL_XP, TRACKS, lessonsForTrack } from '../data';
import type { AchievementStats } from '../types';
import { levelProgress, xpForRank, type ProgressState } from '../lib/progress';

type Props = {
  progress: ProgressState;
  stats: AchievementStats;
  navigate: (path: string) => void;
  onReset: () => void;
};

export function AchievementsPage({ progress, stats, navigate, onReset }: Props) {
  const levelInfo = levelProgress(progress.xp);
  const unlocked = unlockedAchievements(stats);

  return (
    <div className="page achievements-page">
      <section className="page-header">
        <div>
          <div className="section-kicker">Player profile</div>
          <h1>Achievements & progress</h1>
          <p className="page-lead">
            You are level {levelInfo.level} — {xpForRank(levelInfo.level)} — with {progress.xp} of {TOTAL_XP} XP.
            Progress is stored only in this browser.
          </p>
        </div>
        <button type="button" className="btn btn-danger-ghost" onClick={onReset}>
          Reset progress
        </button>
      </section>

      <section className="profile-stats">
        <div className="profile-stat">
          <span className="stat-icon">⚡</span>
          <span className="stat-value">{progress.xp}</span>
          <span className="stat-label">Total XP</span>
        </div>
        <div className="profile-stat">
          <span className="stat-icon">📘</span>
          <span className="stat-value">
            {stats.completedLessons}/{LESSONS.length}
          </span>
          <span className="stat-label">Lessons</span>
        </div>
        <div className="profile-stat">
          <span className="stat-icon">🧪</span>
          <span className="stat-value">{stats.completedLabs}</span>
          <span className="stat-label">Labs completed</span>
        </div>
        <div className="profile-stat">
          <span className="stat-icon">🧠</span>
          <span className="stat-value">{stats.perfectQuizzes}</span>
          <span className="stat-label">Perfect quizzes</span>
        </div>
        <div className="profile-stat">
          <span className="stat-icon">🔥</span>
          <span className="stat-value">{progress.streak.current}</span>
          <span className="stat-label">Current streak</span>
        </div>
        <div className="profile-stat">
          <span className="stat-icon">🏁</span>
          <span className="stat-value">
            {stats.tracksCompleted}/{stats.totalTracks}
          </span>
          <span className="stat-label">Tracks finished</span>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">Trophy shelf</div>
            <h2>
              {unlocked.length} of {ACHIEVEMENTS.length} badges unlocked
            </h2>
          </div>
        </div>
        <div className="achievement-grid">
          {ACHIEVEMENTS.map((achievement) => {
            const isUnlocked = achievement.unlocked(stats);
            return (
              <div
                key={achievement.id}
                className={`achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`}
              >
                <div className="achievement-emoji">{isUnlocked ? achievement.emoji : '🔒'}</div>
                <div>
                  <h3>{achievement.title}</h3>
                  <p>{achievement.description}</p>
                  <span className={`pill ${isUnlocked ? 'pill-success' : ''}`}>
                    {isUnlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">Track record</div>
            <h2>Progress by track</h2>
          </div>
        </div>
        <div className="track-summary-grid">
          {TRACKS.map((track) => {
            const lessons = lessonsForTrack(track.id);
            const done = lessons.filter((lesson) => progress.completedLessons[lesson.id]).length;
            const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
            return (
              <button
                type="button"
                className="track-summary"
                key={track.id}
                style={{ ['--track-color' as string]: track.color }}
                onClick={() => navigate(`/lesson/${lessons[0].id}`)}
              >
                <div className="track-summary-head">
                  <span>
                    {track.emoji} {track.title}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="track-bar">
                  <div className="track-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="muted">
                  {done} of {lessons.length} lessons complete
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
