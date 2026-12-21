import { useState, type ReactNode } from 'react';
import type { LessonBlock } from '../types';
import { CodeBlock } from './CodeBlock';

type BuilderBlock = Extract<LessonBlock, { type: 'builder' }>;

type BuilderProps = {
  block: BuilderBlock;
  completed: boolean;
  onComplete: (labId: string, xp: number) => void;
};

type ShellProps = {
  title: string;
  brief: string;
  xp: number;
  completed: boolean;
  preview: string;
  children: ReactNode;
  onVerify: () => string | null;
  onReset: () => void;
  onComplete: () => void;
};

function BuilderShell({
  title,
  brief,
  xp,
  completed,
  preview,
  children,
  onVerify,
  onReset,
  onComplete,
}: ShellProps) {
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [earned, setEarned] = useState(false);

  function verify() {
    const problem = onVerify();
    if (problem) {
      setFeedback({ ok: false, message: problem });
      return;
    }
    setFeedback({ ok: true, message: 'Configuration verified! XP locked in.' });
    if (!completed && !earned) {
      setEarned(true);
      onComplete();
    }
  }

  return (
    <section className={`lab-card builder-card ${completed ? 'is-complete' : ''}`}>
      <div className="lab-head">
        <div>
          <div className="section-kicker">Config builder</div>
          <h3>{title}</h3>
        </div>
        <span className="pill pill-xp">+{xp} XP</span>
      </div>
      <p className="lab-brief">{brief}</p>
      {completed && (
        <div className="lab-complete-banner">
          <span>✓ Builder complete — edit and re-verify for practice.</span>
        </div>
      )}
      <div className="builder-grid">
        <div className="builder-form">{children}</div>
        <div className="builder-preview">
          <CodeBlock title="Generated config" language="json" code={preview} />
        </div>
      </div>
      <div className="lab-tools">
        <button type="button" className="btn btn-primary btn-sm" onClick={verify}>
          Verify config
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            onReset();
            setFeedback(null);
          }}
        >
          Reset
        </button>
        {feedback && (
          <span className={feedback.ok ? 'builder-feedback success' : 'builder-feedback error'}>
            {feedback.ok ? '✓ ' : '✕ '}
            {feedback.message}
          </span>
        )}
      </div>
    </section>
  );
}

function ConfigBuilder({ block, completed, onComplete }: BuilderProps) {
  const initial = () => ({
    model: '',
    defaultAgent: 'build',
    update: 'notify',
    snapshots: true,
    formatter: false,
  });
  const [values, setValues] = useState(initial);
  const config: Record<string, unknown> = {
    $schema: 'https://opencode.ai/config.json',
  };
  if (values.model.trim()) config.model = values.model.trim();
  config.default_agent = values.defaultAgent;
  config.update = values.update;
  config.snapshots = values.snapshots;
  if (values.formatter) config.formatter = true;

  function verify(): string | null {
    if (!values.model.includes('/')) {
      return 'Set a model in `provider/model` form (for example `anthropic/claude-sonnet-5-5`).';
    }
    if (values.defaultAgent !== 'plan') return 'Set `default_agent` to `plan`.';
    if (values.update !== 'notify') return 'Keep `update` set to `"notify"`.';
    if (!values.formatter) return 'Enable the `formatter` option.';
    if (values.snapshots !== false) return 'Explicitly disable snapshots (`"snapshots": false`).';
    return null;
  }

  return (
    <BuilderShell
      title={block.title}
      brief={block.brief}
      xp={block.xp ?? 25}
      completed={completed}
      preview={JSON.stringify(config, null, 2)}
      onVerify={verify}
      onReset={() => setValues(initial())}
      onComplete={() => onComplete(block.id, block.xp ?? 25)}
    >
      <label className="field">
        <span>Model</span>
        <input
          value={values.model}
          placeholder="anthropic/claude-sonnet-5-5"
          onChange={(event) => setValues({ ...values, model: event.target.value })}
        />
      </label>
      <label className="field">
        <span>Default agent</span>
        <select
          value={values.defaultAgent}
          onChange={(event) => setValues({ ...values, defaultAgent: event.target.value })}
        >
          <option value="build">build</option>
          <option value="plan">plan</option>
        </select>
      </label>
      <label className="field">
        <span>Updates</span>
        <select
          value={values.update}
          onChange={(event) => setValues({ ...values, update: event.target.value })}
        >
          <option value="notify">notify</option>
          <option value="auto">auto</option>
          <option value="disable">disable</option>
        </select>
      </label>
      <label className="check-field">
        <input
          type="checkbox"
          checked={values.formatter}
          onChange={(event) => setValues({ ...values, formatter: event.target.checked })}
        />
        <span>Enable built-in formatters</span>
      </label>
      <label className="check-field">
        <input
          type="checkbox"
          checked={values.snapshots}
          onChange={(event) => setValues({ ...values, snapshots: event.target.checked })}
        />
        <span>Keep snapshots enabled</span>
      </label>
    </BuilderShell>
  );
}

type PermissionRule = {
  action: string;
  resource: string;
  effect: string;
};

const PERMISSION_ACTIONS = [
  'shell',
  'read',
  'edit',
  'glob',
  'grep',
  'webfetch',
  'websearch',
  'subagent',
  'skill',
  'external_directory',
];

function PermissionsBuilder({ block, completed, onComplete }: BuilderProps) {
  const initial = (): PermissionRule[] => [
    { action: 'shell', resource: '*', effect: 'ask' },
  ];
  const [rules, setRules] = useState<PermissionRule[]>(initial);
  const [draft, setDraft] = useState<PermissionRule>({
    action: 'shell',
    resource: '',
    effect: 'allow',
  });
  const config = { $schema: 'https://opencode.ai/config.json', permissions: rules };

  function verify(): string | null {
    const broadIndex = rules.findIndex(
      (rule) => rule.action === 'shell' && rule.resource === '*' && rule.effect === 'ask',
    );
    const allowIndex = rules.findIndex(
      (rule) => rule.action === 'shell' && rule.resource === 'git status *' && rule.effect === 'allow',
    );
    const denyIndex = rules.findIndex(
      (rule) => rule.action === 'shell' && rule.resource === 'git push *' && rule.effect === 'deny',
    );
    if (broadIndex === -1) return 'Keep the broad rule: action `shell`, resource `*`, effect `ask`.';
    if (allowIndex === -1) return 'Add an allow rule for action `shell` and resource `git status *`.';
    if (denyIndex === -1) return 'Add a deny rule for action `shell` and resource `git push *`.';
    if (allowIndex < broadIndex || denyIndex < broadIndex) {
      return 'The broad `ask` rule must come first so the narrower rules override it.';
    }
    return null;
  }

  return (
    <BuilderShell
      title={block.title}
      brief={block.brief}
      xp={block.xp ?? 25}
      completed={completed}
      preview={JSON.stringify(config, null, 2)}
      onVerify={verify}
      onReset={() => {
        setRules(initial());
        setDraft({ action: 'shell', resource: '', effect: 'allow' });
      }}
      onComplete={() => onComplete(block.id, block.xp ?? 25)}
    >
      <div className="rule-list">
        {rules.map((rule, index) => (
          <div className="rule-row" key={`${rule.action}-${rule.resource}-${index}`}>
            <code>
              {rule.action} · {rule.resource} → {rule.effect}
            </code>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remove rule ${index + 1}`}
              onClick={() => setRules(rules.filter((_, i) => i !== index))}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="rule-add">
        <select
          value={draft.action}
          aria-label="Rule action"
          onChange={(event) => setDraft({ ...draft, action: event.target.value })}
        >
          {PERMISSION_ACTIONS.map((action) => (
            <option key={action} value={action}>
              {action}
            </option>
          ))}
        </select>
        <input
          value={draft.resource}
          placeholder="resource e.g. git status *"
          aria-label="Rule resource"
          onChange={(event) => setDraft({ ...draft, resource: event.target.value })}
        />
        <select
          value={draft.effect}
          aria-label="Rule effect"
          onChange={(event) => setDraft({ ...draft, effect: event.target.value })}
        >
          <option value="allow">allow</option>
          <option value="ask">ask</option>
          <option value="deny">deny</option>
        </select>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!draft.resource.trim()}
          onClick={() => {
            setRules([...rules, { ...draft, resource: draft.resource.trim() }]);
            setDraft({ ...draft, resource: '' });
          }}
        >
          Add rule
        </button>
      </div>
    </BuilderShell>
  );
}

function McpBuilder({ block, completed, onComplete }: BuilderProps) {
  const initial = () => ({ name: '', type: 'remote', url: '', command: '' });
  const [values, setValues] = useState(initial);
  const serverName = values.name.trim() || 'server-name';
  const server: Record<string, unknown> =
    values.type === 'remote'
      ? { type: 'remote', url: values.url.trim() }
      : {
          type: 'local',
          command: values.command.trim().split(/\s+/).filter(Boolean),
        };
  const config = {
    $schema: 'https://opencode.ai/config.json',
    mcp: { servers: { [serverName]: server } },
  };

  function verify(): string | null {
    if (values.name.trim() !== 'context7') return 'Name the server `context7`.';
    if (values.type !== 'remote') return 'Choose the `remote` server type.';
    if (values.url.trim() !== 'https://mcp.context7.com/mcp') {
      return 'Set the URL to `https://mcp.context7.com/mcp`.';
    }
    return null;
  }

  return (
    <BuilderShell
      title={block.title}
      brief={block.brief}
      xp={block.xp ?? 25}
      completed={completed}
      preview={JSON.stringify(config, null, 2)}
      onVerify={verify}
      onReset={() => setValues(initial())}
      onComplete={() => onComplete(block.id, block.xp ?? 25)}
    >
      <label className="field">
        <span>Server name</span>
        <input
          value={values.name}
          placeholder="context7"
          onChange={(event) => setValues({ ...values, name: event.target.value })}
        />
      </label>
      <label className="field">
        <span>Type</span>
        <select
          value={values.type}
          onChange={(event) => setValues({ ...values, type: event.target.value })}
        >
          <option value="remote">remote (Streamable HTTP)</option>
          <option value="local">local (stdio)</option>
        </select>
      </label>
      {values.type === 'remote' ? (
        <label className="field">
          <span>URL</span>
          <input
            value={values.url}
            placeholder="https://mcp.context7.com/mcp"
            onChange={(event) => setValues({ ...values, url: event.target.value })}
          />
        </label>
      ) : (
        <label className="field">
          <span>Command</span>
          <input
            value={values.command}
            placeholder="npx -y @modelcontextprotocol/server-everything"
            onChange={(event) => setValues({ ...values, command: event.target.value })}
          />
        </label>
      )}
    </BuilderShell>
  );
}

function AgentBuilder({ block, completed, onComplete }: BuilderProps) {
  const initial = () => ({
    id: '',
    description: '',
    mode: 'subagent',
    model: '',
    system: '',
    denyEdit: false,
  });
  const [values, setValues] = useState(initial);
  const agent: Record<string, unknown> = {};
  if (values.description.trim()) agent.description = values.description.trim();
  agent.mode = values.mode;
  if (values.model.trim()) agent.model = values.model.trim();
  if (values.system.trim()) agent.system = values.system.trim();
  if (values.denyEdit) {
    agent.permissions = [{ action: 'edit', resource: '*', effect: 'deny' }];
  }
  const config = {
    $schema: 'https://opencode.ai/config.json',
    agents: { [values.id.trim() || 'agent-name']: agent },
  };

  function verify(): string | null {
    if (values.id.trim() !== 'reviewer') return 'Use `reviewer` as the agent ID.';
    if (!values.description.trim()) return 'Add a description so the model knows when to delegate.';
    if (values.mode !== 'subagent') return 'Set the mode to `subagent`.';
    if (!values.system.trim()) return 'Write a system prompt for the agent.';
    if (!values.denyEdit) return 'Add the rule denying the `edit` action on resource `*`.';
    return null;
  }

  return (
    <BuilderShell
      title={block.title}
      brief={block.brief}
      xp={block.xp ?? 25}
      completed={completed}
      preview={JSON.stringify(config, null, 2)}
      onVerify={verify}
      onReset={() => setValues(initial())}
      onComplete={() => onComplete(block.id, block.xp ?? 25)}
    >
      <label className="field">
        <span>Agent ID</span>
        <input
          value={values.id}
          placeholder="reviewer"
          onChange={(event) => setValues({ ...values, id: event.target.value })}
        />
      </label>
      <label className="field">
        <span>Description</span>
        <input
          value={values.description}
          placeholder="Reviews changes for correctness"
          onChange={(event) => setValues({ ...values, description: event.target.value })}
        />
      </label>
      <div className="field-row">
        <label className="field">
          <span>Mode</span>
          <select
            value={values.mode}
            onChange={(event) => setValues({ ...values, mode: event.target.value })}
          >
            <option value="subagent">subagent</option>
            <option value="primary">primary</option>
            <option value="all">all</option>
          </select>
        </label>
        <label className="field">
          <span>Model (optional)</span>
          <input
            value={values.model}
            placeholder="anthropic/claude-sonnet-5-5#high"
            onChange={(event) => setValues({ ...values, model: event.target.value })}
          />
        </label>
      </div>
      <label className="field">
        <span>System prompt</span>
        <textarea
          rows={3}
          value={values.system}
          placeholder="Review the current changes. Report findings by severity."
          onChange={(event) => setValues({ ...values, system: event.target.value })}
        />
      </label>
      <label className="check-field">
        <input
          type="checkbox"
          checked={values.denyEdit}
          onChange={(event) => setValues({ ...values, denyEdit: event.target.checked })}
        />
        <span>Deny `edit` on `*`</span>
      </label>
    </BuilderShell>
  );
}

function CommandBuilder({ block, completed, onComplete }: BuilderProps) {
  const initial = () => ({
    name: '',
    description: '',
    agent: 'build',
    model: '',
    template: '',
    subagent: false,
  });
  const [values, setValues] = useState(initial);
  const command: Record<string, unknown> = {};
  if (values.description.trim()) command.description = values.description.trim();
  command.agent = values.agent;
  if (values.model.trim()) command.model = values.model.trim();
  command.template = values.template.trim();
  if (values.subagent) command.subagent = true;
  const config = {
    $schema: 'https://opencode.ai/config.json',
    commands: { [values.name.trim() || 'command-name']: command },
  };

  function verify(): string | null {
    if (values.name.trim() !== 'review') return 'Name the command `review`.';
    if (!values.description.trim()) return 'Add a description.';
    if (values.agent !== 'plan') return 'Switch the command agent to `plan`.';
    if (!values.template.includes('$ARGUMENTS')) {
      return 'Use `$ARGUMENTS` in the template so users can pass what to review.';
    }
    return null;
  }

  return (
    <BuilderShell
      title={block.title}
      brief={block.brief}
      xp={block.xp ?? 25}
      completed={completed}
      preview={JSON.stringify(config, null, 2)}
      onVerify={verify}
      onReset={() => setValues(initial())}
      onComplete={() => onComplete(block.id, block.xp ?? 25)}
    >
      <label className="field">
        <span>Command name</span>
        <input
          value={values.name}
          placeholder="review"
          onChange={(event) => setValues({ ...values, name: event.target.value })}
        />
      </label>
      <label className="field">
        <span>Description</span>
        <input
          value={values.description}
          placeholder="Review changes for correctness"
          onChange={(event) => setValues({ ...values, description: event.target.value })}
        />
      </label>
      <div className="field-row">
        <label className="field">
          <span>Agent</span>
          <select
            value={values.agent}
            onChange={(event) => setValues({ ...values, agent: event.target.value })}
          >
            <option value="build">build</option>
            <option value="plan">plan</option>
            <option value="general">general</option>
            <option value="explore">explore</option>
          </select>
        </label>
        <label className="field">
          <span>Model (optional)</span>
          <input
            value={values.model}
            placeholder="provider/model#variant"
            onChange={(event) => setValues({ ...values, model: event.target.value })}
          />
        </label>
      </div>
      <label className="field">
        <span>Template</span>
        <textarea
          rows={3}
          value={values.template}
          placeholder="Review $ARGUMENTS for correctness and missing tests."
          onChange={(event) => setValues({ ...values, template: event.target.value })}
        />
      </label>
      <label className="check-field">
        <input
          type="checkbox"
          checked={values.subagent}
          onChange={(event) => setValues({ ...values, subagent: event.target.checked })}
        />
        <span>Run in a background subagent session</span>
      </label>
    </BuilderShell>
  );
}

export function LessonBuilder({ block, completed, onComplete }: BuilderProps) {
  switch (block.kind) {
    case 'config':
      return <ConfigBuilder block={block} completed={completed} onComplete={onComplete} />;
    case 'permissions':
      return <PermissionsBuilder block={block} completed={completed} onComplete={onComplete} />;
    case 'mcp':
      return <McpBuilder block={block} completed={completed} onComplete={onComplete} />;
    case 'agent':
      return <AgentBuilder block={block} completed={completed} onComplete={onComplete} />;
    case 'command':
      return <CommandBuilder block={block} completed={completed} onComplete={onComplete} />;
  }
}
