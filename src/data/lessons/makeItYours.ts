import type { Lesson } from '../../types';

export const makeItYoursLessons: Lesson[] = [
  {
    id: 'instructions',
    trackId: 'make-it-yours',
    order: 10,
    title: 'Instructions & AGENTS.md',
    tagline: 'Teach OpenCode your repository rules and durable context.',
    emoji: '📜',
    minutes: 5,
    xp: 75,
    level: 'Beginner',
    objectives: [
      'Place AGENTS.md and CLAUDE.md files where OpenCode discovers them.',
      'Combine global, ancestor, and nested instructions.',
      'Add extra instruction files and URLs via config.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Project instructions are markdown files loaded into the model’s system context. The preferred filename is **`AGENTS.md`**. OpenCode loads the global file `~/.config/opencode/AGENTS.md` plus every `AGENTS.md` found from the workspace directory upward toward your home directory (or the project root for workspaces outside home). Files are combined, not overridden.',
      },
      {
        type: 'code',
        title: 'AGENTS.md example',
        language: 'markdown',
        code: `# AGENTS.md

- Run \`npm test\` before reporting a fix.
- Never edit generated files under \`src/generated/\`.
- Use pnpm, not npm, for dependency changes.
- Summarize risky migrations before editing.`,
        caption: 'Write concrete commands and repo-specific traps. Keep generic advice out.',
      },
      {
        type: 'list',
        title: 'Discovery behavior',
        items: [
          'Global: `~/.config/opencode/AGENTS.md`',
          'Project: every `AGENTS.md` from the current workspace directory toward home (or project root).',
          'Nested: files under the workspace load when the agent explores that area; nearest files load first.',
          'Edits to global or upward files update a running session before its next model request. Nested edits require a new session or exploration to reload.',
          '`OPENCODE_DISABLE_PROJECT_CONFIG=1` skips project `AGENTS.md` discovery but keeps global instructions.',
        ],
      },
      {
        type: 'prose',
        title: 'CLAUDE.md compatibility',
        body: 'If a directory has no `AGENTS.md`, OpenCode also reads `CLAUDE.md` there. If no global `AGENTS.md` exists, it reads `~/.claude/CLAUDE.md`. `AGENTS.md` wins over `CLAUDE.md` in the same directory. `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1` skips all `CLAUDE.md` files; `OPENCODE_DISABLE_CLAUDE_CODE=1` also skips `.claude` skills.',
      },
      {
        type: 'code',
        title: 'Extra instruction sources in config',
        language: 'jsonc',
        code: `{
  "instructions": [
    "CONTRIBUTING.md",
    "docs/guidelines/*.md",
    "~/rules/opencode.md",
    "https://example.com/instructions.md"
  ]
}`,
        caption: 'Loaded after AGENTS.md files, in listed order. Relative patterns are searched in each directory from the workspace up to the project root. HTTP(S) URLs load at config load with a 5-second timeout.',
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Precedence in the prompt',
        body: 'Instructions are additive: agent/provider system prompt → Code Mode guidance → MCP/reference/skill guidance → global and project AGENTS.md → configured instructions → environment/date context. Because everything is included, keep files short and avoid contradictory rules.',
      },
    ],
    quiz: [
      {
        id: 'instr-1',
        prompt: 'A directory contains both `AGENTS.md` and `CLAUDE.md`. What does OpenCode load?',
        options: [
          'Both, with CLAUDE.md winning',
          'AGENTS.md only',
          'CLAUDE.md only',
          'Neither unless configured',
        ],
        correctIndex: 1,
        explanation: 'AGENTS.md wins; CLAUDE.md is only a fallback when AGENTS.md is absent in that directory.',
      },
      {
        id: 'instr-2',
        prompt: 'Where can the `instructions` config entries point?',
        options: [
          'Only files in the current directory',
          'Only Markdown files under `.opencode`',
          'Relative paths/globs, `~/` paths, absolute paths, and HTTP(S) URLs',
          'Only URLs',
        ],
        correctIndex: 2,
        explanation:
          '`instructions` accepts file paths, globs, home-relative paths, absolute paths (including globs), and HTTP(S) URLs.',
      },
    ],
    sources: [
      { label: 'Instructions', url: 'https://opencode.ai/docs/instructions/' },
      { label: 'Config', url: 'https://opencode.ai/docs/config/' },
    ],
  },
  {
    id: 'agents',
    trackId: 'make-it-yours',
    order: 11,
    title: 'Agents & Subagents',
    tagline: 'Shape built-in agents and delegate work to specialized subagents.',
    emoji: '🤖',
    minutes: 6,
    xp: 90,
    level: 'Intermediate',
    objectives: [
      'Know the built-in agents and their modes.',
      'Define custom primary agents and subagents in Markdown or JSON.',
      'Use subagent delegation and per-agent permissions.',
    ],
    blocks: [
      {
        type: 'table',
        title: 'Built-in agents',
        headers: ['Agent', 'Mode', 'Purpose'],
        rows: [
          ['`build`', 'primary', 'Default coding agent with broad tool access; asks before reading sensitive env files or acting outside the workspace.'],
          ['`plan`', 'primary', 'Explores and plans without editing project files (may write plan files under `~/.opencode/plan`).'],
          ['`general`', 'subagent', 'Multi-step research and implementation work; cannot launch subagents.'],
          ['`explore`', 'subagent', 'Read-only code and web search; cannot edit files.'],
          ['`compaction`, `title`, `summary`', 'hidden', 'Internal maintenance agents that cannot be selected directly.'],
        ],
      },
      {
        type: 'prose',
        title: 'Custom agents',
        body: 'Define agents in `~/.config/opencode/agents/<name>.md` (global) or `.opencode/agents/<name>.md` (project). Nested paths become IDs, so `.opencode/agents/team/reviewer.md` is `team/reviewer`. In Markdown files the body becomes the agent’s `system` prompt. You can also declare agents under the `agents` key in `opencode.json(c)`.',
      },
      {
        type: 'code',
        title: 'A review subagent',
        language: 'markdown',
        code: `---
description: Reviews changes for correctness and regressions
mode: subagent
model: anthropic/claude-sonnet-5-5#high
permissions:
  - action: edit
    resource: "*"
    effect: deny
---
Review the current changes. Report findings by severity with file and line references.`,
        caption: '`description` is required for subagents — the model uses it to choose which agent to delegate to.',
      },
      {
        type: 'table',
        title: 'Useful agent fields',
        headers: ['Field', 'Effect'],
        rows: [
          ['`mode`', '`primary` (default for new custom agents), `subagent`, or `all`.'],
          ['`model`', '`provider/model#variant`; subagents inherit the parent session model if unset.'],
          ['`system`', 'Replaces the provider base prompt for that agent (body text in Markdown).'],
          ['`permissions`', 'Ordered rules appended after global permissions; last match wins.'],
          ['`steps`', 'Maximum model steps; on the final step tools are removed and the model summarizes.'],
          ['`hidden`', 'Hides the agent from listings and the subagent catalog — visibility only, not security.'],
          ['`color`', 'Six-digit hex UI color.'],
          ['`disabled`', 'Removes the agent at that config-loading point.'],
        ],
      },
      {
        type: 'prose',
        title: 'Delegation',
        body: 'Subagents run in fresh background child sessions and report back when idle. The `subagent` permission controls which agents a parent may launch. A child uses its **own** permissions, not a subset of the parent’s. Nesting depth is limited by `experimental.subagent_depth`. Set the default primary agent with `default_agent`; it must be visible and primary-capable.',
      },
      {
        type: 'builder',
        id: 'builder-agent',
        title: 'Builder: Agent definition',
        xp: 25,
        brief: 'Create a `reviewer` subagent with a description, a system prompt, and a rule denying the `edit` action on `*`.',
        kind: 'agent',
      },
    ],
    quiz: [
      {
        id: 'agents-1',
        prompt: 'Which field tells the model when to delegate to a subagent?',
        options: ['`system`', '`description`', '`hidden`', '`steps`'],
        correctIndex: 1,
        explanation:
          '`description` is required for subagents because the model uses it to decide which agent to launch.',
      },
      {
        id: 'agents-2',
        prompt: 'A custom project agent file at `.opencode/agents/team/reviewer.md` gets which ID?',
        options: ['`reviewer`', '`team.reviewer`', '`team/reviewer`', '`team-reviewer`'],
        correctIndex: 2,
        explanation: 'Nested directories become slash-separated IDs unless the frontmatter overrides `name`.',
      },
      {
        id: 'agents-3',
        prompt: 'Which built-in agent is read-only?',
        options: ['`build`', '`plan`', '`explore`', '`compaction`'],
        correctIndex: 2,
        explanation:
          '`explore` is a read/search subagent that cannot edit files. `plan` is a primary agent that avoids editing project files too, but `explore` is the read-only subagent.',
      },
    ],
    sources: [
      { label: 'Agents', url: 'https://opencode.ai/docs/agents/' },
      { label: 'Permissions', url: 'https://opencode.ai/docs/permissions/' },
      { label: 'Config', url: 'https://opencode.ai/docs/config/' },
    ],
  },
  {
    id: 'commands',
    trackId: 'make-it-yours',
    order: 12,
    title: 'Custom Commands',
    tagline: 'Turn recurring prompts into /slash commands with arguments.',
    emoji: '⌨️',
    minutes: 5,
    xp: 80,
    level: 'Intermediate',
    objectives: [
      'Create Markdown and JSON commands and know where they load from.',
      'Pass arguments with `$ARGUMENTS` and positional placeholders.',
      'Understand prompts, agent/model overrides, and subagent execution.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Custom commands are reusable prompt templates invoked with `/`. Put Markdown files in `~/.config/opencode/commands/` (global) or `.opencode/commands/` (project). The filename becomes the command name, and nested directories become slash paths: `.opencode/commands/team/review.md` → `/team/review`. Only `.md` files are discovered in the legacy singular `command/` folder too, but use `commands/`.',
      },
      {
        type: 'code',
        title: '.opencode/commands/review.md',
        language: 'markdown',
        code: `---
description: Review code changes for correctness
agent: plan
model: anthropic/claude-sonnet-5-5#high
---
Review $ARGUMENTS for correctness, missing tests, and security issues.
Report findings with file and line references.`,
        caption: 'In Markdown commands, the body is the template. Do not set `template` in frontmatter.',
      },
      {
        type: 'code',
        title: 'The same command in JSON config',
        language: 'jsonc',
        code: `{
  "commands": {
    "review": {
      "description": "Review code changes for correctness",
      "agent": "plan",
      "template": "Review $ARGUMENTS for correctness, missing tests, and security issues."
    }
  }
}`,
        caption: 'JSON commands require `template`. Project commands override global commands; closer project directories override farther ones.',
      },
      {
        type: 'list',
        title: 'Arguments and execution',
        items: [
          '`$ARGUMENTS` — the complete raw argument string.',
          '`$1`, `$2`, … — positional arguments; quotes group words. The highest-numbered placeholder consumes the rest.',
          'If a template has no placeholder, non-empty arguments are appended after a blank line.',
          '`agent` switches the session to that agent for the command.',
          '`model` overrides the model for that run: command model > selected agent model > session model.',
          '`subagent: true` runs the command in a background child session; `false` forces the current session.',
          '`` !`git diff --stat` `` shell blocks run before submission with placeholders expanded — outside the tool permission flow.',
        ],
      },
      {
        type: 'builder',
        id: 'builder-command',
        title: 'Builder: Custom command',
        xp: 25,
        brief: 'Create a `review` command with a description, `plan` agent, and a template that uses `$ARGUMENTS`.',
        kind: 'command',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'Shell blocks are powerful',
        body: 'Inline shell blocks are expanded when the command is submitted and do not pass through normal agent tool approvals. Never put untrusted arguments inside a shell block; use normal shell tool calls when approval matters.',
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Live reload',
        body: 'Command files and config reload automatically when saved. `@path` inside a stored template is not expanded — attach files in the composer at invocation time.',
      },
    ],
    quiz: [
      {
        id: 'cmd-1',
        prompt: 'Where do you place a global `/review` command?',
        options: [
          '`~/.config/opencode/commands/review.md`',
          '`~/.config/opencode/command/review.json`',
          '`~/.opencode/commands/review.md`',
          '`~/.config/opencode/cli.json`',
        ],
        correctIndex: 0,
        explanation:
          'Global Markdown commands live in `~/.config/opencode/commands/`. Project commands live in `.opencode/commands/`.',
      },
      {
        id: 'cmd-2',
        prompt: 'What does `$1` receive when the user runs `/review src/a.ts src/b.ts`?',
        options: [
          'The whole string `src/a.ts src/b.ts`',
          '`src/a.ts` only, with the rest available to `$2`/consumed',
          'Nothing — only `$ARGUMENTS` works',
          'The first line of the template',
        ],
        correctIndex: 1,
        explanation:
          '`$1` is positional; the highest-numbered placeholder consumes the rest, while `$ARGUMENTS` is always the full raw string.',
      },
      {
        id: 'cmd-3',
        prompt: 'Which statement about command model precedence is correct?',
        options: [
          'Session model always wins',
          'Command `model` > selected command agent model > current session model',
          '`model` is not allowed on commands',
          'Model is chosen randomly per command',
        ],
        correctIndex: 1,
        explanation:
          'A command’s `model` overrides everything, then its selected agent’s model, then the current session model.',
      },
    ],
    sources: [
      { label: 'Commands', url: 'https://opencode.ai/docs/commands/' },
      { label: 'CLI commands', url: 'https://opencode.ai/docs/cli/commands/' },
    ],
  },
  {
    id: 'skills',
    trackId: 'make-it-yours',
    order: 13,
    title: 'Skills',
    tagline: 'Package reusable know-how that the model loads on demand.',
    emoji: '🧪',
    minutes: 5,
    xp: 85,
    level: 'Intermediate',
    objectives: [
      'Structure a skill directory with `SKILL.md` and supporting files.',
      'Control discovery with locations, config, and HTTP catalogs.',
      'Understand advertisement, auto-invocation metadata, and permissions.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'A **skill** is a directory containing `SKILL.md` plus optional scripts and reference files. The model sees only the skill’s ID, name, and description until it calls the `skill` tool to load the body. Supporting file contents are read on demand, keeping context lean.',
      },
      {
        type: 'code',
        title: 'Skill layout',
        language: 'text',
        code: `.opencode/skills/git-release/
├── SKILL.md
├── scripts/changelog.ts
└── references/release-policy.md

# SKILL.md
---
name: Git Release
description: Prepare a repository release with changelog and tags
metadata:
  opencode/autoinvoke: false
---
Steps:
1. Read references/release-policy.md.
2. Run scripts/changelog.ts to draft notes.
3. Propose tags, then wait for approval.`,
        caption: 'Paths inside a skill resolve relative to the directory containing SKILL.md.',
      },
      {
        type: 'table',
        title: 'Discovery locations',
        headers: ['Scope', 'Sources'],
        rows: [
          ['Global', '`~/.config/opencode/skills/`'],
          ['Global compatibility', '`~/.claude/skills/`, `~/.agents/skills/`'],
          ['Project', '`.opencode/skills/`'],
          ['Project compatibility', '`.claude/skills/`, `.agents/skills/`'],
          ['Config additions', '`"skills": ["./team-skills", "~/shared/skills", "https://example.com/skills/"]`'],
        ],
      },
      {
        type: 'list',
        title: 'Rules and behavior',
        items: [
          'Each source contains either flat `*.md` files or nested directories with `SKILL.md`. A directory with `SKILL.md` is one skill; OpenCode does not search inside it for more.',
          'Hidden files/directories and `node_modules` are skipped; search stops six directories below a source root.',
          'Skill IDs are path-derived and case-sensitive: `git-release/SKILL.md` → `git-release`, `teams/release/SKILL.md` → `release`.',
          'Skills without `description` are not advertised to the model. `metadata.opencode/autoinvoke: false` (or `disable-model-invocation: true`) hides a skill from automatic discovery while keeping explicit loading.',
          'Model loads a skill via the `skill` tool; you can also mention `@skill-id` manually.',
          'Permission action `skill` with resource = skill ID controls allow/ask/deny; `deny` hides and rejects it.',
          'HTTP catalogs fetch `index.json` then files from `<base>/<name>/<file>`; bump `version` when files change.',
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'URL-addressable skills',
        body: 'The `skills` config array combines entries from every config file. HTTP(S) entries download an `index.json` catalog listing `{ name, version, files }`. Relative paths resolve from the active working directory, not the config file directory.',
      },
    ],
    quiz: [
      {
        id: 'skills-1',
        prompt: 'Which file makes a directory a loadable skill?',
        options: ['`skill.md` at any depth', '`SKILL.md` inside the skill directory', '`skills.json`', '`AGENTS.md`'],
        correctIndex: 1,
        explanation: 'A directory containing `SKILL.md` is one skill; you can also use flat `<skill-id>.md` files in a skills source.',
      },
      {
        id: 'skills-2',
        prompt: 'Why would you set `metadata.opencode/autoinvoke: false` on a skill?',
        options: [
          'To delete the skill',
          'To stop it from being advertised for automatic model invocation while still allowing explicit loading',
          'To make it load on every prompt',
          'To disable permissions for the skill',
        ],
        correctIndex: 1,
        explanation:
          'Autoinvoke false omits the skill from the model’s available list; the skill remains registered and loadable by explicit ID.',
      },
    ],
    sources: [
      { label: 'Skills', url: 'https://opencode.ai/docs/skills/' },
      { label: 'Config', url: 'https://opencode.ai/docs/config/' },
    ],
  },
  {
    id: 'mcp',
    trackId: 'make-it-yours',
    order: 14,
    title: 'MCP Servers',
    tagline: 'Connect external tools, resources, and prompts with Model Context Protocol.',
    emoji: '🔌',
    minutes: 6,
    xp: 90,
    level: 'Intermediate',
    objectives: [
      'Add local and remote MCP servers via CLI or `mcp.servers` config.',
      'Authenticate remote servers with OAuth or pre-registered clients.',
      'Control tools, permissions, timeouts, and connection pooling.',
    ],
    blocks: [
      {
        type: 'prose',
        body: '**MCP servers** expose tools, prompts, resources, and instructions to OpenCode. V2 configuration nests servers under **`mcp.servers`** — not directly under `mcp`. Local servers run over stdio; remote servers use Streamable HTTP. Prefer the CLI so nearby config is preserved.',
      },
      {
        type: 'code',
        title: 'MCP config',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "context7": {
        "type": "remote",
        "url": "https://mcp.context7.com/mcp"
      },
      "everything": {
        "type": "local",
        "command": ["npx", "-y", "@modelcontextprotocol/server-everything"],
        "environment": { "LOG_LEVEL": "info" }
      }
    }
  }
}`,
        caption: 'Use `disabled: true` to keep a server configured without connecting. Higher-precedence config replaces the entire server object of the same name.',
      },
      {
        type: 'code',
        title: 'CLI management',
        language: 'bash',
        code: `opencode mcp add context7 --global --url https://mcp.context7.com/mcp
opencode mcp add everything -- npx -y @modelcontextprotocol/server-everything
opencode mcp add context7 --url https://mcp.context7.com/mcp --header 'CONTEXT7_API_KEY={env:CONTEXT7_API_KEY}'
opencode mcp list
opencode mcp auth sentry
opencode mcp logout sentry`,
        caption: '`mcp add` writes to project config by default; pass `--global` for the global config. Use `/mcps` in the TUI to connect, disconnect, or sign in.',
      },
      {
        type: 'list',
        title: 'Authentication and remote details',
        items: [
          'Remote servers use OAuth by default. Set `oauth: false` when the server only uses API key/header credentials.',
          'OAuth uses PKCE and prefers CIMD, then dynamic client registration, unless you provide `oauth.client_id`.',
          'Over SSH or in a container, copy the callback URL from the browser and paste it into the sign-in prompt.',
          '`opencode mcp list` shows `needs authentication`; run `opencode mcp auth <server>` or use `/mcps`.',
          'Header/environment secrets belong in `{env:NAME}` references, never inline.',
        ],
      },
      {
        type: 'terminal',
        id: 'lab-mcp',
        title: 'Lab: Add and verify an MCP server',
        xp: 25,
        brief: 'Add a global remote MCP server named `context7` at `https://mcp.context7.com/mcp`, then list servers.',
        placeholder: 'opencode mcp ...',
        hints: [
          '`opencode mcp add context7 --global --url https://mcp.context7.com/mcp`',
          'Then run `opencode mcp list`.',
        ],
        matchers: [
          {
            pattern: '^opencode\\s+mcp\\s+add\\s+(?=.*\\bcontext7\\b)(?=.*--global)(?=.*--url\\s+https://mcp\\.context7\\.com/mcp)',
            flags: 'i',
            response: ['Added MCP server "context7" to global configuration.', 'OAuth will be used by default.'],
          },
          {
            pattern: '^opencode\\s+mcp\\s+list$',
            flags: 'i',
            response: ['context7   remote   https://mcp.context7.com/mcp   needs authentication'],
          },
        ],
        successMessage: 'MCP server configured and listed!',
      },
      {
        type: 'builder',
        id: 'builder-mcp',
        title: 'Builder: MCP server config',
        xp: 25,
        brief: 'Generate an `mcp.servers` entry for a remote server named `context7` at `https://mcp.context7.com/mcp`.',
        kind: 'mcp',
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Tool naming, permissions, and timeouts',
        body: 'Tools are named `<server>_<tool>` (chars outside letters/digits/`_`/`-` become `_`). Deny with permission action `context7_*` or a specific `context7_<tool>`. Defaults: startup 30s, catalog 30s, execution 12h; override under `mcp.timeout` or per server. `pool` shares connections across directories for protocol `2026-07-28` when settings match.',
      },
    ],
    quiz: [
      {
        id: 'mcp-1',
        prompt: 'Where do MCP servers belong in V2 config?',
        options: ['`mcp.<name>`', '`mcp.servers.<name>`', '`mcpServers.<name>`', '`tools.mcp.<name>`'],
        correctIndex: 1,
        explanation:
          'V2 nests servers under `mcp.servers`. Server names directly under `mcp` is the V1 shape.',
      },
      {
        id: 'mcp-2',
        prompt: 'A remote MCP server requires OAuth. After `opencode mcp list` reports it needs authentication, what should you do?',
        options: [
          'Delete and re-add the server',
          'Run `/mcps`, select the server, and sign in — or run `opencode mcp auth <server>`',
          'Put an API key in `opencode.json`',
          'Restart the background service',
        ],
        correctIndex: 1,
        explanation:
          'OAuth sign-in happens through `/mcps` or `opencode mcp auth`. OpenCode stores credentials outside project config.',
      },
      {
        id: 'mcp-3',
        prompt: 'What is the permission action used to deny every tool from a server named `context7`?',
        options: ['`mcp.context7`', '`context7_*`', '`context7.*`', '`mcp:context7`'],
        correctIndex: 1,
        explanation:
          'MCP tool actions use the normalized `<server>_<tool>` name, so `context7_*` with resource `*` and effect `deny` blocks them.',
      },
    ],
    sources: [
      { label: 'MCP servers', url: 'https://opencode.ai/docs/mcp-servers/' },
      { label: 'CLI commands', url: 'https://opencode.ai/docs/cli/commands/' },
    ],
  },
  {
    id: 'references-web-attachments',
    trackId: 'make-it-yours',
    order: 15,
    title: 'References, Web & Attachments',
    tagline: 'Bring outside codebases, web search, and files into context.',
    emoji: '🌐',
    minutes: 5,
    xp: 80,
    level: 'Intermediate',
    objectives: [
      'Expose external local directories and Git repositories as references.',
      'Configure web search providers and permissions.',
      'Attach images, PDFs, and text safely within limits.',
    ],
    blocks: [
      {
        type: 'prose',
        title: 'References',
        body: 'References give agents named access to directories outside the current project. Each entry has an alias and a local `path` or a Git `repository` (with optional `branch`). Add a `description` so the model knows when to use it; `hidden: true` hides it only from interactive selectors.',
      },
      {
        type: 'code',
        title: 'References config',
        language: 'jsonc',
        code: `{
  "references": {
    "docs": {
      "path": "../product-docs",
      "description": "Use for product behavior and terminology"
    },
    "effect": {
      "repository": "Effect-TS/effect",
      "branch": "main",
      "description": "Upstream Effect source"
    }
  }
}`,
        caption: 'Local paths resolve relative to the config file directory. Git repos are cached under `~/.local/share/opencode/repos/...` and refreshed in the background at most every 24 hours.',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'References do not bypass permissions',
        body: 'Reading or editing a referenced repository still goes through `read`/`edit` and `external_directory` permission rules. Cached Git checkouts are shared and may be reset to the configured branch — never edit them directly. Alias names cannot contain `/`, whitespace, backticks, or commas.',
      },
      {
        type: 'prose',
        title: 'Web search',
        body: 'The `websearch` tool uses a configured provider. Built-ins include `exa`, `firecrawl`, `parallel`, `tavily`, and `tinyfish` (each with its own API key env var). Connect with `/connect`, or select one explicitly in config. `provider: "random"` picks an available provider and fails over on errors or rate limits.',
      },
      {
        type: 'code',
        title: 'Web search and attachment limits',
        language: 'jsonc',
        code: `{
  "websearch": { "provider": "tavily" },
  "media": {
    "image": {
      "auto_resize": true,
      "max_width": 2000,
      "max_height": 2000,
      "max_base64_bytes": 5242880
    }
  }
}`,
        caption: 'Permission action `websearch` matches the query text. Image `auto_resize: true` scales images down to fit limits; set false to reject oversized images instead.',
      },
      {
        type: 'list',
        title: 'Attachments',
        items: [
          'Attach local files in the desktop/web composer by picker, drag-and-drop, or paste (picker total ≤ 20 MiB; direct item cap ≤ 20 MiB decoded).',
          'Text files are decoded and sent as text; PNG/JPEG/GIF/WebP become images; PDFs require a PDF-capable model.',
          'SVG is treated as text; AVIF, BMP, audio, video, and other binaries are excluded.',
          'In the TUI composer, `@path` attaches files or directories; add `#start-end` for a line range.',
          'Provider-specific size limits still apply after OpenCode’s processing.',
        ],
      },
    ],
    quiz: [
      {
        id: 'ref-1',
        prompt: 'How do you make a Git repository available as a reference alias `effect`?',
        options: [
          '`"effect": "Effect-TS/effect"`',
          '`"effect": { "repository": "Effect-TS/effect", "branch": "main" }`',
          '`"references": ["Effect-TS/effect"]`',
          'Clone it into `.opencode/references/`',
        ],
        correctIndex: 1,
        explanation:
          'A Git reference requires `repository`; the object form supports `branch` and `description`. A bare string starts with `.`, `/`, or `~` only for local paths.',
      },
      {
        id: 'ref-2',
        prompt: 'Which setting controls whether oversized images are resized or rejected?',
        options: ['`attachments.limit`', '`media.image.auto_resize`', '`tool_output.max_bytes`', '`providers.<id>.vision`'],
        correctIndex: 1,
        explanation:
          '`media.image.auto_resize` controls scaling. With `false`, images over the limits are rejected.',
      },
      {
        id: 'ref-3',
        prompt: 'What happens when `websearch.provider` is `"random"` and the chosen provider hits a rate limit?',
        options: [
          'The tool is disabled for the session',
          'OpenCode fails over to another available provider and remembers it for the session',
          'It falls back to `webfetch`',
          'It raises the rate limit automatically',
        ],
        correctIndex: 1,
        explanation:
          'Random mode fails over across providers on rate limits, quota, or errors, with cooldowns; the session sticks to the new provider.',
      },
    ],
    sources: [
      { label: 'References', url: 'https://opencode.ai/docs/references/' },
      { label: 'Web search', url: 'https://opencode.ai/docs/websearch/' },
      { label: 'Attachments', url: 'https://opencode.ai/docs/attachments/' },
    ],
  },
  {
    id: 'formatters-output',
    trackId: 'make-it-yours',
    order: 16,
    title: 'Formatters & Output Limits',
    tagline: 'Auto-format edited files and keep noisy tools from flooding context.',
    emoji: '🧹',
    minutes: 4,
    xp: 70,
    level: 'Intermediate',
    objectives: [
      'Enable built-in formatters and add a custom one.',
      'Know when formatters run and how failures behave.',
      'Tune output, media, and watcher limits for a repository.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Formatters run after the `write`, `edit`, or `patch` tools change files. They are **disabled unless configured**. Set `formatter: true` to enable all available built-ins, or use an object to configure/disable individual formatters. A formatter only runs when its executable or requirement is present.',
      },
      {
        type: 'code',
        title: 'Formatter configuration',
        language: 'jsonc',
        code: `{
  "formatter": {
    "prettier": { "disabled": true },
    "myfmt": {
      "command": ["myfmt", "--write", "$FILE"],
      "extensions": [".myext"],
      "environment": { "MYFMT_MODE": "strict" }
    },
    "biome": true
  }
}`,
        caption: 'Custom formatters require both `command` and `extensions`. `command` is an argv array (not a shell); `$FILE` is replaced with the absolute path. `extensions` must include the leading dot.',
      },
      {
        type: 'list',
        title: 'Behavior',
        items: [
          'Built-ins include prettier, biome, gofmt, rustfmt, ruff, uv, rubocop, standardrb, mix, ktlint, clang-format, zig, terraform, ocamlformat, shfmt, nixfmt, and others.',
          'Extensions match the final extension case-sensitively (`.part.md` does not match a `.md` formatter rule for `notes.part.md`).',
          'When multiple formatters match, built-ins try in built-in order, then custom entries in config order; the first command exiting 0 wins.',
          'Failures are logged and the next formatter is tried. Formatters run in the active project directory.',
          '`formatter: true` re-enables all built-ins, clearing inherited overrides; `formatter: false` or per-formatter `disabled: true` turns them off.',
        ],
      },
      {
        type: 'code',
        title: 'Repository ergonomics',
        language: 'jsonc',
        code: `{
  "tool_output": { "max_lines": 2000, "max_bytes": 51200 },
  "watcher": {
    "ignore": ["dist/**", "coverage/**", "tmp/**"]
  }
}`,
        caption: '`watcher.ignore` prevents noisy build artifacts from triggering filesystem updates.',
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Keep context lean',
        body: 'Large tool outputs crowd out conversation history and trigger earlier compaction. Tune `tool_output`, ignore build folders, and prefer `grep`/`glob` with defaults rather than reading huge files whole.',
      },
    ],
    quiz: [
      {
        id: 'fmt-1',
        prompt: 'When does a formatter run?',
        options: [
          'After every model response',
          'After `write`, `edit`, or `patch` changes files',
          'Only when you run `/format`',
          'Before every shell command',
        ],
        correctIndex: 1,
        explanation: 'Formatters run on files changed by `write`, `edit`, or `patch`.',
      },
      {
        id: 'fmt-2',
        prompt: 'What is required to define a new custom formatter?',
        options: [
          'Only a `command`',
          'Only `extensions`',
          'Both `command` and `extensions`',
          'A plugin entry',
        ],
        correctIndex: 2,
        explanation:
          'A custom formatter needs both an argv `command` and the `extensions` it handles; optional fields include `environment` and `disabled`.',
      },
    ],
    sources: [
      { label: 'Formatters', url: 'https://opencode.ai/docs/formatters/' },
      { label: 'Config', url: 'https://opencode.ai/docs/config/' },
    ],
  },
  {
    id: 'themes-keybinds-cli',
    trackId: 'make-it-yours',
    order: 17,
    title: 'Themes, Keybinds & CLI Settings',
    tagline: 'Customize the terminal client in `cli.json` — never in `opencode.json`.',
    emoji: '🎛️',
    minutes: 5,
    xp: 85,
    level: 'Intermediate',
    objectives: [
      'Edit global `cli.json` and override it inline.',
      'Choose built-in or custom themes and modes.',
      'Rebind actions safely using verified command IDs.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'Terminal preferences live in **`cli.json`** at `~/.config/opencode/cli.json` (or `$XDG_CONFIG_HOME/opencode/cli.json`). There is **no project-local CLI config**. Use `$schema` `https://opencode.ai/v2/cli.json`; invalid settings are ignored and valid edits reload live. The TUI’s `Ctrl+P` → **Open settings** edits the same file.',
      },
      {
        type: 'code',
        title: 'Override inline for one run',
        language: 'bash',
        code: `OPENCODE_CLI_CONFIG_CONTENT='{"tabs":{"mode":"off"}}' opencode`,
        caption: 'Nested objects merge over `cli.json`; arrays and scalars replace. Legacy `tui.json` is auto-migrated once when `cli.json` is absent.',
      },
      {
        type: 'table',
        title: '`cli.json` groups',
        headers: ['Group', 'Examples of settings'],
        rows: [
          ['`theme`', '`name`, `mode` (`system`/`dark`/`light`), `animations`'],
          ['`session`', '`sidebar`, `thinking`, `tps`, `markdown`, `new_location`, `permissions`'],
          ['`tabs`', '`mode` (`auto`/`on`/`off`), `scope`, `layout`, `indicators`'],
          ['`diffs`', '`source`, `wrap`, `tree`, `single`, `view`'],
          ['`attention`', 'desktop notifications, sounds, volume, sound packs'],
          ['`prompt` / `mouse` / `scroll`', 'editor, paste behavior, hints, cursor style, scroll speed'],
          ['`mini`', 'settings for the minimal interactive interface'],
          ['`keybinds`', 'action bindings and `leader` / `leader.timeout`'],
        ],
      },
      {
        type: 'code',
        title: 'Theme and keybinds',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/v2/cli.json",
  "theme": { "name": "tokyonight", "mode": "dark" },
  "keybinds": {
    "leader": "ctrl+space",
    "command.palette.show": "ctrl+k",
    "session.undo": ["<leader>u", "ctrl+z"],
    "app.debug": false
  },
  "leader": { "timeout": 1500 }
}`,
        caption: 'A binding can be a string, comma-separated alternatives, an array, or an object `{ key, event, preventDefault, fallthrough }`. `"none"` or `false` disables it.',
      },
      {
        type: 'list',
        title: 'Verified command IDs',
        items: [
          '`leader` (default `ctrl+x`), `command.palette.show`, `app.exit`, `app.debug`',
          '`model.list`, `model.cycle_recent`, `agent.list`, `agent.cycle`',
          '`session.new`, `session.list`, `open.menu`, `session.undo`, `session.redo`, `session.interrupt`, `session.compact`',
          '`session.tab.next`, `session.tab.close`, `session.tab.reopen`, `prompt.editor`, `input.newline`, `input.submit`',
          'Unknown IDs are ignored. Check the docs before assuming a command ID or default.',
        ],
      },
      {
        type: 'prose',
        title: 'Custom themes',
        body: 'Themes are JSON files in `~/.config/opencode/themes/` (global) or `.opencode/themes/` (project); the filename without `.json` is the theme name. They require a complete `base` token tree plus at least `light` or `dark` palettes with colors or `$hue.step` references. After adding a file, restart the TUI, then pick it with `/themes`. Built-ins include `opencode`, `tokyonight`, `catppuccin`, `dracula`, `gruvbox`, `nord`, `rosepine`, `solarized`, `matrix`, and `system`.',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'Right file, wrong setting?',
        body: 'Theme, keybinds, notifications, and other terminal preferences belong in global `cli.json`. Putting them in `opencode.json(c)` has no effect. Terminal plugins that only run locally also go in `cli.json` under `plugins`; server-exposed TUI plugins are loaded from config plugin declarations automatically.',
      },
    ],
    quiz: [
      {
        id: 'cli-cfg-1',
        prompt: 'Where do theme and keybind preferences belong?',
        options: [
          'Project `opencode.jsonc`',
          'Global `~/.config/opencode/cli.json`',
          '`.opencode/config.json`',
          '`~/.config/opencode/tui.jsonc`',
        ],
        correctIndex: 1,
        explanation:
          'Only global `cli.json` holds terminal client preferences; there is no project-local CLI config and `tui.jsonc` is not used.',
      },
      {
        id: 'cli-cfg-2',
        prompt: 'Which value disables a keybinding?',
        options: ['`"off"`', '`null`', '`"none"` or `false`', '`0`'],
        correctIndex: 2,
        explanation: 'Bindings accept `"none"` or `false` to disable an action.',
      },
    ],
    sources: [
      { label: 'CLI settings', url: 'https://opencode.ai/docs/cli/config/' },
      { label: 'Themes', url: 'https://opencode.ai/docs/themes/' },
      { label: 'Keybinds', url: 'https://opencode.ai/docs/cli/keybinds/' },
    ],
  },
];
