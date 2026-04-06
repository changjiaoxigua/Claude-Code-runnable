# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install       # Install dependencies (requires Bun ≥ 1.3.5, Node.js ≥ 24)
bun run dev       # Start the CLI interactively
bun run version   # Verify the CLI boots and prints its version
```

No `lint` or `test` scripts are configured. Validation is manual: boot with `bun run dev`, run `bun run version`, and exercise the specific path you changed.

## Architecture

This is a restored TypeScript CLI (reconstructed from `@anthropic-ai/claude-code` npm source maps). Entry points flow: `src/dev-entry.ts` → `src/entrypoints/cli.tsx` → `src/main.tsx`.

**Core execution path:**

- `src/main.tsx` (~804KB) — main REPL loop; initializes settings, tools, commands, model selection, and launches the interactive session
- `src/QueryEngine.ts` — processes messages, manages conversation state, permission checks, and tool execution
- `src/query.ts` — builds system prompts and calls the Anthropic API

**Key subsystems:**

- **Commands** (`src/commands.ts` + `src/commands/`) — 87 slash commands; feature-gated commands use `feature()` compile-time flags and are conditionally `require()`d at runtime
- **Tools** (`src/tools.ts` + `src/tools/`) — 53 tools (BashTool, FileEditTool, AgentTool, MCPTool, etc.); each tool directory is self-contained
- **UI** (`src/components/`) — 148 terminal components built with React + [Ink](https://github.com/vadimdemedes/ink) (render-to-terminal)
- **Hooks** (`src/hooks/`) — 87 custom React hooks for UI state; `useCanUseTool.tsx` handles permission logic
- **Services** (`src/services/`) — API client, MCP server management, GrowthBook feature flags, OAuth flows, memory consolidation
- **Context** (`src/context.ts`) — builds and memoizes `getSystemContext()` (git status) and `getUserContext()` (CLAUDE.md discovery) per session

**Feature gating (three layers):**

1. **Compile-time** (`feature('FLAG')` from `bun:bundle`) — ~50 flags; gated modules are tree-shaken out of external builds. Key flags: `BUDDY`, `KAIROS`, `COORDINATOR_MODE`, `BRIDGE_MODE`, `VOICE_MODE`, `ULTRAPLAN`, `PROACTIVE`, `DAEMON`
2. **User type** (`USER_TYPE === 'ant'` vs `'external'`) — Anthropic-internal users get ~200+ additional code paths and 20-min GrowthBook refresh; external users get 6-hr refresh
3. **GrowthBook remote** (A/B flags like `tengu_kairos`, `tengu_ultraplan_model`) — runtime overrides without rebuild

**Notable feature areas (all behind flags):**

- `src/buddy/` — virtual pet system (BUDDY flag)
- `src/assistant/` + `src/proactive/` + `src/services/autoDream/` — persistent cross-session assistant with memory consolidation (KAIROS flag)
- `src/coordinator/` — multi-agent orchestration with coordinator/worker subprocess architecture (COORDINATOR_MODE flag)
- `src/bridge/` — WebSocket bridge between local CLI and claude.ai web UI (BRIDGE_MODE flag)
- `src/commands/ultraplan.tsx` — cloud-based deep planning via remote CCR session (ULTRAPLAN flag; internal-only)

**State persistence:** `~/.claude/` stores settings, tasks, logs, and session state. `src/bootstrap/state.js` is the singleton for in-process state.

## Coding Conventions

- TypeScript-first, ESM imports, `react-jsx` JSX transform
- Omit semicolons, use single quotes — match the surrounding file exactly
- camelCase for variables/functions, PascalCase for components/classes, kebab-case for command folders
- Do not reorder imports in files that warn against it
- This is a restored codebase — prefer minimal, auditable changes and document any workaround added due to restoration fallbacks or shims

## Restoration Notes

~1,987 TypeScript files reconstructed from source maps. `src/dev-entry.ts` reports any missing relative imports at startup. `vendor/` and `shims/` provide compatibility for native modules (`color-diff-napi`, `modifiers-napi`, `url-handler-napi`, etc.).

## 沟通偏好

- 回复都用中文
- 先给方案再写代码
- 改动超过20行要先确认
