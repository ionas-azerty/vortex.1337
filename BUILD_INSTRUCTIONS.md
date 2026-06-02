Vortex — Build & Run Instructions

Quick dev run (frontend):

1. Install dependencies

```bash
npm install
```

2. Run the Vite dev server (hot reload):

```bash
npm run dev
```

Tauri desktop dev (dev mode):

```bash
npm run tauri
```

Build production web assets:

```bash
npm run build
```

Build desktop application (native build):

```bash
# produces native builds per host platform
npm run tauri:build
```

Notes on producing a Windows .exe:

- Building a Windows .exe from Linux typically requires cross-compilation. The simplest approaches:
  - Build on Windows (recommended): clone the repo on a Windows machine, install Rust and Tauri prerequisites, then run `npm run tauri:build` to produce a Windows installer/exe.
  - Use a CI runner (GitHub Actions) that targets `windows-latest` to run `npm ci` and `npm run tauri:build` and attach the produced artifact.

Tauri prerequisites:
- Rust toolchain (stable)
- For Windows builds on Windows: Visual Studio build tools
- See Tauri docs: https://tauri.app/v1/guides/getting-started/prerequisites

Local history storage:
- Scan history is stored in browser localStorage under `vortex_scan_history_v1` when using the demo.

If you'd like, I can:
- Add a history UI page to inspect saved scans
- Add simple sound effects and typing animation for logs
- Create a GitHub Actions workflow to produce a Windows .exe automatically
