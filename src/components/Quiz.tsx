import { useState } from 'react';
import type { QuizQuestion } from '../types';
import { Inline } from './Inline';

type Props = {
  questions: QuizQuestion[];
  bestScore?: number;
  completed: boolean;
  onPass: (score: number) => void;
};

export function Quiz({ questions, bestScore, completed, onPass }: Props) {
  const [selected, setSelected] = useState<(number | null)[]>(() => questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const allAnswered = selected.every((value) => value !== null);

  function choose(questionIndex: number, optionIndex: number) {
    if (submitted) return;
    setSelected((current) =>
      current.map((value, index) => (index === questionIndex ? optionIndex : value)),
    );
  }

  function submit() {
    let correct = 0;
    questions.forEach((question, index) => {
      if (selected[index] === question.correctIndex) correct += 1;
    });
    const nextScore = Math.round((correct / questions.length) * 100);
    setScore(nextScore);
    setSubmitted(true);
    if (nextScore >= 70) {
      onPass(nextScore);
    }
  }

  function retry() {
    setSelected(questions.map(() => null));
    setSubmitted(false);
    setScore(0);
  }

  const passed = submitted && score >= 70;

  return (
    <section className="quiz-card">
      <div className="section-kicker">Checkpoint quiz</div>
      <div className="quiz-header">
        <h2>Prove your knowledge</h2>
        <div className="quiz-status">
          {completed ? (
            <span className="pill pill-success">
              Passed{typeof bestScore === 'number' ? ` · ${bestScore}%` : ''}
            </span>
          ) : (
            <span className="pill">Pass with 70%+ to earn {completed ? '' : 'XP'}</span>
          )}
        </div>
      </div>

      <div className="quiz-questions">
        {questions.map((question, questionIndex) => (
          <div className="quiz-question" key={question.id}>
            <p className="quiz-prompt">
              <span className="quiz-num">{questionIndex + 1}.</span>{' '}
              <Inline text={question.prompt} />
            </p>
            <div className="quiz-options" role="radiogroup" aria-label={question.prompt}>
              {question.options.map((option, optionIndex) => {
                const isSelected = selected[questionIndex] === optionIndex;
                const isCorrect = optionIndex === question.correctIndex;
                let className = 'quiz-option';
                if (isSelected) className += ' selected';
                if (submitted && isCorrect) className += ' correct';
                if (submitted && isSelected && !isCorrect) className += ' incorrect';
                return (
                  <button
                    type="button"
                    key={optionIndex}
                    className={className}
                    role="radio"
                    aria-checked={isSelected}
                    disabled={submitted}
                    onClick={() => choose(questionIndex, optionIndex)}
                  >
                    <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                    <span className="option-text">
                      <Inline text={option} />
                    </span>
                    {submitted && isCorrect && <span className="option-mark">✓</span>}
                    {submitted && isSelected && !isCorrect && <span className="option-mark">✕</span>}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p
                className={
                  selected[questionIndex] === question.correctIndex
                    ? 'quiz-explanation correct'
                    : 'quiz-explanation incorrect'
                }
              >
                <Inline text={question.explanation} />
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="quiz-footer">
        {!submitted ? (
          <>
            <button type="button" className="btn btn-primary" disabled={!allAnswered} onClick={submit}>
              Submit checkpoint
            </button>
            {!allAnswered && <span className="muted">Answer every question to submit.</span>}
          </>
        ) : passed ? (
          <>
            <span className="quiz-score success">
              {score}% — {score === 100 ? 'Perfect! Bonus bragging rights.' : 'Checkpoint cleared!'}
            </span>
            <button type="button" className="btn btn-ghost" onClick={retry}>
              Retake quiz
            </button>
          </>
        ) : (
          <>
            <span className="quiz-score fail">{score}% — need 70% to pass. Review the explanations and retry.</span>
            <button type="button" className="btn btn-primary" onClick={retry}>
              Try again
            </button>
          </>
        )}
      </div>
    </section>
  );
}
