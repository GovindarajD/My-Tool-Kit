# Third-party dependencies

The service installs Playwright and playwright-core 1.58.2 (Microsoft, Apache-2.0) from npm using the committed lockfile. Their distributions include LICENSE and NOTICE files; preserve those if redistributing installed dependencies. The lockfile also includes optional macOS fsevents 2.3.2 (MIT).

Chromium is downloaded separately by Playwright and carries its own upstream notices and licenses. Node.js is a separately installed runtime. Neither executable nor node_modules is included in the portable ZIP.

Optional vscode-llm-bridge, g_query, Python and configured model providers are separate installations with their own terms. No reference-image artwork or COP blueprint ZIP is included.

This notice records dependency provenance; it does not assign a new license to the repository owner's original source.
