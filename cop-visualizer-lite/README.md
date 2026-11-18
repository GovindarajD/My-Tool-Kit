# COP Visualizer Lite

A distributable **local prototype**: an agent skill, a Node.js service, and portable SQLite workspaces with interactive SVG.

Version **0.6.1** · SQLite schema **6** · [Readiness audit](references/audit.md)

## Start

Requires Node.js **22.16+**, npm, and Playwright Chromium (tested on Windows with Node 24.15.0). Internet access is needed for first-time dependency/browser installation.

From this folder:

~~~powershell
npm ci --prefix assets/studio
node assets/studio/node_modules/playwright/cli.js install chromium
node scripts/launch.cjs --template=canvas --browser=edge
~~~

For the two-room reminder story:

~~~powershell
node scripts/launch.cjs --template=reminder --browser=chrome
~~~

The launcher prints the URL and working SQLite path. Keep it running; Ctrl+C stops it. Use --browser=none to open the URL yourself, or --port=52470 to choose a port. Every default launch copies the seed and creates fresh workspace/sandbox identities.

Resume your own file:

~~~powershell
node scripts/launch.cjs --workspace="C:/Projects/my-design.sqlite" --browser=edge
~~~

That file is edited in place. Never run two service instances on the same file. **Save SQLite** downloads a consistent snapshot containing accepted SVG, source assets, history, conversations, and workflow records.

## Give it to an agent

Extract dist/cop-visualizer-lite-0.6.1.zip. Point the agent to the extracted cop-visualizer-lite/SKILL.md, or install the entire extracted folder into its supported skills directory. Keep assets, scripts, and references with it.

Ask: “Use cop-visualizer-lite to open a Canvas workspace and help me develop this design. Render it in Chrome.” The agent needs local process/filesystem and HTTP access. Browser automation is optional for API work. Loading instructions alone does not install Node, Chromium, or a model provider.

At runtime, /api/brainstorm/capabilities links to /skill/SKILL.md. Read /api/state for the session, then the [agent API](references/api.md) or [room API](references/workflow.md). Human and agent changes share validation, version checks and recorded events. Skill loading does not authorize unrelated external actions.

## Included

- Independent SVG import, explorer and document views.
- Scoped conversation with reviewed SVG proposals, document history and undo/redo.
- Conversation-driven brainstorming records and an external-agent work queue.
- Raised SVG cards, drag/drop holders and Explore → Consolidate story.
- SQLite seeds for Canvas and Reminder; schema migrations and source lineage.
- Edge/Chrome launch options. VS Code integrated-browser instructions are available but unqualified; iframe-based Simple Browser is unsupported.

The framework is generic; reminder content is illustrative seed data. SVG owns accepted visual content; linked SQLite records own workflow state and provenance. Native engineering files remain authoritative for their engineering meaning.

## Optional AI and research

Built-in chat expects the compatible bridge at http://127.0.0.1:8766/v1/chat/completions, model copilot. The bridge is a **separate service**, not included here; configure its provider before using AI. The repository's vscode-llm-bridge is a sibling project. Research additionally needs Python and g_query with the user's signed-in browser configuration. No keys, profiles, user conversations or model weights are shipped.

The service API and templates operate without those optional services. A missing provider produces a failure message; it does not silently substitute another provider. API tests use controlled mock model/research responses; live provider compatibility is not certified by this package.

## Boundaries

This release is for a trusted single local user and cooperating agents. It binds to 127.0.0.1 and rejects foreign Host/Origin and cross-site fetch requests. It is not a remotely hosted, multi-user authorization service or a security isolation boundary for arbitrary executable code.

One sandbox instance per working file. Multi-sandbox composition management, generic script executors, voice/co-editing, JEV/oracle integration, native CAD adapters, and full wiki authoring are deferred. Room cards have event history but no room undo UI; SVG document undo/redo is available. Twelve-card layout is qualified; unlimited crowded holders are not.

## Files

| Path | Purpose |
| --- | --- |
| SKILL.md | Agent entry point |
| scripts/launch.cjs | Copy a seed or open a workspace and launch a viewer |
| scripts/smoke.cjs | Verify isolated copies and seed preservation |
| scripts/package.py | Build and verify the portable ZIP (maintainer, Python 3) |
| assets/studio/ | Local service, browser UI, migrations, lockfile, tests |
| assets/templates/ | Synthetic Canvas and Reminder SQLite seeds |
| references/ | Launch instructions, APIs, consolidated audit |
| evidence/ | Sanitized audit results and render sample |
| workspaces/ | Generated local work; excluded from Git and release ZIP |
| dist/ | Portable release ZIP and checksum |

## Verify

~~~powershell
npm test --prefix assets/studio
node scripts/smoke.cjs
node assets/studio/test-viewers.cjs
python scripts/package.py
~~~

The viewer check requires installed Edge and Chrome. Tests create scratch workspaces; they do not touch your working files. Review [third-party notices](THIRD_PARTY_NOTICES.md).
