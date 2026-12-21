import { useRef, useState } from 'react';
import type { LessonBlock } from '../types';

type TerminalBlock = Extract<LessonBlock, { type: 'terminal' }>;

type Props = {
  block: TerminalBlock;
  completed: boolean;
  onComplete: (labId: string, xp: number) => void;
};

type Line = { kind: 'cmd' | 'out' | 'error'; text: string };

export function TerminalLab({ block, completed, onComplete }: Props) {
  const xp = block.xp ?? 25;
  const [stage, setStage] = useState(0);
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentStage = Math.min(stage, block.matchers.length - 1);
  const hint = block.hints[Math.min(currentStage, block.hints.length - 1)];

  function submit() {
    if (finished) return;
    const cleaned = input.trim().replace(/^\$\s*/, '');
    if (!cleaned) return;
    const matcher = block.matchers[currentStage];
    const regex = new RegExp(matcher.pattern, matcher.flags ?? 'i');
    setInput('');
    setHintVisible(false);

    if (!regex.test(cleaned)) {
      setLines((current) => [
        ...current,
        { kind: 'cmd', text: cleaned },
        {
          kind: 'error',
          text:
            block.matchers.length > 1
              ? `Not quite. This is step ${currentStage + 1} of ${block.matchers.length}. Check the objective or reveal a hint.`
              : 'Not quite. Check the objective or reveal a hint.',
        },
      ]);
      return;
    }

    const nextLines: Line[] = [
      ...lines,
      { kind: 'cmd', text: cleaned },
      ...matcher.response.map((text): Line => ({ kind: 'out', text })),
    ];

    if (currentStage + 1 >= block.matchers.length) {
      nextLines.push({ kind: 'out', text: `✓ ${block.successMessage}` });
      setLines(nextLines);
      setStage(block.matchers.length);
      setFinished(true);
      if (!completed) onComplete(block.id, xp);
    } else {
      setLines(nextLines);
      setStage(currentStage + 1);
    }
  }

  return (
    <section className={`lab-card terminal-lab ${completed ? 'is-complete' : ''}`}>
      <div className="lab-head">
        <div>
          <div className="section-kicker">Terminal lab</div>
          <h3>{block.title}</h3>
        </div>
        <span className="pill pill-xp">+{xp} XP</span>
      </div>
      <p className="lab-brief">{block.brief}</p>
      {completed && (
        <div className="lab-complete-banner">
          <span>✓ Lab complete — replay any time for practice.</span>
        </div>
      )}
      {!finished && block.matchers.length > 1 && (
        <div className="stage-indicator">
          Step {Math.min(stage, block.matchers.length - 1) + 1} / {block.matchers.length}
        </div>
      )}

      <div className="terminal-window" onClick={() => inputRef.current?.focus()}>
        <div className="terminal-bar">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
          <span className="terminal-title">opencode-lab — bash</span>
        </div>
        <div className="terminal-body">
          {lines.length === 0 && !finished && (
            <div className="terminal-placeholder">
              Type a command below and press Enter. Use <code>hint</code> if you get stuck.
            </div>
          )}
          {lines.map((line, index) => (
            <div key={index} className={`term-line term-${line.kind}`}>
              {line.kind === 'cmd' ? (
                <>
                  <span className="term-prompt">$</span> {line.text}
                </>
              ) : (
                <span>{line.text}</span>
              )}
            </div>
          ))}
          {finished && (
            <div className="term-line term-out term-success">
              Great work. {block.successMessage}
            </div>
          )}
          <form
            className="terminal-input-row"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <span className="term-prompt">$</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={finished ? 'Lab complete ✓' : (block.placeholder ?? 'type a command...')}
              disabled={finished}
              autoComplete="off"
              spellCheck={false}
              aria-label={`Terminal command for ${block.title}`}
            />
          </form>
        </div>
      </div>

      <div className="lab-tools">
        {!finished && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setHintVisible(!hintVisible)}>
            {hintVisible ? 'Hide hint' : 'Reveal hint'}
          </button>
        )}
      </div>
      {hintVisible && !finished && (
        <div className="hint-box">
          <span className="hint-label">Hint</span> {hint}
        </div>
      )}
    </section>
  );
}
