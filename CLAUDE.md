# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this product is

**Shakil Screen Recoder** (app name spelled "Recoder" — match `UI/Shakil Screen Recoder Interface.png`) — an original, offline-first **Windows desktop screen recorder** targeting *functional* (not visual) feature parity with a specific verified SurFlex Screen Recorder release. Stack: **Electron + React + JavaScript**, with capture/encoding done through **Electron's `desktopCapturer`/`getUserMedia` + `MediaRecorder`** — *not* a native addon (see `docs/native-capture-decision.md`) — plus an *optional* native **C++/WASAPI** helper process for per-output-device system audio (built) and native webcam work still upcoming; **FFmpeg/FFprobe** for media, **better-sqlite3** for metadata/settings.

## Status & authoritative docs

Active development. Milestones 0–5 (reference audit, foundation, core screen recording, audio, webcam, screenshot & media library) are **complete & verified** against real output. M5 added real screenshot capture, the unified recordings+screenshots library (filter/search/sort, rename, protective delete, missing-file flagging, in-app player) and recovery of interrupted recordings — all exercised by self-tests on a Windows host. **Milestone 6 (processing, settings, hardware encoding) and Milestone 7 engineering (hardening) are done; Milestone 7 itself is not complete and release is blocked by the open items in `docs/release-checklist.md`.** UI behavior must be tested through the real pages (`SHAKIL_SELFTEST_MODE=robust`): engine-level self-tests once missed two crashed pages. Note: FFmpeg/FFprobe are not committed; drop a build under `resources/ffmpeg/` (git-ignored) and run `npm install` (compiles better-sqlite3 for Electron's ABI) to run the app or the media self-tests. **Read `Detail/implemention.md` first** — it is the phased checkbox plan and the source of truth for order of work (mark `- [ ]` → `- [x]` as tasks finish). Other authoritative docs:

- `Detail/surflex_functional_feature_parity_master_specification.md` — full product spec and rules of engagement.
- `docs/feature-inventory.md` (79 feature IDs), `docs/reference-test-matrix.md`, `docs/reference-version.md` — the reference audit. SurFlex is **not installed**; most features are evidence-based ("partially verified") or `UNVERIFIED_REFERENCE`.
- `IMPLEMENTATION_STATUS.md` — per-feature status; keep current.
- Decision records: `docs/native-capture-decision.md` (why capture/audio use Electron over a native addon, and the native WASAPI audio path), `docs/av-sync-measurements.md`, `docs/release-checklist.md`.

## Commands

```bash
npm install            # also compiles better-sqlite3 for Electron's ABI (Windows + C++ build tools)
npm run dev            # electron-vite dev server + Electron (Windows only — launches a GUI)
npm run build          # bundle main/preload/renderer
npm run build:win      # build + electron-builder NSIS installer (Windows only)
npm run lint           # ESLint flat config
npm run format         # Prettier
```

Tests under `tests/unit/`, `tests/integration/`, and the media validators in `tests/media/` are plain Node `.mjs` scripts (no runner yet); run one directly. The pure-logic ones (migrations, settings, naming, ffmpeg/wasapi args, disk space, probe parse, recording clock/states, meters, build options, format time, finalize pipeline) run in WSL via `node.exe`:

```bash
"/mnt/c/Program Files/nodejs/node.exe" tests/unit/migrations.test.mjs
"/mnt/c/Program Files/nodejs/node.exe" tests/unit/recordingStates.test.mjs
```

The main-process self-tests in `src/main/selftest/` and `tests/media/` validators exercise real capture/audio/camera/FFprobe and must run on a **Windows host** (launchable from WSL via the Windows `electron.exe`). They are the project's real-output acceptance gate — "builds" is never proof.

**Self-test run recipe** (after `npm run build`):

```bash
# One-time: npm install leaves node_modules/electron/dist empty — fetch the binary:
"/mnt/c/Program Files/nodejs/node.exe" node_modules/electron/install.js
# Then, per mode (env vars must be listed in WSLENV to cross into Windows):
env WSLENV="SHAKIL_SELFTEST:SHAKIL_SELFTEST_MODE" \
  SHAKIL_SELFTEST=1 SHAKIL_SELFTEST_MODE=<mode> \
  node_modules/electron/dist/electron.exe .
```

Each run prints a `SELFTEST PASS|FAIL …` line and exits 0/1. `SHAKIL_SELFTEST_MODE` values: capture (`fullscreen`/`display`/`window`/`region`); audio (`audiodevices`, `systemaudio`, `mic`, `micmuted`, `mictoggle`, `micdrop`, `mixed`, `audioonly`, `audioquality`, `meter`); camera (`webcam`, `screenwebcam`, `camdrop`); M5 (`screenshot`, `library`, `recover`). `SHAKIL_SELFTEST_SECONDS=<n>` overrides duration (A/V-drift tests). FFmpeg/FFprobe resolve from `resources/ffmpeg/` or the `SHAKIL_FFMPEG`/`SHAKIL_FFPROBE` env overrides (add `/p` in `WSLENV` for those). `tests/media/validateRecording.mjs` / `validateAudio.mjs` re-validate a produced file independently and run under Windows `node.exe`, so pass them `C:/…` paths, not `/mnt/c/…`.

**`npm run lint` currently cannot run** — a pinned-version conflict (`eslint-plugin-react@7.37.5` vs ESLint 10) crashes the plugin on the flat config. Rely on `npm run build` (Vite parses/transforms every module, JSX included) + `node.exe --check` + the unit tests until the plugin is upgraded.

### WSL / Windows reality (important)

This repo is developed under WSL2, but `node` on PATH is **Windows `node.exe`** at `/mnt/c/Program Files/nodejs/node.exe` (bare `node` fails; `npm` works). To run or syntax-check JS here, call that binary directly, e.g. `"/mnt/c/Program Files/nodejs/node.exe" --check <file>` or `… tests/unit/x.test.mjs`. **Electron's GUI cannot launch in WSL**, and **better-sqlite3 / native capture cannot run here** — so `npm run dev`, the installer, and any DB round-trip must be verified on a real Windows host. Unit tests that avoid electron/native deps (the migration runner, the settings merge) *do* run here via `node.exe`; prefer writing logic that way so it is testable.

## Architecture

electron-vite bundles three targets. Because `package.json` has `"type": "module"` + Electron 45, **every source file is ESM** — note the extension is plain `.js` (e.g. `src/main/main.js`, `src/preload/preload.js`), not `.mjs`: use `import.meta.url` / `fileURLToPath`, never `__dirname`. The preload is built as CommonJS (`out/preload/index.cjs`) so windows run with `sandbox: true`; `contextIsolation: true`, `nodeIntegration: false`, the narrow preload and a build-time CSP are the enforced security controls. electron-vite 6 **auto-externalizes `dependencies`** (better-sqlite3, zod) — do not add `externalizeDepsPlugin`.

- **`src/main/`** — lifecycle (`main.js`), window factories + security baseline (`windows/`: `mainWindow`, `controlPanel`, `regionOverlay`; `security/navigation.js`, `security/permissions.js`), IPC (`ipc/`), services (`services/`: `recording/`, `ffmpeg/`, `audio/`, `capture/`, `camera/`, `settingsService.js`, `hotkeys.js`), SQLite (`database/`), and real-hardware self-tests (`selftest/`). Long-running work stays here, never in the renderer.
- **`src/preload/preload.js`** — the ONLY renderer bridge: a frozen `window.shakil` API over `ipcRenderer.invoke`. Never expose `ipcRenderer`, `require`, or Node globals.
- **`src/renderer/src/`** — React UI, including the capture engine (`features/recording/`). State in Zustand (`store/`: `uiStore` = `route` + `theme`, `recordingStore` mirrors the main-process session state + the user's pre-start selection, `audioStore` = device/level state). Navigation is a data-driven registry (`app/routes.jsx` + `app/homeCards.js`) resolving a route id to a page — no router dep. Styling is a CSS design-token system (`styles/theme.css` light/dark vars under `[data-theme]`); components read only the vars.
- **`src/shared/`** — code shared by main + preload: `constants/` (channel ids, default settings) and `schemas/` (zod IPC contracts).
- **`src/native/`** — Screen capture is deliberately *not* native (decided N/A for M2 — `docs/native-capture-decision.md`). The one built native piece is `audio/wasapi_loopback.cpp`, an **optional** MSVC helper **process** for per-output-endpoint system audio (Chromium's default-mix loopback is the fallback when it is absent); it outputs to `resources/native/` (git-ignored) and is invoked via argument arrays by `services/audio/wasapiHelper.js`. `capture/` and `webcam/` are reserved. Any future native code is a separate helper process, never an in-process addon, so a native crash can't kill Electron. Raw/decoded video frames must NEVER cross React state or per-frame JSON IPC (only *encoded* `MediaRecorder` chunks are streamed to main).

### IPC contract pattern (versioned + validated both ways)

Every channel is validated on request *and* response. Adding a channel touches four places, in order:

1. `src/shared/constants/ipcChannels.js` — add a version-prefixed id (`v1:domain:action`).
2. `src/shared/schemas/ipcContracts.js` — add `{ request, response }` zod schemas under that id.
3. `src/main/ipc/handlers.js` — add the handler (receives an already-validated request; delegates to a service). Recording-domain channels live in `src/main/ipc/recordingHandlers.js`.
4. `src/preload/preload.js` — expose a method on `window.shakil` that `invoke`s the channel.

`src/main/ipc/registerIpc.js` wires every handler and runs `parseOrThrow` (from `validate.js`) against both schemas; a mismatch raises a structured `IpcValidationError`. Handlers hold no logic — real work lives in `src/main/services/`.

### Database pattern

`database/connection.js` opens one better-sqlite3 handle under `app.getPath('userData')` (WAL, `foreign_keys=ON`). `database/migrations/index.js` is a `user_version`-gated runner — add a new `NNN_name.js` exporting `{ version, up(db) }` and push it into the `MIGRATIONS` array; re-running is idempotent. Data access goes through `database/repositories/*` using parameterised prepared statements and `db.transaction` for bulk writes. Never put user data in the install folder.

### Recording model (built — M2–M5)

The split: **capture + encode run in the renderer** (`features/recording/captureEngine.js` builds the stream via `videoPipeline`/`audioMixer` and records with `MediaRecorder` — encoded chunks only), while the **main process owns orchestration**. `services/recording/manager.js` is the single state-machine authority; `chunkSink.js` streams encoded chunks to a temp file with backpressure; `finalize.js` remuxes with FFmpeg and FFprobe-verifies before inserting the library row. The state machine (`idle → preparing → countdown → recording → paused → stopping → finalizing → completed`, plus `failed`, `recoverable`) is defined in `src/shared/constants/recordingStates.js` (`canTransition`); invalid transitions are rejected. A recording is NOT reported successful until the file is finalized and FFprobe-verified (streams, duration, resolution, fps; decodes to completion). See spec §6. An interrupted session leaves its partial temp `.webm` + `.json` sidecar; `services/recording/recovery.js` (with `manager.abandon`) lets the Library recover it through the same finalize+verify gate or discard it — the live use of the `recoverable` state.

## Coding standards (apply to every file written or updated)

- **File-top docstring** (~50 words max) stating the file's objective. It is the *only* prose allowed.
- **No inline comments** — keep code self-documenting.
- **~100 lines per file** — decompose into focused modules rather than exceeding it (reinforces layer separation). Split CSS the same way (see `styles/shell.css` + `styles/topbar.css`).
- **Context7 before any library use** — fetch current docs/versions via the Context7 MCP before writing code against a library or stating a fact about it. Pin exact dependency versions (verify latest with `npm view <pkg> version`).
- **Optimized, senior-level code** with established design patterns.

Pinned stack: Electron 45.8.0 · electron-vite 6.0.0 · Vite 8.4.4 · React 19.3.1 · zustand 5.1.0 · zod 4.6.7 · better-sqlite3 13.2.0 · lucide-react 1.93.0 · ESLint 10.17.0 · Prettier 3.10.3.

## Non-negotiable rules (spec §13 / §1)

- **No fakes, ever** — no fake device lists, timers, or progress; no placeholder/dead controls in a release build. Never substitute a mockup for real functionality. Placeholder pages must clearly badge themselves "not implemented" (see `PlaceholderPage.jsx`).
- **Verification gates completion** — a feature is `VERIFIED` only when its acceptance test passes against real output; building/launching is not proof. Be honest in the plan about what was statically checked vs. run.
- **Research before parity** — no feature counts as parity without recorded evidence in `docs/feature-inventory.md`; don't invent reference features. Only `VERIFIED` counts; never claim 100% parity while anything is incomplete/untested.
- **Offline-first** — core workflows work with networking off. No login, cloud, activation, or mandatory telemetry; any update check is optional and disableable.
- **Protect user data** — never delete/overwrite recordings without explicit user action; conversion/export never deletes sources; upgrade/uninstall preserves recordings.
- **Safe process invocation** — FFmpeg/FFprobe via argument arrays, never shell strings from user input; validate args/paths; terminate child processes cleanly.
- The authoritative UI design is `UI/Shakil Screen Recoder Interface.png` — the renderer follows it (sidebar: Home · Library · Tools · Settings · About; recording modes are Home-page cards).
