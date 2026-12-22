# Shakil Screen Recoder

An offline-first **Windows** desktop screen, audio, and webcam recorder. Built with Electron + React + JavaScript, with native Windows capture (C++) and FFmpeg for the media pipeline. Targets functional parity with SurFlex Screen Recorder (see `docs/` and `Detail/`).

> Status: early development. Milestone 0 (reference audit) complete; Milestone 1 (foundation) in progress. Track per-feature status in `IMPLEMENTATION_STATUS.md`.

## Prerequisites

- **OS:** Windows 10 / 11 (64-bit) for building the installer and running native capture. The repo also develops under WSL2, but native Windows capture and the `.exe` build require a real Windows host.
- **Node.js:** 20 LTS or newer (ships npm).
- **Build tools (for native C++ addons, later milestones):** Visual Studio Build Tools with the "Desktop development with C++" workload, and CMake.
- **FFmpeg:** a build is bundled under `resources/ffmpeg/` at packaging time (not committed).

## Setup

```bash
npm install
```

## Common commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the Vite dev server and launch Electron with HMR |
| `npm start` | Preview a production build in Electron |
| `npm run build` | Build main, preload, and renderer bundles (electron-vite) |
| `npm run build:win` | Build, then package a Windows installer with electron-builder |
| `npm run lint` | Lint all sources (ESLint flat config) |
| `npm run lint:fix` | Lint and auto-fix |
| `npm run format` | Format the repo with Prettier |
| `npm run format:check` | Check formatting without writing |

## Project layout

```
src/main/       Electron main process (lifecycle, IPC, services, DB, security)
src/preload/    Narrow contextBridge API (the only renderer bridge)
src/renderer/   React UI (pages, components, store, styles)
src/shared/     Constants and versioned IPC validation schemas
src/native/     C++ addons / helper process (capture, audio, webcam)
tests/          unit · integration · e2e · media
resources/      icons, images, bundled ffmpeg
docs/           reference audit, feature inventory, workflows, test matrix
```

See `CLAUDE.md` for architecture and the mandatory engineering rules, and `Detail/implemention.md` for the full phased task plan.

## Offline guarantee

Core workflows (record, screenshot, encode, play, convert, browse the library, change settings) must work with networking disconnected. No login, cloud, or mandatory telemetry.

## Licensing

Original code and branding. FFmpeg and other third-party components retain their own licenses under `LICENSES/` (audited before release).
