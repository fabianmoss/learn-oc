import type { Lesson } from '../../types';

export const firstBootLessons: Lesson[] = [
  {
    id: 'meet-opencode',
    trackId: 'first-boot',
    order: 1,
    title: 'Meet OpenCode',
    tagline: 'What it is, where it runs, and how to launch your first session.',
    emoji: '👋',
    minutes: 4,
    xp: 60,
    level: 'Beginner',
    objectives: [
      'Explain what OpenCode does and which interfaces it ships with.',
      'Install OpenCode with the method that fits your machine.',
      'Launch the TUI and connect your first model provider.',
    ],
    blocks: [
      {
        type: 'prose',
        body: '**OpenCode** is an open source coding agent. It reads and edits files, runs shell commands, searches the web, talks to MCP servers, and delegates work to subagents. You can drive it from a **terminal TUI**, the **desktop app**, or a **web app** served by OpenCode itself.',
      },
      {
        type: 'list',
        title: 'Install it',
        items: [
          '`curl -fsSL https://opencode.ai/v2/install | bash` — standalone installer',
          '`brew install anomalyco/tap/opencode-v2` — Homebrew',
          '`npm install -g @opencode/cli` — npm (postinstall picks the native binary)',
          '`bun install -g --trust @opencode/cli` or `pnpm add -g --allow-build=@opencode/cli @opencode/cli`',
          '`mise use -g opencode` — requires mise 2026.10.9 or newer',
          'Docker: `ghcr.io/anomalyco/opencode:<version>`',
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Hardware sanity check',
        body: 'OpenCode runs on macOS, Linux, and Windows (ARM64/x64). On x64, the CPU needs SSE4.2 and POPCNT; Intel Macs also need AVX. The `baseline` downloads cover x64 CPUs without AVX2. Windows package managers are not supported — use the standalone binary.',
      },
      {
        type: 'code',
        title: 'Your first launch',
        language: 'bash',
        code: `# Start the TUI in the current directory
opencode

# Or open another project directly
opencode ~/code/acme-app

# Then, inside the TUI:
/connect`,
        caption: 'The launch directory becomes the file search and shell working directory.',
      },
      {
        type: 'terminal',
        id: 'lab-first-session',
        title: 'Lab: Launch the TUI',
        xp: 25,
        brief: 'Start the interactive OpenCode TUI for your current project.',
        placeholder: 'opencode',
        hints: [
          'The TUI starts with no arguments.',
          'Type `opencode` and press Enter.',
        ],
        matchers: [
          {
            pattern: '^opencode$',
            response: [
              'OpenCode TUI starting…',
              'Location: /home/dev/acme-app',
              'Tip: run /connect to add a provider.',
            ],
          },
        ],
        successMessage: 'TUI launched — you are in!',
      },
      {
        type: 'prose',
        title: 'One service, many clients',
        body: 'Clients (TUI, desktop, editors) connect to a shared background **service** that owns sessions, config, plugins, permissions, and tool execution. It starts automatically. You also get `opencode serve` for a foreground API/web server, `opencode pair` for browser access, and `opencode acp` for editor integrations.',
      },
    ],
    quiz: [
      {
        id: 'meet-1',
        prompt: 'Which set describes OpenCode’s official interfaces?',
        options: [
          'Only a terminal TUI',
          'Terminal TUI, desktop app, and web app',
          'A browser extension only',
          'A VS Code extension only',
        ],
        correctIndex: 1,
        explanation:
          'OpenCode ships a terminal TUI, a desktop app, and a web app. The web app is reached with `opencode pair`.',
      },
      {
        id: 'meet-2',
        prompt: 'Inside the TUI, which command adds a model provider?',
        options: ['/connect', '/install', '/provider add', '/reload'],
        correctIndex: 0,
        explanation: '`/connect` connects providers and accounts. Then use `/models` to pick a model.',
      },
    ],
    sources: [
      { label: 'Intro', url: 'https://opencode.ai/docs/' },
      { label: 'CLI intro', url: 'https://opencode.ai/docs/cli/' },
    ],
  },
  {
    id: 'cli-tui-tour',
    trackId: 'first-boot',
    order: 2,
    title: 'CLI & TUI Tour',
    tagline: 'The commands, shortcuts, and habits that make OpenCode fast.',
    emoji: '🧭',
    minutes: 5,
    xp: 80,
    level: 'Beginner',
    objectives: [
      'Run OpenCode non-interactively and manage sessions from the shell.',
      'Use TUI file references, shell mode, slash commands, and the leader key.',
      'Know the CLI command families and global flags.',
    ],
    blocks: [
      {
        type: 'prose',
        body: '`opencode` opens the full-screen TUI. For scripts and CI, `opencode run` sends one prompt and prints the result. Every command supports `--help`, and server-backed commands accept `--standalone` (private server) or `--server <url>`.',
      },
      {
        type: 'code',
        title: 'Non-interactive mode',
        language: 'bash',
        code: `opencode run "Explain this repository"
opencode run --model anthropic/claude-sonnet-5-5 "Refactor parseToken"
opencode run --continue "Now handle the expired-token case"
opencode run --format json "List the TODO comments"
opencode run --file src/server.ts --file src/client.ts "Review these for bugs"
opencode run --agent build --auto "Fix the failing test"
opencode mini                     # minimal interactive interface`,
        caption: '`--format json` emits newline-delimited JSON. `--auto` auto-approves non-denied permissions.',
      },
      {
        type: 'table',
        title: 'TUI controls worth memorizing',
        headers: ['Input', 'What it does'],
        rows: [
          ['`@src/auth.ts#20-45`', 'Search for and attach a file (optionally a line range) to the prompt.'],
          ['`!git status`', 'Shell mode: runs the command and keeps the output in the session.'],
          ['`/`', 'Filter slash commands. `Ctrl+P` opens the command palette for the current view.'],
          ['`Ctrl+X` (leader)', 'Prefix for actions: `Ctrl+X M` models, `Ctrl+X A` agents, `Ctrl+X N` new session, `Ctrl+X L` session list.'],
          ['`Shift+Tab`', 'Cycle agents. `F2` cycles recent models.'],
          ['`Enter` while working', 'Steers the active session. `Ctrl+X` then `Enter` queues the prompt instead.'],
          ['`/btw <question>`', 'Ask a side question using the current context without adding it to the conversation.'],
          ['`Ctrl+O`', 'Switch recent sessions and projects. `Ctrl+N` creates a worktree in a Git project.'],
          ['`Ctrl+X` then `U` / `R`', 'Undo (`/undo`) or redo (`/redo`) the last turn.'],
        ],
      },
      {
        type: 'list',
        title: 'CLI command families',
        items: [
          '`session list|delete|export|import` — manage conversations from scripts',
          '`auth list|login|logout|switch|export|import` — provider accounts and credentials',
          '`models` — list available models',
          '`mcp list|add|auth|logout` — manage MCP servers',
          '`plugin list|add|check|update|remove` — manage plugins',
          '`stats [--days N] [--json]` — usage and cost summaries',
          '`serve`, `pair`, `service start|stop|restart|status|get|set|unset`, `reload`',
          '`api`, `acp`, `debug paths|config|agents|heap-dump`, `upgrade`, `uninstall`',
        ],
      },
      {
        type: 'terminal',
        id: 'lab-run-cli',
        title: 'Lab: Script a prompt',
        xp: 25,
        brief: 'Run a one-shot non-interactive prompt in the current project.',
        placeholder: 'opencode run "..."',
        hints: [
          'Use the `run` subcommand with a quoted prompt.',
          'Try `opencode run "Explain this repository"`.',
        ],
        matchers: [
          {
            pattern: '^opencode run .+',
            response: [
              '…thinking',
              'OpenCode: This is a TypeScript + Vite project called acme-app.',
              'Entry point: src/main.tsx. Test runner: Vitest.',
            ],
          },
        ],
        successMessage: 'Prompt completed without opening the TUI!',
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Directories and projects',
        body: 'The launch directory is the working directory. Directories inside one Git repository (including worktrees) form a single project; non-Git directories are separate projects. New sessions use the launch directory unless `session.new_location` is set to `"inherit"` in `cli.json`.',
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Release highlights',
        body: 'After an upgrade, release highlights may open once. Run `/highlights` to reopen them, or set `"highlights": false` in `cli.json` to stop the automatic popup (the command still works).',
      },
    ],
    quiz: [
      {
        id: 'cli-1',
        prompt: 'Which command runs one prompt and exits without opening the TUI?',
        options: [
          '`opencode chat "Fix the test"`',
          '`opencode run "Fix the test"`',
          '`opencode mini --once "Fix the test"`',
          '`opencode prompt "Fix the test"`',
        ],
        correctIndex: 1,
        explanation:
          '`opencode run` is the non-interactive mode. `opencode mini` is a minimal interactive interface.',
      },
      {
        id: 'cli-2',
        prompt: 'You want to ask a quick side question without polluting the conversation history. What do you type?',
        options: ['/side <question>', '/btw <question>', '/ask <question>', '! <question>'],
        correctIndex: 1,
        explanation:
          '`/btw <question>` answers in a dialog using the current context and model without adding to the conversation.',
      },
      {
        id: 'cli-3',
        prompt: 'What does `!git status` do in the TUI composer?',
        options: [
          'Sends git status as a slash command',
          'Starts shell mode and leaves the command output in the session',
          'Exits OpenCode and runs git',
          'Mentions the git status file',
        ],
        correctIndex: 1,
        explanation: '`!` enters shell mode. Press `Esc` to exit without running it.',
      },
    ],
    sources: [
      { label: 'CLI intro', url: 'https://opencode.ai/docs/cli/' },
      { label: 'TUI', url: 'https://opencode.ai/docs/cli/tui/' },
      { label: 'CLI commands', url: 'https://opencode.ai/docs/cli/commands/' },
    ],
  },
  {
    id: 'config',
    trackId: 'first-boot',
    order: 3,
    title: 'Configure OpenCode',
    tagline: 'JSONC config, discovery order, live reload, and variable substitution.',
    emoji: '⚙️',
    minutes: 5,
    xp: 80,
    level: 'Beginner',
    objectives: [
      'Create global, project, and system config files in the right places.',
      'Predict which config wins when files overlap.',
      'Use schema validation, `{env:...}`, and `{file:...}` variables.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'OpenCode configuration lives in `opencode.json` or `opencode.jsonc` (comments and trailing commas allowed). Add `"$schema": "https://opencode.ai/config.json"` for validation. Keep terminal-only preferences such as themes and keybinds out of this file — those belong in `cli.json`.',
      },
      {
        type: 'table',
        title: 'Where config lives',
        headers: ['Scope', 'Location'],
        rows: [
          ['Global', '`~/.config/opencode/opencode.json(c)`'],
          ['Project (direct)', '`<dir>/opencode.json(c)` — discovered from filesystem root down to current directory'],
          ['Project (`.opencode`)', '`<dir>/.opencode/opencode.json(c)`'],
          ['System / managed', 'Linux `/etc/opencode/`, macOS `/Library/Application Support/opencode/`, Windows `%ProgramData%\\opencode\\`'],
        ],
      },
      {
        type: 'prose',
        title: 'Merging rules',
        body: 'OpenCode walks from the root down to the current directory, merging direct configs first, then `.opencode` configs. Every `.opencode` config overrides every direct config, and closer directories override farther ones. System managed config overrides user and project config, and cannot be overridden by them. Unrelated settings are preserved.',
      },
      {
        type: 'code',
        title: 'A small project config',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "model": "anthropic/claude-sonnet-5-5",
  "default_agent": "build",
  "update": "notify",
  "snapshots": true,
  "formatter": true
}`,
        caption: 'Config changes apply live — OpenCode watches files and reloads agents, commands, skills, MCP servers, and plugins. Use `/reload` to force a full reload.',
      },
      {
        type: 'builder',
        id: 'builder-config',
        title: 'Builder: Project config',
        xp: 25,
        brief: 'Build a project `opencode.json` with a model, `plan` as the default agent, `notify` updates, formatters enabled, and snapshots explicitly disabled.',
        kind: 'config',
      },
      {
        type: 'code',
        title: 'Variables',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "model": "{env:OPENCODE_MODEL}",
  "providers": {
    "anthropic": {
      "settings": {
        "apiKey": "{env:ANTHROPIC_API_KEY}"
      }
    }
  },
  "instructions": ["{file:./team-guidelines.md}"]
}`,
        caption: '`{env:NAME}` and `{file:path}` substitute inside JSON strings. File paths may be relative to the config file, absolute, or `~/`. Missing values become empty strings.',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'Don’t restart after editing config',
        body: 'Config is hot-reloaded. Restarting the service is unnecessary for config changes and is only for a stuck or unhealthy background service. Built-in server-only pieces like update policy ignore project-level values.',
      },
    ],
    quiz: [
      {
        id: 'config-1',
        prompt: 'Both `opencode.json` and `.opencode/opencode.jsonc` exist in the same directory. Which wins for conflicting settings?',
        options: [
          '`opencode.json`',
          '`.opencode/opencode.jsonc`',
          'They are rejected as duplicates',
          'Whichever has the newer timestamp',
        ],
        correctIndex: 1,
        explanation:
          'All `.opencode` configs override all direct configs in the same directory. Closer directories still override farther ones.',
      },
      {
        id: 'config-2',
        prompt: 'Which token injects `ANTHROPIC_API_KEY` into a config string?',
        options: ['`${ANTHROPIC_API_KEY}`', '`{{env:ANTHROPIC_API_KEY}}`', '`{env:ANTHROPIC_API_KEY}`', '`$ANTHROPIC_API_KEY`'],
        correctIndex: 2,
        explanation:
          'Use `{env:VARIABLE_NAME}`. File contents use `{file:path/to/file}`. Shell-style `$VAR` is not expanded in config strings.',
      },
    ],
    sources: [
      { label: 'Config', url: 'https://opencode.ai/docs/config/' },
      { label: 'Schema', url: 'https://opencode.ai/config.json' },
    ],
  },
  {
    id: 'models-providers',
    trackId: 'first-boot',
    order: 4,
    title: 'Models & Providers',
    tagline: 'Pick models, variants, custom providers, and local inference.',
    emoji: '🧠',
    minutes: 5,
    xp: 80,
    level: 'Beginner',
    objectives: [
      'Use the `provider/model#variant` reference format.',
      'Connect built-in providers and add a custom provider.',
      'Know where model selection is configured and overridden.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Models use the reference grammar **`provider/model#variant`**. The provider ID ends at the first `/`, and the optional `#variant` selects a named variant such as `#high` or `#fast`. The root `model` config sets the default; session selection in `/models` overrides it; CLI flags override for one run.',
      },
      {
        type: 'code',
        title: 'Default model and custom provider',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "model": "anthropic/claude-sonnet-5-5",
  "providers": {
    "openai": {
      "models": {
        "gpt-6.1-sol-custom": {
          "modelID": "gpt-6.1-sol",
          "name": "GPT-6.1 Sol Custom",
          "limit": { "context": 200000, "output": 32000 }
        }
      }
    }
  }
}`,
        caption: 'The map key is the model ID OpenCode uses; `modelID` is what gets sent upstream.',
      },
      {
        type: 'list',
        title: 'Connecting and selecting',
        items: [
          '`/connect` — sign in or add an API key for a provider, including OpenCode Console',
          '`/models` or `Ctrl+X` then `M` — switch the model for the current session',
          '`opencode models` — list available models from the CLI',
          '`opencode auth list|login|logout|switch` — manage saved provider accounts',
          '`opencode run --model provider/model "..."` — override for a single non-interactive run',
        ],
      },
      {
        type: 'table',
        title: 'Provider building blocks',
        headers: ['Kind', 'Examples / notes'],
        rows: [
          ['Built-in provider packages', 'OpenAI, Anthropic, Google, Google Vertex, Azure, Amazon Bedrock, OpenRouter, xAI, and more via `@opencode/ai/providers/*`.'],
          ['Local auto-discovery', '`ollama` (`127.0.0.1:11434`), `lmstudio` (`127.0.0.1:1234/v1`), and `vllm` (`127.0.0.1:8000/v1`).'],
          ['Custom OpenAI-compatible', 'Set `package: "@opencode/ai/providers/openai-compatible"`, `settings.baseURL`, and models. Gateways like LiteLLM and Kong are supported.'],
          ['Variants', 'Define or override under `providers.<p>.models.<m>.variants` (array of `{ id, settings, headers, body }`).'],
        ],
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'V2 provider ID changes',
        body: 'V2 rejects the old `azure-cognitive-services/*` and `google-vertex-anthropic/*` IDs. Use `azure/*` and `google-vertex/*` instead. To hide free models, set `OPENCODE_DISABLE_FREE_MODELS=1` (persist on the service with `opencode service set env ...`).',
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Provider-specific auth',
        body: 'Cloud providers can reuse ambient credential chains: AWS for Bedrock, `gcloud auth application-default login` for Vertex, `az login` for Azure, and `claude auth login` for Claude Agent. `settings.baseURL` overrides the endpoint for a provider.',
      },
    ],
    quiz: [
      {
        id: 'models-1',
        prompt: 'Which reference selects the `high` variant of a Sonnet model?',
        options: [
          '`anthropic/claude-sonnet-5-5:high`',
          '`anthropic/claude-sonnet-5-5#high`',
          '`anthropic#high/claude-sonnet-5-5`',
          '`anthropic/claude-sonnet-5-5@high`',
        ],
        correctIndex: 1,
        explanation: 'Variants use `#`: `provider/model#variant`. The provider ends at the first `/`.',
      },
      {
        id: 'models-2',
        prompt: 'What does `/models` change?',
        options: [
          'The global `model` in `opencode.jsonc`',
          'The model for the current session only',
          'The default model for all projects',
          'The provider API key',
        ],
        correctIndex: 1,
        explanation:
          '`/models` changes the current session selection. Edit config or pass `--model` to change defaults.',
      },
    ],
    sources: [
      { label: 'Models', url: 'https://opencode.ai/docs/models/' },
      { label: 'Providers', url: 'https://opencode.ai/docs/providers/' },
      { label: 'CLI providers', url: 'https://opencode.ai/docs/cli/providers/' },
    ],
  },
];
