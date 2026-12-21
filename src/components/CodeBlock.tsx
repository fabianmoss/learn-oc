import { useState } from 'react';

type Props = {
  title?: string;
  language?: string;
  code: string;
  caption?: string;
};

export function CodeBlock({ title, language, code, caption }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <figure className="code-block">
      <figcaption className="code-head">
        <span className="code-title">{title ?? language ?? 'snippet'}</span>
        <span className="code-meta">
          {language && <span className="code-lang">{language}</span>}
          <button type="button" className="copy-btn" onClick={copy}>
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
        </span>
      </figcaption>
      <pre>
        <code className={language ? `language-${language}` : undefined}>{code}</code>
      </pre>
      {caption && <p className="code-caption">{caption}</p>}
    </figure>
  );
}
