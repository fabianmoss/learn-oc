import type { Lesson } from '../../types';

export const dailyDriverLessons: Lesson[] = [
  {
    id: 'sessions-context',
    trackId: 'daily-driver',
    order: 5,
    title: 'Sessions & Context',
    tagline: 'Steer, queue, branch, and manage conversations across projects.',
    emoji: '💬',
    minutes: 4,
    xp: 80,
    level: 'Beginner',
    objectives: [
      'Control a running turn with steering and queued prompts.',
      'Attach files and shell output to a prompt.',
      'Manage sessions and tabs from the TUI and CLI.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'A session is a persisted conversation tied to a project location. Sessions keep their own agent, model, and conversation history, so you can switch between workstreams without losing context. The launch directory is the workspace root unless you explicitly move or create the session elsewhere.',
      },
      {
        type: 'table',
        title: 'Everyday session controls',
        headers: ['Action', 'How'],
        rows: [
          ['New session', '`/new` or `Ctrl+X` then `N`'],
          ['List sessions', '`/sessions` or `Ctrl+X` then `L`; `Ctrl+A` toggles current directory vs all projects'],
          ['While a turn is running', '`Enter` steers the active session; `Ctrl+X` then `Enter` queues your prompt'],
          ['Switch project/session', '`Ctrl+O`'],
          ['Tabs', '`Ctrl+Tab` / `Ctrl+Shift+Tab` switch, `Ctrl+X W` closes, `Ctrl+Shift+T` reopens'],
          ['Side question', '`/btw <question>` — does not add to conversation history'],
        ],
      },
      {
        type: 'code',
        title: 'Session management from the shell',
        language: 'bash',
        code: `opencode session list --max-count 20 --format json
opencode session export ses_4f2a1c --sanitize > session.json
opencode session import session.json --directory ~/code/project
opencode run --session ses_4f2a1c "Check the edge cases"
opencode run --continue "Now handle the expired case"
opencode session delete ses_9c1b08`,
        caption: 'Deleting a session also deletes its child sessions. `opencode mini` is a lightweight interactive mode.',
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Attach precisely',
        body: 'Use `@` in the composer to search and attach files or directories. Range suffixes like `@src/auth.ts#20-45` select line ranges. Attachment data counts toward the model context until compaction.',
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Where new sessions open',
        body: 'Set `session.new_location` to `"inherit"` in `cli.json` if new sessions should stay in the current location instead of the launch directory. Worktree creation in a Git repo uses the project directory unless `worktree.directory` overrides it.',
      },
    ],
    quiz: [
      {
        id: 'sessions-1',
        prompt: 'You are mid-turn and want to add instructions without interrupting the current step. What is the difference between `Enter` and `Ctrl+X` then `Enter`?',
        options: [
          'Both interrupt the turn',
          '`Enter` steers the active session; `Ctrl+X` then `Enter` queues the prompt',
          '`Enter` queues; `Ctrl+X` then `Enter` cancels',
          'They only work in `opencode mini`',
        ],
        correctIndex: 1,
        explanation:
          'While working, `Enter` steers the active session while `Ctrl+X` then `Enter` queues the prompt for later.',
      },
      {
        id: 'sessions-2',
        prompt: 'Which command exports a session as JSON?',
        options: [
          '`opencode session export ses_123`',
          '`opencode export-session ses_123`',
          '`opencode sessions json ses_123`',
          '`opencode run --export ses_123`',
        ],
        correctIndex: 0,
        explanation: 'Use `opencode session export <id>`; add `--sanitize` to strip sensitive fields.',
      },
    ],
    sources: [
      { label: 'TUI', url: 'https://opencode.ai/docs/cli/tui/' },
      { label: 'CLI commands', url: 'https://opencode.ai/docs/cli/commands/' },
      { label: 'CLI settings', url: 'https://opencode.ai/docs/cli/config/' },
    ],
  },
  {
    id: 'tools',
    trackId: 'daily-driver',
    order: 6,
    title: 'Tools',
    tagline: 'The built-in capabilities agents can call — and how they are governed.',
    emoji: '🧰',
    minutes: 5,
    xp: 85,
    level: 'Beginner',
    objectives: [
      'Identify the built-in tools and what they touch.',
      'Understand Code Mode (`execute`) and namespaced tools.',
      'Tune tool output limits and media handling.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Agents do not “know” how to edit files directly; they call **tools**. Every tool call is checked against permissions and may prompt you. Tool schemas and outputs consume context, so OpenCode caps large results.',
      },
      {
        type: 'table',
        title: 'Built-in tool families',
        headers: ['Tool(s)', 'What they do'],
        rows: [
          ['`read`', 'Read files or list directories. Text is paged (~2,000 lines / 50 KiB per page); images/PDFs up to 20 MiB are supported.'],
          ['`write`, `edit`, `patch`', 'Create, replace, or patch files. `edit` requires a unique match unless `replaceAll` is set. `patch` is model-dependent.'],
          ['`glob`, `grep`', 'Find paths or search contents with regex/literal matching.'],
          ['`shell`', 'Run commands in the host shell with `workdir` and `timeout`; supports `background: true`.'],
          ['`webfetch`, `websearch`', 'Fetch one HTTP(S) URL as markdown/text/html, or search the web with the configured provider.'],
          ['`subagent`', 'Start a background child session and optionally continue it by `sessionID`.'],
          ['`skill`, `question`', 'Load a skill by ID, or ask you a multiple-choice/freeform question when the client supports it.'],
          ['`execute` (Code Mode)', 'Run JavaScript that orchestrates tools via `tools.*`; no filesystem/imports/timers, provides `fetch`.'],
          ['`generate_image`', 'Experimental; appears when an image model is connected and can be configured via `experimental.image_generate`.'],
        ],
      },
      {
        type: 'prose',
        title: 'Code Mode and namespaces',
        body: 'By default, MCP tools and many built-ins are presented through Code Mode (`execute`). Tools have namespaces such as `tools.<server>.<tool>(...)`, `opencode.session`, and `browser.*` (desktop). If an agent is denied `execute`, Code Mode is removed and tools are listed directly instead. MCP servers can opt out with `codemode: false`.',
      },
      {
        type: 'code',
        title: 'Trim bulky output and media',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "tool_output": {
    "max_lines": 2000,
    "max_bytes": 51200
  },
  "media": {
    "image": {
      "auto_resize": true,
      "max_width": 2000,
      "max_height": 2000,
      "max_base64_bytes": 5242880
    }
  }
}`,
        caption: '`tool_output` caps retained lines/bytes from a tool result. `media.image` controls resize and rejection of oversized images.',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'Shell is host-level authority',
        body: '`shell` commands run with your user’s filesystem, process, and network access. Permission rules are the guardrail — prefer narrow allowlists, and remember that shell blocks in command templates run outside the normal tool-approval flow.',
      },
    ],
    quiz: [
      {
        id: 'tools-1',
        prompt: 'Which tool is the JavaScript orchestration layer that agents normally use to call namespaced tools?',
        options: ['`shell`', '`execute` (Code Mode)', '`patch`', '`glob`'],
        correctIndex: 1,
        explanation:
          'Code Mode exposes `execute`, which runs JavaScript and calls tools under namespaces. Denying `execute` removes Code Mode and lists tools directly.',
      },
      {
        id: 'tools-2',
        prompt: 'Which setting caps how many lines and bytes of a tool result are retained?',
        options: ['`media.image`', '`compaction.keep`', '`tool_output`', '`watcher.ignore`'],
        correctIndex: 2,
        explanation: '`tool_output.max_lines` and `tool_output.max_bytes` limit retained tool output.',
      },
    ],
    sources: [
      { label: 'Tools', url: 'https://opencode.ai/docs/tools/' },
      { label: 'Config', url: 'https://opencode.ai/docs/config/' },
    ],
  },
  {
    id: 'permissions-policies',
    trackId: 'daily-driver',
    order: 7,
    title: 'Permissions & Policies',
    tagline: 'Ordered allow/ask/deny rules — plus non-negotiable organization policies.',
    emoji: '🔐',
    minutes: 6,
    xp: 90,
    level: 'Intermediate',
    objectives: [
      'Write ordered permission rules with the right action and resource.',
      'Explain last-match-wins and the ask default.',
      'Distinguish per-agent permissions from hard policies.',
    ],
    blocks: [
      {
        type: 'prose',
        body: '**Permissions** control whether an agent may perform an action on a resource. Each rule has `action`, `resource`, and `effect` (`allow`, `ask`, or `deny`). Rules are evaluated top to bottom and the **last matching rule wins**. If nothing matches, the default is `ask`. Put broad rules first and exceptions after.',
      },
      {
        type: 'code',
        title: 'Ordered permission rules',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "permissions": [
    { "action": "shell", "resource": "*", "effect": "ask" },
    { "action": "shell", "resource": "git status *", "effect": "allow" },
    { "action": "shell", "resource": "git push *", "effect": "deny" },
    { "action": "read", "resource": "*.env", "effect": "ask" }
  ]
}`,
        caption: 'Wildcards operate on the whole value: `*` matches any characters including `/`, `?` matches one character. A shell pattern ending in ` *` also matches the bare command.',
      },
      {
        type: 'table',
        title: 'Actions and their resources',
        headers: ['Action', 'Resource matched'],
        rows: [
          ['`read`, `edit`', 'Normalized path (relative to location or canonical absolute external path). `write` and `patch` check `edit`.'],
          ['`glob`, `grep`', 'The glob pattern or regex — not the search directory.'],
          ['`shell`', 'Each command string produced by the shell scanner.'],
          ['`webfetch`, `websearch`', 'Requested URL or search query.'],
          ['`subagent`, `skill`', 'Agent ID or skill ID.'],
          ['`question`', '`*`.'],
          ['`external_directory`', 'Canonical directory boundary outside the active location/worktree.'],
          ['`<server>_<tool>`', 'MCP tool; resource is `*` (e.g. `context7_*`).'],
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Built-in starters',
        body: 'Every agent starts from a base policy allowing `*` except `read` of `*.env` and `*.env.*`, which ask. Built-ins refine it: `explore` cannot edit, `plan` denies edits except under `~/.opencode/plan`, and `build` allows questions. Agent-specific rules append after global rules; they do not replace them.',
      },
      {
        type: 'builder',
        id: 'builder-permissions',
        title: 'Builder: Permission rules',
        xp: 25,
        brief: 'Start from a broad `shell` ask rule. Add an allow rule for `git status *` and a deny rule for `git push *`.',
        kind: 'permissions',
      },
      {
        type: 'prose',
        title: 'Policies: hard limits',
        body: '**Policies** are separate from permissions. They are binary (`allow`/`deny`), never prompt, and only tighten what permissions and providers allow. Actions include `provider.use`, `tool.use`, `integration.connect`, `integration.use`, `mcp.use`, `skill.use`, `plugin.use`, `websearch.use`, and `experimental.server.pair`. If nothing matches, the action is allowed; when multiple match, the last one wins.',
      },
      {
        type: 'code',
        title: 'Example organization policy',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "policies": [
    { "action": "provider.use", "resource": "*", "effect": "deny" },
    { "action": "provider.use", "resource": "company-ai", "effect": "allow" },
    { "action": "tool.use", "resource": "shell:git push *", "effect": "deny" },
    { "action": "mcp.use", "resource": "*", "effect": "deny" }
  ]
}`,
        caption: 'Policies from broader configuration outrank narrower configuration: managed > system > Console > global > outer project > inner project.',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'V1 names are gone',
        body: 'Use `permissions` (not `permission`), `shell` (not `bash`), and `subagent` (not `task`). V1 configs are translated in memory, but new V2 files should use the current names.',
      },
    ],
    quiz: [
      {
        id: 'perm-1',
        prompt: 'Rules are: (1) shell * → ask, (2) shell git push * → deny, (3) shell git * → allow. What happens for `git push origin main`?',
        options: [
          'Ask — rule 1 wins',
          'Deny — rule 2 is the first matching specific rule',
          'Allow — rule 3 is last and matches',
          'It is blocked by the default policy',
        ],
        correctIndex: 2,
        explanation:
          'The last matching rule wins. `git *` matches `git push origin main`, so the allow in rule 3 overrides the deny. Put exceptions after broad rules carefully.',
      },
      {
        id: 'perm-2',
        prompt: 'What can a policy do that a permission cannot?',
        options: [
          'Prompt the user with a choice',
          'Hard-deny an action regardless of agent permissions or saved approvals',
          'Grant a denied provider access',
          'Replace the system prompt',
        ],
        correctIndex: 1,
        explanation:
          'Policies are binary and only tighten. A `deny` policy wins even over agent rules and saved “always allow” approvals.',
      },
      {
        id: 'perm-3',
        prompt: 'If no permission rule matches a tool action, what is the default effect?',
        options: ['allow', 'ask', 'deny', 'ignore the tool'],
        correctIndex: 1,
        explanation: 'No match defaults to `ask`. Note that permissions have allow/ask/deny; policies default to allow if no statement matches.',
      },
    ],
    sources: [
      { label: 'Permissions', url: 'https://opencode.ai/docs/permissions/' },
      { label: 'Policies', url: 'https://opencode.ai/docs/policies/' },
    ],
  },
  {
    id: 'snapshots-undo',
    trackId: 'daily-driver',
    order: 8,
    title: 'Snapshots & Undo',
    tagline: 'Roll back a turn’s file edits and conversation with confidence.',
    emoji: '⏪',
    minutes: 4,
    xp: 70,
    level: 'Intermediate',
    objectives: [
      'Undo and redo turns from the TUI.',
      'Know exactly what snapshots do — and do not — restore.',
      'Configure snapshot capture safely.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Before each model step, OpenCode snapshots the active directory so `/undo` can revert the previous response, restore affected files, and put the removed prompt back in your composer. Edit the prompt and resubmit to commit the rollback; `/redo` before resubmitting cancels it and restores the conversation and files.',
      },
      {
        type: 'code',
        title: 'Undo and redo',
        language: 'text',
        code: `/undo        or  Ctrl+X then U
/redo        or  Ctrl+X then R`,
        caption: 'You can also select an earlier message in the TUI and choose Revert.',
      },
      {
        type: 'list',
        title: 'What is captured',
        items: [
          'Scope: the active directory inside a Git worktree.',
          'Captures tracked files and non-ignored untracked files up to 2 MiB each.',
          'Excludes ignored files, untracked files over 2 MiB, paths outside the active directory, Git metadata, and external side effects.',
          'Without Git, `/undo` rolls back the conversation but not files.',
          'Snapshots live in a separate internal Git object database — no commits, branches, or index changes.',
        ],
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'Not a backup or transaction',
        body: 'Shell commands, processes, databases, network calls, and ignored files are not reversed. Rollback returns only paths attributed to assistant steps after the selected boundary; edits made externally may still be overwritten. Commit important work before risky experiments.',
      },
      {
        type: 'code',
        title: 'Disable future capture',
        language: 'json',
        code: `{
  "snapshots": false
}`,
        caption: 'Disabling snapshots stops future capture but does not delete existing snapshots; conversation rollback still works.',
      },
    ],
    quiz: [
      {
        id: 'snap-1',
        prompt: 'After `/undo`, how do you cancel the rollback and keep the original turn?',
        options: [
          'Run `/restore`',
          'Edit the prompt in the composer and resubmit',
          'Run `/redo` before resubmitting',
          'Restart OpenCode',
        ],
        correctIndex: 2,
        explanation:
          '`/redo` before resubmitting cancels the rollback. Resubmitting the returned prompt commits the rolled-back state.',
      },
      {
        id: 'snap-2',
        prompt: 'Which effects can `/undo` NOT reverse?',
        options: [
          'Assistant edits to tracked files',
          'Creation of a new non-ignored file under 2 MiB',
          'A database migration triggered by a shell command',
          'Conversation history',
        ],
        correctIndex: 2,
        explanation:
          'Snapshots only restore files in the active directory. Shell side effects, databases, network calls, and ignored files are out of scope.',
      },
    ],
    sources: [{ label: 'Snapshots', url: 'https://opencode.ai/docs/snapshots/' }],
  },
  {
    id: 'compaction-warming',
    trackId: 'daily-driver',
    order: 9,
    title: 'Compaction & Warming',
    tagline: 'Keep long sessions alive and provider caches hot — without surprise bills.',
    emoji: '🗜️',
    minutes: 5,
    xp: 80,
    level: 'Intermediate',
    objectives: [
      'Explain automatic summarization and its retained tail.',
      'Configure compaction limits, buffers, and provider-native checkpoints.',
      'Decide whether warming is worth its token cost.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Long conversations eventually fill a model’s context window. **Compaction** summarizes older history while keeping a recent tail, so work continues. Automatic compaction is on by default and triggers before the usable input budget is exhausted; the summary is lossy, so long sessions should be checkpointed deliberately.',
      },
      {
        type: 'code',
        title: 'Compaction settings',
        language: 'jsonc',
        code: `{
  "compaction": {
    "auto": true,
    "keep": { "tokens": 15000 },
    "buffer": "15%",
    "background": true
  }
}`,
        caption: 'Retain ~15,000 recent tokens beside the summary. `buffer` is free context reserved before auto-compaction starts (default 15%).',
      },
      {
        type: 'list',
        title: 'Compaction details',
        items: [
          'Background compaction prepares the summary before it is needed; it runs as long as it is still valid and falls back to foreground if conditions change.',
          'Manual compaction: `opencode api post /api/session/<id>/compact --data \'{}\'`; completion arrives via `session.compaction.*` events.',
          'Provider-native compaction can be enabled per provider or model with `settings.compaction: { "type": "native" }`; a model setting overrides the provider.',
          'Only OpenAI Responses models currently use native provider checkpoints; most providers use local summaries.',
          'A single “too long” rejection is handled by compacting and retrying once; a second rejection errors.',
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Design for compaction',
        body: 'Keep objectives, constraints, and key file paths in durable instructions (`AGENTS.md`) or brief progress notes. Current instruction files become the baseline after compaction, while older messages are preserved in storage but no longer sent.',
      },
      {
        type: 'prose',
        title: 'Warming',
        body: '**Warming** keeps a recently active model session’s prompt cache warm by sending periodic transient requests. It is disabled by default because those requests are billed and consume rate limits. When enabled, warming starts after a normal request and continues until the duration expires with no activity. Responses are discarded and history is untouched.',
      },
      {
        type: 'code',
        title: 'Enable warming',
        language: 'jsonc',
        code: `{
  "warming": {
    "prompt": "Do not perform any work. Reply with exactly: OK",
    "interval": "auto",
    "duration": "30 minutes"
  }
}`,
        caption: '`interval: "auto"` targets 90% of the model’s cache TTL. Override per provider or model with `settings.cache.warming`; set `warming: false` to disable.',
      },
    ],
    quiz: [
      {
        id: 'compact-1',
        prompt: 'What does `compaction.keep.tokens` control?',
        options: [
          'The maximum number of tokens in a model response',
          'How many recent tokens are retained beside the summary',
          'How many tool output bytes are saved',
          'The cache lifetime of a provider',
        ],
        correctIndex: 1,
        explanation:
          'Compaction summarizes older history while retaining roughly `keep.tokens` of recent conversation beside the summary.',
      },
      {
        id: 'compact-2',
        prompt: 'Why is warming disabled by default?',
        options: [
          'It breaks prompt caching',
          'It only works with local models',
          'Keep-alive requests are billable and consume rate limits',
          'It prevents compaction from running',
        ],
        correctIndex: 2,
        explanation:
          'Warming sends real transient requests to keep caches warm, so it spends tokens and rate-limit budget. Enable it only when cache savings outweigh the cost.',
      },
    ],
    sources: [
      { label: 'Compaction', url: 'https://opencode.ai/docs/compaction/' },
      { label: 'Warming', url: 'https://opencode.ai/docs/warming/' },
      { label: 'Config', url: 'https://opencode.ai/docs/config/' },
    ],
  },
];
