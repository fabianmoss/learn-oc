import type { Lesson } from '../../types';

export const buildOnOpencodeLessons: Lesson[] = [
  {
    id: 'plugins',
    trackId: 'build-on-opencode',
    order: 21,
    title: 'Plugins Overview',
    tagline: 'Extend OpenCode with packages that add tools, hooks, UI, and services.',
    emoji: '🧩',
    minutes: 5,
    xp: 85,
    level: 'Intermediate',
    objectives: [
      'Package server, TUI, GUI, and RPC parts in one plugin.',
      'Install, discover, enable, and disable plugins.',
      'Know which config file controls each plugin type.',
    ],
    blocks: [
      {
        type: 'prose',
        body: 'A plugin is an npm package or local directory whose `exports` expose one or more **parts**: server (`"."` or `"./server"`), TUI (`"./tui"`), GUI (`"./gui-experimental"` → `plugin.toml`), and RPC (`"./rpc"`). The core types and helpers come from `@opencode/plugin`; clients use `@opencode/client`.',
      },
      {
        type: 'code',
        title: 'package.json with multiple parts',
        language: 'json',
        code: `{
  "name": "opencode-acme-plugin",
  "type": "module",
  "exports": {
    ".": "./src/index.ts",
    "./tui": "./src/tui.tsx",
    "./gui-experimental": "./gui/plugin.toml",
    "./rpc": "./src/rpc.ts"
  },
  "dependencies": {
    "@opencode/plugin": "latest"
  }
}`,
        caption: 'The server part ID comes from `Plugin.define({ id })`. TUI parts declare their own ID; GUI parts declare it in `plugin.toml`.',
      },
      {
        type: 'code',
        title: 'Configure plugins',
        language: 'jsonc',
        code: `{
  "plugins": [
    "opencode-example-plugin",
    "-disabled-plugin",
    {
      "package": "./plugins/local",
      "options": { "enabled": true }
    }
  ]
}`,
        caption: 'Entries can be package names, versions, local directories (not files), `file://` URLs, or `{ package, options }` objects. Prefix `-` disables an ID/wildcard; `*` matches all.',
      },
      {
        type: 'list',
        title: 'Discovery and management',
        items: [
          'Auto-discovered: direct `.ts`/`.js` files and immediate directories under `.opencode/plugins/` and `~/.config/opencode/plugins/`. A `plugins/` folder beside project config is not auto-discovered.',
          'Explicit `plugins` arrays merge from global to project config, preserving unrelated entries.',
          '`opencode plugin add <package>` installs; `list`, `list --builtin`, `check`, `update`, `remove` manage installed plugins.',
          'TUI-only plugins (those not exposed by the connected server) go in **`cli.json`** under `plugins`; they also run against remote servers.',
          'GUI plugins load from global/active local config after approval and from `~/.config/opencode/plugins` and the data directory.',
          'Server-side changes to unwatched local files need `opencode service restart`.',
        ],
      },
      {
        type: 'terminal',
        id: 'lab-plugins',
        title: 'Lab: Inspect plugins',
        xp: 25,
        brief: 'List installed plugins, including built-ins.',
        placeholder: 'opencode plugin ...',
        hints: ['Use the `plugin list` subcommand.', 'Add `--builtin` to include built-in plugins.'],
        matchers: [
          {
            pattern: '^opencode\\s+plugin\\s+list(\\s+--builtin)?$',
            flags: 'i',
            response: [
              'opencode.provider.opencode (builtin)',
              'opencode.config.policy (builtin)',
              'opencode-example-plugin@1.2.0',
            ],
          },
        ],
        successMessage: 'Plugin inventory loaded!',
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Built-ins cannot be removed',
        body: 'Core plugin IDs such as `opencode.config.policy` and `opencode.provider.opencode` ignore removal entries. If a V1 plugin is installed, remember V1 plugin code does not run in V2 — port it to the new plugin API.',
      },
    ],
    quiz: [
      {
        id: 'plugins-1',
        prompt: 'Which `exports` subpath exposes a TUI part of a plugin package?',
        options: ['`"."`', '`"./tui"`', '`"./cli"`', '`"./gui-experimental"`'],
        correctIndex: 1,
        explanation:
          'Server parts use `"."` or `"./server"`, TUI uses `"./tui"`, GUI uses `"./gui-experimental"`, and RPC uses `"./rpc"`.',
      },
      {
        id: 'plugins-2',
        prompt: 'Where do TUI-only plugins belong so they stay active even with a remote server?',
        options: [
          'Project `opencode.jsonc`',
          'Global `~/.config/opencode/cli.json` under `plugins`',
          '`.opencode/plugins/`',
          '`~/.config/opencode/themes/`',
        ],
        correctIndex: 1,
        explanation:
          '`cli.json` `plugins` is for CLI-only plugins that run locally. Server-exposed TUI plugins from config declarations load through the connected server automatically.',
      },
      {
        id: 'plugins-3',
        prompt: 'What does a leading `-` on a plugin entry do?',
        options: [
          'Pins an exact version',
          'Disables the matching plugin ID or wildcard',
          'Loads the plugin only in the project',
          'Marks it as a local path',
        ],
        correctIndex: 1,
        explanation: 'Prefixing an entry with `-` disables the plugin (wildcards supported), and a later ID entry can re-enable it.',
      },
    ],
    sources: [
      { label: 'Plugins guide', url: 'https://opencode.ai/docs/plugins/' },
      { label: 'Build plugins', url: 'https://opencode.ai/docs/build/plugins/' },
      { label: 'CLI plugins', url: 'https://opencode.ai/docs/cli/plugins/' },
    ],
  },
  {
    id: 'plugin-authoring',
    trackId: 'build-on-opencode',
    order: 22,
    title: 'Authoring Plugins & RPC',
    tagline: 'Hooks, transforms, tools, TUI layers, GUI contracts, and typed RPC.',
    emoji: '🛠️',
    minutes: 6,
    xp: 95,
    level: 'Advanced',
    objectives: [
      'Write a server plugin with `Plugin.define` and lifecycle hooks.',
      'Understand transforms, tools, storage, and TUI plugin context.',
      'Share typed methods and events between plugin and clients with RPC.',
    ],
    blocks: [
      {
        type: 'prose',
        title: 'Server plugins',
        body: 'A server plugin default-exports `Plugin.define({ id, setup })` from `@opencode/plugin`. `setup(ctx)` runs once at load and may return a cleanup function. The context exposes plugin-scoped storage, event subscriptions, and typed registries for sessions, agents, providers, models, commands, tools, MCP, skills, references, worktrees, and more.',
      },
      {
        type: 'code',
        title: 'A minimal server plugin',
        language: 'ts',
        code: `import { Plugin } from "@opencode/plugin";

export default Plugin.define({
  id: "acme.audit",
  async setup(ctx) {
    await ctx.storage.set("loadedAt", Date.now());

    const seen = ctx.event.subscribe({
      types: ["session.prompt"],
    });
    const timer = setInterval(() => {
      void ctx.storage.get("counter").then((value) =>
        ctx.storage.set("counter", Number(value ?? 0) + 1),
      );
    }, 60_000);

    return async () => {
      seen[Symbol.asyncDispose]?.();
      clearInterval(timer);
    };
  },
});`,
        caption: '`ctx.storage` is durable JSON storage scoped to the plugin. `setup` returns an async cleanup function.',
      },
      {
        type: 'list',
        title: 'Extension points',
        items: [
          '**Transforms:** register edits to domain state (agents, providers, models, commands, tools, MCP, skills, references) and return a registration with `dispose()`. Call `reload()` to replay transforms.',
          '**Hooks:** prompt drafts, model context/title/request hooks, HTTP request/response, retries, permissions, shell creation, and tool `execute.before`/`execute.after`.',
          '**Tools:** `ctx.tool.transform` adds/updates/removes tool definitions with JSON Schema or Effect Schema input, `execute(input, context)`, namespace, and Code Mode options.',
          '**RPC:** `ctx.rpc.register(Contract, implementation)` adds typed methods and events for clients.',
          '**V1 compatibility:** V2 supports a V1 object/`server()` bridge in recent versions, but new plugins should use `Plugin.define`.',
        ],
      },
      {
        type: 'code',
        title: 'TUI plugin',
        language: 'tsx',
        code: `import { Plugin } from "@opencode/plugin/tui";

export default Plugin.define({
  id: "acme.tui",
  setup(context) {
    context.ui.toast.show({ message: "Acme plugin loaded", variant: "success" });
    return context.keymap.layer(() => ({
      mode: "normal",
      priority: 50,
      commands: [
        {
          id: "acme.hello",
          title: "Say hello",
          slash: { name: "acme-hello" },
          run: () => context.ui.toast.show({ message: "Hello from Acme" }),
        },
      ],
    }));
  },
});`,
        caption: 'TUI plugins run in the terminal client, receive a Solid/OpenTUI renderer, live data APIs, theming, storage, slots, dialogs, and keymap layers.',
      },
      {
        type: 'prose',
        title: 'GUI plugins (experimental)',
        body: 'Desktop GUI plugins live in a folder with `plugin.toml` and JS/TS entry files. `plugin.toml` declares `id`, `name`, `version`, `contract = "1.22"`, entrypoints, OS/channel support, and capabilities such as `process`, `network`, `workspace-write`, `terminal`, `server-write`, `server-rpc`, `secrets`, `embeds`, `shaders`, and more. First run requires user approval tied to a file hash; the app strips types and lowers JSX, so no build step is required. Each plugin can contribute window/app halves, panels, slots, commands, menus, settings pages, file viewers, and shaders.',
      },
      {
        type: 'code',
        title: 'RPC contract shared with clients',
        language: 'ts',
        code: `import { Rpc } from "@opencode/plugin/rpc";

export const Acme = Rpc.define({
  id: "acme.audit",
  methods: {
    search: {
      input: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
      output: { type: "object", properties: { count: { type: "number" } }, required: ["count"] },
      errors: {
        not_found: { type: "object", properties: { query: { type: "string" } } },
      },
    },
  },
  events: {
    updated: { type: "object", properties: { count: { type: "number" } }, required: ["count"] },
  },
});`,
        caption: 'Inside setup: `const reg = await ctx.rpc.register(Acme, { search: async (input, c) => ({ count: 1 }) })`. Clients call `client.rpc(Acme)`; raw HTTP is `POST /api/rpc/acme.audit/search`.',
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'RPC details',
        body: 'Both `input` and `output` schemas are required; errors become typed under `rpc.` error types. Events are live-only and received with a `rpc.acme.audit.updated` prefix. Defining a contract does not register it — register inside server `setup`.',
      },
    ],
    quiz: [
      {
        id: 'author-1',
        prompt: 'How does a server plugin return teardown logic?',
        options: [
          'Export a separate `cleanup` function',
          'Return a cleanup function from `setup(ctx)`',
          'Call `ctx.exit()`',
          'Define `dispose` in package.json',
        ],
        correctIndex: 1,
        explanation:
          '`setup(ctx)` may return a cleanup function (including async) that runs when the plugin unloads.',
      },
      {
        id: 'author-2',
        prompt: 'Which package subpath provides `Plugin.define` for TUI plugins?',
        options: ['`@opencode/plugin/tui`', '`@opencode/plugin/gui`', '`@opencode/client/tui`', '`@opencode/sdk/tui`'],
        correctIndex: 0,
        explanation:
          'Import from `@opencode/plugin/tui` for TUI plugins; server plugins import from `@opencode/plugin`.',
      },
      {
        id: 'author-3',
        prompt: 'What is required to register an RPC contract in a server plugin?',
        options: [
          'Only defining the contract with `Rpc.define`',
          'Defining the contract and calling `ctx.rpc.register(Contract, impl)` in `setup`',
          'Publishing it to npm',
          'Adding it to `cli.json`',
        ],
        correctIndex: 1,
        explanation:
          'Importing/defining an RPC contract does not register it. Register it with `ctx.rpc.register` inside the server plugin’s `setup`.',
      },
    ],
    sources: [
      { label: 'Server plugins', url: 'https://opencode.ai/docs/build/plugins/server/' },
      { label: 'TUI plugins', url: 'https://opencode.ai/docs/build/plugins/cli/' },
      { label: 'RPC', url: 'https://opencode.ai/docs/build/plugins/rpc/' },
      { label: 'Plugin overview', url: 'https://opencode.ai/docs/build/plugins/' },
    ],
  },
  {
    id: 'client-sdk-api',
    trackId: 'build-on-opencode',
    order: 23,
    title: 'Client, SDK & HTTP API',
    tagline: 'Drive OpenCode programmatically over HTTP, embedded in-process, or with Effect.',
    emoji: '🔗',
    minutes: 6,
    xp: 85,
    level: 'Advanced',
    objectives: [
      'Use `@opencode/client` for HTTP sessions and live event streams.',
      'Embed OpenCode in-process with `@opencode/sdk`.',
      'Query the HTTP API with `opencode api` and understand completion semantics.',
    ],
    blocks: [
      {
        type: 'prose',
        title: 'Client package',
        body: '`@opencode/client` is the generated TypeScript HTTP client. Its default entrypoint offers Promise-based resource clients and async iterables for streams; `@opencode/client/effect` is the Effect-native surface. Methods mirror the HTTP API: session, location, agent, provider, model, command, tool, skill, MCP, permissions, and more.',
      },
      {
        type: 'code',
        title: 'Using the client',
        language: 'ts',
        code: `import { OpenCode } from "@opencode/client";

const client = OpenCode.make({
  baseUrl: "http://localhost:4096",
  headers: { /* auth headers if needed */ },
});

const session = await client.session.create({
  location: { directory: "/workspace/acme-app" },
});

await client.session.prompt({
  sessionID: session.id,
  text: "Explain the architecture of this repository.",
});

for await (const event of client.event.subscribe({ types: ["session.updated"] })) {
  console.log(event.type);
}`,
        caption: 'Event subscriptions are live-only: no replay or reconnect, and the stream closes when the last subscriber leaves.',
      },
      {
        type: 'prose',
        title: 'Service helpers and SDK',
        body: 'In Node, `@opencode/client/service` discovers or ensures a local background service (`Service.discover`, `Service.ensure`, `Service.stop`, `Service.headers`). `@opencode/sdk` embeds OpenCode in-process with no HTTP listener, routing calls through an in-memory router and exposing the same generated client plus `sessions`/`events` aliases. The Effect SDK (`@opencode/sdk/effect`) layers Effect services and streams over the same engine.',
      },
      {
        type: 'code',
        title: 'Embedding with the SDK',
        language: 'ts',
        code: `import { OpenCode } from "@opencode/sdk";

await using opencode = await OpenCode.create({ plugins: [myPlugin] });

const session = await opencode.sessions.create({
  location: { directory: "/workspace/acme-app" },
});

await opencode.session.prompt({
  sessionID: session.id,
  text: "List the failing tests.",
});`,
        caption: '`opencode.plugin(plugin)` registers plugins later. Call `opencode.close()` if not using `await using`.',
      },
      {
        type: 'prose',
        title: 'HTTP API and `opencode api`',
        body: 'The server exposes an OpenAPI-described HTTP API under `/api/*` (published at `/openapi.json`). Responses are generally wrapped in `{ data: ... }`; errors use structured objects. Session prompt/command endpoints return once the input is queued — they do not wait for the agent to finish. Wait on the execution endpoint or subscribe to events.',
      },
      {
        type: 'terminal',
        id: 'lab-api',
        title: 'Lab: Query the API',
        xp: 25,
        brief: 'Fetch server info, then list sessions through the `opencode api` CLI.',
        placeholder: 'opencode api ...',
        hints: [
          'Try `opencode api get /api/info`.',
          'Then run `opencode api get /api/session`.',
        ],
        matchers: [
          {
            pattern: '^opencode\\s+api\\s+(get|GET)\\s+/api/info$',
            flags: 'i',
            response: ['{ "data": { "name": "opencode", "version": "2.x", "healthy": true } }'],
          },
          {
            pattern: '^opencode\\s+api\\s+(get|GET)\\s+/api/session(\\?.*)?$',
            flags: 'i',
            response: [
              '{ "data": [ { "id": "ses_4f2a1c", "title": "Explain this repository" } ], "cursor": { "next": null } }',
            ],
          },
        ],
        successMessage: 'API queried successfully!',
      },
      {
        type: 'list',
        title: 'API tips from the CLI',
        items: [
          '`opencode api` accepts a method + path or an OpenAPI operation ID, with `--data`, `--header`, and `--param key=value`.',
          '`opencode serve --hostname 0.0.0.0 --port 4096 --cors https://app.example.com` runs a foreground server.',
          'Authentication uses HTTP Basic with username `opencode` and the server password (`OPENCODE_PASSWORD` for `serve`; generated on first service start).',
          '`opencode acp` speaks the Agent Client Protocol over stdio for editor integrations.',
          'Plugins can call `opencode.rpc` / `client.rpc(Contract)` for typed, plugin-defined RPC in addition to built-in routes.',
        ],
      },
    ],
    quiz: [
      {
        id: 'api-1',
        prompt: 'What does `@opencode/sdk` do differently from `@opencode/client`?',
        options: [
          'It only works in the browser',
          'It embeds OpenCode in-process without an HTTP listener',
          'It replaces the CLI',
          'It can only create sessions, not prompts',
        ],
        correctIndex: 1,
        explanation:
          '`@opencode/sdk` is an embedded host that routes through an in-memory router; `@opencode/client` talks to an HTTP server/base URL.',
      },
      {
        id: 'api-2',
        prompt: 'After `POST /api/session/<id>/prompt` returns, has the agent finished?',
        options: [
          'Yes, the response contains the final answer',
          'No — the request is queued; wait on execution or subscribe to events',
          'Only if you pass `--wait`',
          'It depends on the model',
        ],
        correctIndex: 1,
        explanation:
          'Prompt and command endpoints enqueue and return before completion. Use execution wait endpoints or session events to know when work finishes.',
      },
      {
        id: 'api-3',
        prompt: 'Which statement about `client.event.subscribe()` is true?',
        options: [
          'It replays missed events after reconnect',
          'It is live-only with no replay or reconnect',
          'It only receives errors',
          'It requires a separate WebSocket server',
        ],
        correctIndex: 1,
        explanation:
          'Client event streams are live-only. Subscribe and keep the connection alive; reconnection is up to your application.',
      },
    ],
    sources: [
      { label: 'Client', url: 'https://opencode.ai/docs/build/client/' },
      { label: 'SDK', url: 'https://opencode.ai/docs/build/sdk/' },
      { label: 'HTTP API', url: 'https://opencode.ai/docs/build/api/' },
      { label: 'CLI commands', url: 'https://opencode.ai/docs/cli/commands/' },
    ],
  },
];
