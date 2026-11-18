# Portable launch and viewing

Requires Node.js 22.16+ (tested on 24.15), npm and a Chromium runtime for SVG validation. First-time dependency setup needs network access unless dependencies/browser cache are already provisioned.

From the extracted skill folder:
1. npm ci --prefix assets/studio
2. node assets/studio/node_modules/playwright/cli.js install chromium
3. node scripts/launch.cjs --template=reminder --browser=edge

Options: --template=canvas|reminder, --browser=none|default|edge|chrome|vscode, --port=0, --workspace=/absolute/path/to/workspace.sqlite. With no workspace argument the launcher makes an independent working copy of the selected SQLite seed. An explicit workspace is edited in place. Never select a template seed as a writable working file.

Keep the launcher running. It prints the localhost URL and workspace path. Ctrl+C closes the application. Browser modes use the same HTTP renderer and database; they do not create separate truth stores. Save SQLite exports the current working file. Avoid starting two servers against the same working file.

Edge/Chrome: the launcher locates standard installed browser paths on Windows, or common browser executables on Linux/macOS. If missing, use --browser=none and open the printed URL manually.
VS Code: --browser=vscode prints the URL for opening in VS Code's integrated browser when available. This is not a shipped VS Code extension and has not been UI-qualified in this release. The older Simple Browser iframe is unsupported: the service deliberately sends frame-ancestors 'none'. Use Edge or Chrome if the embedded viewer refuses to load. Do not open raw HTML files; the service supplies SQLite and mutation APIs.

Optional intelligence: the current bridge adapter expects the existing localhost:8766 service; inspect assets/studio/llm.cjs and /api/bridge. Credentials remain in the environment/provider, not templates or ZIP. Research requires separately installed g_query and its signed-in browser setup. The room story and SVG editing shell work without those optional providers; unavailable model/research operations must be reported honestly.

Prototype scope: one sandbox instance per file, Canvas and Reminder seeds, two-room deterministic story, linked SVG editor, scoped chat through the existing bridge, reviewed grouping and source pins. Multiple-sandbox compositions, arbitrary template editor, voice, co-editing, real JEV/oracle, native CAD adapters and general script execution remain planned. Review the included audit before claiming broader capabilities.
