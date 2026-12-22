# Native WASAPI loopback helper (plan 3.2)

A standalone Windows console helper (`wasapi_loopback.exe`) that captures system
audio from a **selected render endpoint** via WASAPI loopback — the per-output
capability Chromium's `audio: 'loopback'` (default-mix only) cannot provide. Run
as a separate helper process (spec §4.1), invoked by `src/main/services/audio/wasapiHelper.js`.

## Usage

```
wasapi_loopback.exe --list                         # JSON [{id,name}] of render endpoints
wasapi_loopback.exe <deviceId|--default> <s> <wav> # capture loopback for <s> seconds to <wav>
```

## Build prerequisites

- Visual Studio 2022 Build Tools (MSVC v143) + Windows 10/11 SDK.

### Direct (what CI/dev used, verified)

```cmd
call "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat"
cl /nologo /EHsc /O2 /W3 wasapi_loopback.cpp /Fe:..\..\..\resources\native\wasapi_loopback.exe ole32.lib
```

### CMake (alternative)

```cmd
cmake -S . -B build -A x64 && cmake --build build --config Release
```

## Output & packaging

The exe is placed in `resources/native/` (git-ignored build artifact). `electron-builder`
bundles `resources/native` → `native` via `extraResources`; the resolver
(`nativeBinaries.js`) finds it there when packaged, or honors `SHAKIL_WASAPI`.

## Recovery / fallback

The helper is optional. If it is absent or fails, the app uses Chromium loopback
(default-output mix) for system audio; `wasapiHelper` returns an empty endpoint
list rather than throwing, so the UI degrades gracefully.
