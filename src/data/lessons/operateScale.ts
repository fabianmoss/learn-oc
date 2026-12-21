import type { Lesson } from '../../types';

export const operateScaleLessons: Lesson[] = [
  {
    id: 'troubleshooting',
    trackId: 'operate-scale',
    order: 18,
    title: 'Troubleshooting & Service',
    tagline: 'Isolate client, service, project, and network problems like a pro.',
    emoji: '🩺',
    minutes: 5,
    xp: 85,
    level: 'Intermediate',
    objectives: [
      'Check the background service and HTTP API health.',
      'Find and filter logs without corrupting state.',
      'Handle proxy, CA, remote access, and stuck-service issues.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'OpenCode clients connect to a shared background **service** that owns sessions, config, plugins, permissions, and tool execution. When something fails, first decide whether the problem is in the client, the shared service, or one project. The service starts automatically; restart it only when stuck or unhealthy.',
      },
      {
        type: 'terminal',
        id: 'lab-troubleshoot',
        title: 'Lab: Health check',
        xp: 25,
        brief: 'Check that the background service is running, then query the API for instance info.',
        placeholder: 'opencode ...',
        hints: ['Start with `opencode service status`.', 'Then run `opencode api get /api/info`.'],
        matchers: [
          {
            pattern: '^opencode\\s+service\\s+status$',
            flags: 'i',
            response: [
              'service: running',
              'address: http://127.0.0.1:49374',
              'version: 2.x',
            ],
          },
          {
            pattern: '^opencode\\s+api\\s+(get|GET)\\s+/api/info$',
            flags: 'i',
            response: [
              '{ "data": { "name": "opencode", "version": "2.x", "healthy": true } }',
            ],
          },
        ],
        successMessage: 'Service and API are healthy!',
      },
      {
        type: 'list',
        title: 'Diagnostic toolkit',
        items: [
          '`opencode service status` — address and state; `opencode service restart` fixes a stuck/unhealthy service.',
          '`opencode api get /api/info` — verify the server responds.',
          '`opencode --standalone` — start a private server to isolate shared-service problems.',
          '`opencode debug paths [selector]` — print `config`, `data`, `cache`, `state`, `tmp`, `log`, `db`, `home`, `bin`, `repos` paths.',
          '`opencode debug config` — print every loaded config source and its policies.',
          '`OPENCODE_LOG_LEVEL=DEBUG` plus repro — use when normal logs are not enough.',
        ],
      },
      {
        type: 'code',
        title: 'Logs and service settings',
        language: 'bash',
        code: `# Main log (role=cli for client startup, role=server for sessions/providers/tools)
tail -f ~/.local/share/opencode/log/opencode.log

# Filter server lines
grep 'role=server' ~/.local/share/opencode/log/opencode.log

# Service environment for proxy/CA settings
opencode service set env HTTP_PROXY http://proxy.example.com:8080
opencode service set env NO_PROXY llm.company.example
opencode service restart
opencode debug paths db`,
        caption: 'Changing service settings or env stops the running service; start/restart it to apply.',
      },
      {
        type: 'list',
        title: 'Common gotchas',
        items: [
          '**Network/proxy:** set `HTTP_PROXY`/`HTTPS_PROXY` and custom CA (`NODE_EXTRA_CA_CERTS`) for the service process, not just your interactive shell. `--standalone` uses its own process env.',
          '**Remote access:** listening on localhost is the default. `opencode pair` prints one-time login links; `opencode pair --remote` or `opencode service set remote true` exposes a tunnel. Use `experimental.server.pair` policy to block remote access.',
          '**CORS:** `opencode service set cors https://app.example.com` (comma-separated exact origins); changing it stops the service.',
          '**Illegal instruction (`SIGILL`):** your CPU likely lacks required instructions such as SSE4.2/AVX; use a `baseline` build where applicable.',
          '**Never delete or hand-edit** `opencode.db`, `service.json`, or service registration/state files while diagnosing. Back up first if you must inspect them.',
          '**Redact secrets** — API keys, auth headers, prompts, and file contents — before sharing logs or diagnostics.',
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Reload vs restart',
        body: '`opencode reload` reloads config without restarting; sessions continue with fresh services at the next step boundary. `/reload` is the in-TUI equivalent. Use `opencode service restart` only for a stuck service or when changing service-level settings/env.',
      },
    ],
    quiz: [
      {
        id: 'trouble-1',
        prompt: 'Config edits are not taking effect in a session. What should you try first?',
        options: [
          'Delete the session database',
          'Run `/reload` or check the config source with `opencode debug config`',
          'Reinstall OpenCode',
          'Restart the background service',
        ],
        correctIndex: 1,
        explanation:
          'Config hot-reloads. Force a full reload with `/reload` or `opencode reload`, and inspect loaded sources with `opencode debug config`. Restarting is not required for config changes.',
      },
      {
        id: 'trouble-2',
        prompt: 'Which log lines contain sessions, providers, plugins, permissions, and tool activity?',
        options: ['`role=cli`', '`role=server`', '`role=client`', '`role=plugin`'],
        correctIndex: 1,
        explanation:
          'Filter `role=server` in `~/.local/share/opencode/log/opencode.log` for session/provider/tool activity; `role=cli` covers client startup.',
      },
      {
        id: 'trouble-3',
        prompt: 'What does `opencode --standalone` do?',
        options: [
          'Runs offline without a provider',
          'Starts a private server to isolate shared-service issues',
          'Disables plugins',
          'Runs without config files',
        ],
        correctIndex: 1,
        explanation:
          '`--standalone` runs a private server in-process, which helps tell shared-service problems from project/client ones.',
      },
    ],
    sources: [
      { label: 'Troubleshooting', url: 'https://opencode.ai/docs/troubleshooting/' },
      { label: 'CLI commands', url: 'https://opencode.ai/docs/cli/commands/' },
      { label: 'Network', url: 'https://opencode.ai/docs/network/' },
    ],
  },
  {
    id: 'migrate-v1',
    trackId: 'operate-scale',
    order: 19,
    title: 'Migrating from V1',
    tagline: 'What still works, what was renamed, and what must be ported.',
    emoji: '🚚',
    minutes: 5,
    xp: 75,
    level: 'Intermediate',
    objectives: [
      'Identify the intentional breaking changes in V2.',
      'Translate V1 config keys, permissions, and agent files.',
      'Verify a migrated setup before removing V1.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'V2 keeps the same `opencode` command and reads supported V1 config locations, agents, commands, and skills. The **intentional breaking changes** are the plugin API, the server API/client contract, and terminal settings moving into global `cli.json`. V1 plugins and server API integrations must be ported.',
      },
      {
        type: 'table',
        title: 'Common renames and shape changes',
        headers: ['V1', 'V2'],
        rows: [
          ['`agent` / `mode` config', '`agents`'],
          ['`permission` map', '`permissions` ordered array of `{ action, resource, effect }`'],
          ['`bash` permission action', '`shell`'],
          ['`task` permission action', '`subagent`'],
          ['`write` / `patch` actions', '`edit`'],
          ['`mcp.<server>`', '`mcp.servers.<server>`'],
          ['`prompt` →', '`system`'],
          ['`disable` →', '`disabled`'],
          ['`maxSteps` →', '`steps`'],
          ['`snapshot` →', '`snapshots`; `attachment` → `media`'],
          ['`command` / `subtask` →', '`commands` / `subagent`'],
          ['`skills.paths` + `urls` →', 'single ordered `skills` array'],
          ['`provider` / `npm` / `api` →', '`providers` / `package` / `settings.baseURL`'],
          ['`enabled_providers` / `disabled_providers` →', '`policies` with `provider.use`'],
        ],
      },
      {
        type: 'code',
        title: 'Permission migration example',
        language: 'jsonc',
        code: `{
  "permissions": [
    { "action": "shell", "resource": "git push *", "effect": "ask" },
    { "action": "edit", "resource": "*", "effect": "allow" },
    { "action": "websearch", "resource": "*", "effect": "deny" }
  ]
}`,
        caption: 'V1 permission defaults were stricter: V2 external_directory defaults to allow. Add an ask rule if you want V1 behavior.',
      },
      {
        type: 'list',
        title: 'Behavior changes to check',
        items: [
          '**Agents:** V2 Markdown frontmatter uses the current keys (`permissions`, `system`, `disabled`, `request`). If any V2 key is present, the whole file is read as V2 and V1 keys are ignored — convert the file completely.',
          '**Todos:** off by default; enable with `experimental.todo: true`.',
          '**Agent request overlays:** `request` is preserved but not yet sent on model requests; put request settings on provider/model variants.',
          '**Canonical IDs:** `azure-cognitive-services` → `azure`; `google-vertex-anthropic` → `google-vertex`.',
          '**CLI config:** global `tui.json` preferences migrate once to `cli.json`; after `cli.json` exists, `tui.json` is ignored. Project-local terminal config is not migrated.',
          '**Plugins:** `plugin` → `plugins`; local paths must be directories. V1 plugins do not run in V2. Convert or remove them and test.',
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        title: 'Safe migration workflow',
        body: 'Keep your V1 setup until V2 is validated in a representative project. Run `opencode debug config` to inspect normalized sources, then validate credentials, agents, permissions, MCP, and plugins. V1/V2 mixing is bounded at top level — nested mixing is only supported for `mcp`, `compaction`, and `experimental`.',
      },
    ],
    quiz: [
      {
        id: 'migrate-1',
        prompt: 'Which part of a V1 setup definitely requires porting rather than just loading unchanged?',
        options: [
          '`opencode.json` `model` field',
          'V1 plugins and server API integrations',
          '`.opencode/commands/*.md` files',
          '`AGENTS.md` files',
        ],
        correctIndex: 1,
        explanation:
          'The plugin API and server API/client contract are intentional breaking changes in V2. Supported config, agents, commands, and skills remain compatible.',
      },
      {
        id: 'migrate-2',
        prompt: 'What is the V2 equivalent of a V1 `bash` permission rule?',
        options: [
          '`action: "shell"` in a `permissions` array',
          '`action: "bash"` in `permissions`',
          '`permission.bash`',
          '`policies: [{ action: "bash" }]`',
        ],
        correctIndex: 0,
        explanation:
          'V2 uses `permissions` as an ordered array and renames `bash` to `shell`, `task` to `subagent`, and `write`/`patch` to `edit`.',
      },
      {
        id: 'migrate-3',
        prompt: 'Which V1 default became more permissive in V2 unless you add a rule?',
        options: [
          'Reading `.env` files',
          'External directory access (`external_directory`)',
          'Shell command execution',
          'Editing files',
        ],
        correctIndex: 1,
        explanation:
          'V2 defaults `external_directory` to allow, whereas V1 prompted. Add `{ "action": "external_directory", "resource": "*", "effect": "ask" }` to restore prompting.',
      },
    ],
    sources: [
      { label: 'Migrate from V1', url: 'https://opencode.ai/docs/migrate-v1/' },
      { label: 'Permissions', url: 'https://opencode.ai/docs/permissions/' },
    ],
  },
  {
    id: 'console-enterprise',
    trackId: 'operate-scale',
    order: 20,
    title: 'Console, Teams & Enterprise',
    tagline: 'Centralize billing, models, policies, and SSO across an organization.',
    emoji: '🏢',
    minutes: 5,
    xp: 70,
    level: 'Advanced',
    objectives: [
      'Describe what OpenCode Console adds for individuals and teams.',
      'Deploy managed configuration and policies that users cannot override.',
      'Know how SSO, workspaces, budgets, and workspace policies fit together.',
    ],
    blocks: [
      {
        type: 'prose',
        title: 'OpenCode Console',
        body: 'The **OpenCode Console** is an optional hosted service. On your own or with a team it adds workspaces and members, inference models, provider connections through a gateway, usage tracking and budgets, team-wide policies, web search, API access (models, responses/WebSocket, images, videos, batches), and harnesses for other agents (Claude Code, Codex, Pi, OpenClaw, and others). Go subscriptions provide access to open source models.',
      },
      {
        type: 'list',
        title: 'Getting started with Console',
        items: [
          'Sign in at `opencode.ai/console`; without an invite you start in a personal workspace.',
          'Use the Console to subscribe to Go, add billing credits, or connect providers/API keys.',
          'Run `/connect` in OpenCode and choose your workspace.',
          'Invite members and manage SSO, SCIM, budgets, and workspace rules from the Console.',
          'Workspace policies reach connected clients within about a minute and override user and project settings.',
        ],
      },
      {
        type: 'prose',
        title: 'Managed configuration and enterprise policies',
        body: 'For machines you administer, put policy in the **system configuration file** or MDM: Linux `/etc/opencode/opencode.json`, macOS `/Library/Application Support/opencode/opencode.json` (or managed preferences for `ai.opencode.managed`), Windows `%ProgramData%\\opencode\\opencode.json` or the `HKLM\\SOFTWARE\\Policies\\opencode` `Config` value. Managed configuration outranks Console, global, and project config.',
      },
      {
        type: 'code',
        title: 'Hardening policy baseline',
        language: 'jsonc',
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "policies": [
    { "action": "provider.use", "resource": "*", "effect": "deny" },
    { "action": "provider.use", "resource": "company-ai", "effect": "allow" },
    { "action": "mcp.use", "resource": "*", "effect": "deny" },
    { "action": "mcp.use", "resource": "github", "effect": "allow" },
    { "action": "plugin.use", "resource": "*", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git push *", "effect": "deny" },
    { "action": "websearch.use", "resource": "*", "effect": "deny" }
  ]
}`,
        caption: 'Policies are binary and only tighten. Broader configuration matches later, so managed and system policies override user and project files.',
      },
      {
        type: 'list',
        title: 'More enterprise controls',
        items: [
          'Block the signed-out free tier with `{ "action": "integration.use", "resource": "opencode", "effect": "deny" }`; signed-in Console accounts are `opencode#<account>`.',
          '`OPENCODE_DISABLE_FREE_MODELS=1` hides free models machine-wide or workspace-wide.',
          'Require your Console workspace by denying `integration.connect` and `integration.use` broadly, then allowing `opencode#<org-id>`.',
          'Deny remote access with `experimental.server.pair` on `resource: "*"`; also check `opencode service get remote` and block tunnel domains.',
          'Serve config and credentials from your own domain via `https://<company>/.well-known/opencode` with `opencode auth login <url>`.',
          'OIDC and command **identities** let developers sign in once with SSO for providers and remote MCP servers; test with `opencode debug config` and `/connect`.',
        ],
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'Don’t rely on variables in managed files',
        body: 'Avoid `{env:...}` and `{file:~/...}` in managed configuration — users control their environment and home directory, so those values are not enforceable. Also protect the Windows `C:\\ProgramData\\opencode` folder ACLs so users cannot drop config or plugins beside yours.',
      },
    ],
    quiz: [
      {
        id: 'console-1',
        prompt: 'Which configuration source outranks a connected Console workspace policy?',
        options: [
          'Project `opencode.json`',
          'Global `~/.config/opencode/opencode.json`',
          'Managed system configuration',
          'A `commands/*.md` file',
        ],
        correctIndex: 2,
        explanation:
          'Precedence for policies runs managed/system > Console workspace > global > project. User and project config cannot lift managed policies.',
      },
      {
        id: 'console-2',
        prompt: 'How do you hide the signed-out free OpenCode tier while allowing signed-in Console accounts?',
        options: [
          'Deny `provider.use` on `opencode`',
          'Deny `integration.use` on `opencode` (accounts are `opencode#<account>`)',
          'Set `model: null`',
          'Delete `~/.config/opencode`',
        ],
        correctIndex: 1,
        explanation:
          'The free tier is the bare `opencode` integration. Signed-in accounts use `opencode#<account>`, so denying only `opencode` leaves them working.',
      },
    ],
    sources: [
      { label: 'Console intro', url: 'https://opencode.ai/docs/console/' },
      { label: 'Enterprise', url: 'https://opencode.ai/docs/enterprise/' },
      { label: 'Policies', url: 'https://opencode.ai/docs/policies/' },
    ],
  },
];
