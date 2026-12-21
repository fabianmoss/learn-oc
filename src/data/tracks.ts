import type { Track } from '../types';

export const TRACKS: Track[] = [
  {
    id: 'first-boot',
    title: 'First Boot',
    description: 'Install OpenCode, tour the CLI/TUI, write config, and connect a model.',
    emoji: '🚀',
    color: '#22d3ee',
  },
  {
    id: 'daily-driver',
    title: 'Daily Driver',
    description: 'Sessions, tools, permissions, snapshots, compaction, and warming.',
    emoji: '🛠️',
    color: '#a78bfa',
  },
  {
    id: 'make-it-yours',
    title: 'Make It Yours',
    description: 'Instructions, agents, commands, skills, MCP, references, and themes.',
    emoji: '🎨',
    color: '#f472b6',
  },
  {
    id: 'operate-scale',
    title: 'Operate & Scale',
    description: 'Troubleshooting, V1 migration, the Console, and enterprise policies.',
    emoji: '🛡️',
    color: '#34d399',
  },
  {
    id: 'build-on-opencode',
    title: 'Build on OpenCode',
    description: 'Plugins, TUI/GUI extensions, RPC, client, SDK, and HTTP API.',
    emoji: '🧩',
    color: '#fbbf24',
  },
];
