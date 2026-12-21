import type { Lesson, LessonBlock } from '../types';
import { LESSONS, adjacentLessons, getTrack } from '../data';
import { CodeBlock } from '../components/CodeBlock';
import { Inline } from '../components/Inline';
import { Quiz } from '../components/Quiz';
import { TerminalLab } from '../components/TerminalLab';
import { LessonBuilder } from '../components/Builders';
import type { ProgressState } from '../lib/progress';

type Props = {
  lesson: Lesson;
  progress: ProgressState;
  navigate: (path: string) => void;
  onCompleteLesson: (lesson: Lesson, score: number) => void;
  onCompleteLab: (labId: string, xp: number) => void;
};

function renderBlock(
  block: LessonBlock,
  index: number,
  progress: ProgressState,
  onCompleteLab: (labId: string, xp: number) => void,
) {
  switch (block.type) {
    case 'prose':
      return (
        <section className="content-block prose-block" key={index}>
          {block.title && <h2>{block.title}</h2>}
          {block.body.split('\n\n').map((paragraph, pIndex) => (
            <p key={pIndex}>
              <Inline text={paragraph} />
            </p>
          ))}
        </section>
      );
    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <section className="content-block list-block" key={index}>
          {block.title && <h2>{block.title}</h2>}
          <ListTag>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Inline text={item} />
              </li>
            ))}
          </ListTag>
        </section>
      );
    }
    case 'code':
      return (
        <div className="content-block code-wrap" key={index}>
          <CodeBlock
            title={block.title}
            language={block.language}
            code={block.code}
            caption={block.caption}
          />
        </div>
      );
    case 'callout':
      return (
        <aside className={`callout callout-${block.tone}`} key={index}>
          {block.title && <div className="callout-title">{block.title}</div>}
          <p>
            <Inline text={block.body} />
          </p>
        </aside>
      );
    case 'table':
      return (
        <section className="content-block table-block" key={index}>
          {block.title && <h2>{block.title}</h2>}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {block.headers.map((header, hIndex) => (
                    <th key={hIndex}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIndex) => (
                  <tr key={rIndex}>
                    {row.map((cell, cIndex) => (
                      <td key={cIndex}>
                        <Inline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    case 'terminal':
      return (
        <TerminalLab
          key={block.id}
          block={block}
          completed={Boolean(progress.completedLabs[block.id])}
          onComplete={onCompleteLab}
        />
      );
    case 'builder':
      return (
        <LessonBuilder
          key={block.id}
          block={block}
          completed={Boolean(progress.completedLabs[block.id])}
          onComplete={onCompleteLab}
        />
      );
  }
}

export function LessonPage({
  lesson,
  progress,
  navigate,
  onCompleteLesson,
  onCompleteLab,
}: Props) {
  const track = getTrack(lesson.trackId);
  const { prev, next } = adjacentLessons(lesson.id);
  const record = progress.completedLessons[lesson.id];
  const isCompleted = Boolean(record);
  const currentIndex = lesson.order;

  return (
    <div className="page lesson-page">
      <div className="lesson-topbar">
        <button type="button" className="crumb" onClick={() => navigate('/')}>
          ← {track?.emoji} {track?.title}
        </button>
        <div className="lesson-meta">
          <span className="pill">{lesson.level}</span>
          <span className="pill">⏱ {lesson.minutes} min</span>
          <span className="pill pill-xp">+{lesson.xp} XP</span>
        </div>
      </div>

      <header className="lesson-header">
        <div className="lesson-emoji">{lesson.emoji}</div>
        <div>
          <div className="lesson-number">
            Lesson {currentIndex} of {LESSONS.length}
            {isCompleted && (
              <span className="pill pill-success lesson-done-pill">
                Completed · {record?.score}%
              </span>
            )}
          </div>
          <h1>{lesson.title}</h1>
          <p className="lesson-tagline">{lesson.tagline}</p>
        </div>
      </header>

      <section className="objectives-card">
        <div className="objectives-title">🎯 Mission objectives</div>
        <ul>
          {lesson.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </section>

      <article className="lesson-body">
        {lesson.blocks.map((block, index) => renderBlock(block, index, progress, onCompleteLab))}
      </article>

      <Quiz
        questions={lesson.quiz}
        bestScore={record?.score}
        completed={isCompleted}
        onPass={(score) => onCompleteLesson(lesson, score)}
      />

      <section className="sources-card">
        <div className="sources-title">📚 Official sources</div>
        <div className="source-links">
          {lesson.sources.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
              {source.label} ↗
            </a>
          ))}
        </div>
      </section>

      <nav className="lesson-nav" aria-label="Lesson navigation">
        {prev ? (
          <button type="button" className="lesson-nav-btn prev" onClick={() => navigate(`/lesson/${prev.id}`)}>
            <span className="nav-direction">← Previous</span>
            <span className="nav-lesson-title">
              {prev.emoji} {prev.title}
            </span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" className="lesson-nav-btn next" onClick={() => navigate(`/lesson/${next.id}`)}>
            <span className="nav-direction">Next →</span>
            <span className="nav-lesson-title">
              {next.emoji} {next.title}
            </span>
          </button>
        ) : (
          <button type="button" className="lesson-nav-btn next" onClick={() => navigate('/achievements')}>
            <span className="nav-direction">Quest complete →</span>
            <span className="nav-lesson-title">🏆 View achievements</span>
          </button>
        )}
      </nav>
    </div>
  );
}
