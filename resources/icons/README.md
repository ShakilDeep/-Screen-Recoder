# Application icons

electron-builder uses this folder as its `buildResources` directory
(`electron-builder.yml` → `directories.buildResources`).

Drop the Windows application icon here as:

- `icon.ico` — at least **256×256**, multi-resolution preferred.

electron-builder discovers it automatically and uses it for the app
executable, the NSIS installer, and the uninstaller. When no `icon.ico`
is present the build still succeeds using Electron's default icon.
