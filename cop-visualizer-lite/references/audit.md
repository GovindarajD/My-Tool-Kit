# COP Visualizer Lite distribution audit

**Date:** 2026-11-18 · **Auditor:** Codex · **Lifecycle:** local prototype distribution, version 0.6.1  
**Verdict: PASS WITH FINDINGS**

Ready to distribute the skill and local service for the documented single-user prototype. This is not a production, multi-user, unrestricted execution or all-platform qualification. The full multi-room/multi-sandbox vision remains partially implemented.

## 1. Scope and method

In scope: the standalone cop-visualizer-lite folder, agent entry point and HTTP discovery, dependency setup, launcher, Canvas/Reminder SQLite seeds, SVG import/edit/history, cards and two-room workflow, brainstorming contract, localhost request boundary, release archive and documentation.

Out of scope: live model-provider availability/quality, live Google research/sign-in, native CAD adapters, arbitrary script execution, voice/co-editing, JEV/oracle, multi-sandbox manager, large-board performance, macOS/Linux execution and VS Code UI qualification.

Reviewed from an adversarial stance against the previous distributable. Ran a clean npm install, dependency audit, executable integration tests, independent launcher copies, browser channel checks, source/path/secret-pattern scans, seed integrity checks, skill validation, and archive extraction/manifest checks. Evidence: [machine-readable results](../evidence/audit-results.json); screenshot [Chrome render](../evidence/cards-chrome.png).

## 2. Checklist

| Area | Status | Evidence |
| --- | --- | --- |
| Clean dependency install | PASS | npm ci from copied folder; 2 packages added; locked Playwright 1.58.2 |
| Dependency audit | PASS | npm audit: 0 known vulnerabilities at audit time; not a comprehensive security guarantee |
| Build/import/syntax | PASS | All shipped JS/CJS checked with node --check; Python parsed; service launches using local dependencies |
| Workflow story | PASS | 6 check groups: scaffold, keyboard actions, linked editor, handoff/merge lineage, stale rejection, export/open |
| SQLite portability | PASS | 9 checks: independent imports, unsafe/stale rejection, integrity, file switching, context invalidation, rejected corrupt file |
| Interactive lab | PASS | 9 check groups: 12 cards, expand, preview, center-based drop/count, keyboard action, reload, cancel, invalid/stale rejection, export/open |
| Brainstorming contract | PASS | 12 checks: conversation-driven board, human question/decision, proposal/apply, draft, narrow view, agent boundaries, loop stopping and persistence; model/research mocked |
| Visual restyle | PASS | Card records unchanged; dragging Idea 12 changes its destination and retains all 12 cards |
| Local request and scoped edits | PASS | 4 groups: Host/Origin/cross-site/session rejection; served skill references; mocked scoped proposal/apply/undo/redo; seed privacy/integrity |
| Launcher isolation | PASS | 5 checks: independent copies, distinct identities, intact references, working mutation, immutable seed |
| Browser rendering | PASS | Installed Edge and Chrome: 12 cards render, keyboard detail opens, screenshots captured; Chrome screenshot inspected |
| Skill structure | PASS | quick_validate.py: Skill is valid |
| No local project dependencies | PASS | Service scan found no C: paths, MyWorkspace, phase_b or TODO/FIXME; browser-runtime resolves local Playwright |
| Secrets and user data exclusion | PASS | Common-token pattern scan clean; both seeds have zero conversations/messages/accepted commands; runtime files, node_modules and user work excluded |
| Source notices | PASS | Runtime dependencies declared in lockfile and THIRD_PARTY_NOTICES.md; no reference artwork or blueprint copied |
| Code readability/static typing | PARTIAL | Dense existing JS remains; no TypeScript or linter configuration. Syntax and behavioral checks used |
| Documentation/commands | PASS | README install and test paths executed; API discovery and linked references served; names/versions aligned |
| Template/artifact relationship | PASS | SQLite schema 6; SVG visual truth, structured workflow records, immutable seed copies; no imported executable scripts |
| ZIP portability | PASS | Reproducible packaging script, per-file SHA-256 manifest, CRC/hash checks and extracted-package launcher smoke |
| Deferred scope | PASS | Explicit boundaries in README, skill and this report; no live-provider or VS Code certification |
| Comprehensive security review | N/A | Bounded local-service checks only; same-machine processes are trusted |

The suites are grouped checks, not a coverage percentage. No claim of independent engineering validation is attached to the reminder concept.

## 3. Findings and closure

| ID | Severity | Finding and evidence | Action / status |
| --- | --- | --- | --- |
| D1 | Major | Prior server accepted arbitrary Host with no Origin; origin-only filtering did not cover DNS rebinding. studio-server.cjs request boundary | Fixed: exact bound Host and cross-site fetch rejection; normal local HTTP clients still work. Negative probes pass |
| D2 | Major | Previous portable guide suggested VS Code Simple Browser despite CSP frame-ancestors 'none' | Fixed documentation: iframe viewer unsupported; integrated browser unqualified, Edge/Chrome qualified |
| D3 | Minor | Skill discovery served only an old named entry point; linked references were not available via HTTP, and built-in skill copy could drift | Fixed: one root SKILL.md and references used by both built-in agent and /skill routes; all references checked |
| D4 | Minor | Previous package bundled only the workflow suite although wider regression evidence was cited | Fixed: relevant portable regression suites and targeted distribution checks included; test imports no longer reach into another project |
| D5 | Minor | Old names and missing standalone root README obscured install and optional-provider requirements | Fixed: cop-visualizer-lite 0.6.1, complete launch/agent instructions and notices |
| D6 | Minor | Working room footer still said choose a template | Fixed: selection/drag instruction shown for an existing room |
| D7 | Info | Model bridge/research tested with mocks, not live providers | Documented: independently configured bridge and g_query required; external agent can use HTTP contract |
| D8 | Info | Twelve-card layout, one sandbox, fixed story templates; larger holders/multi-sandbox compositions not qualified | Documented prototype scope; do not market as complete multi-sandbox platform |
| D9 | Info | Room mutations have event history but no room undo UI; document undo/redo is tested | Documented distinction; future room-history work |
| D10 | Info | Windows tested; VS Code, macOS/Linux unqualified; no runtime binaries in ZIP | README/setup explains required Node/npm/Chromium and fallback URL |
| D12 | Minor | SQLite seeds retained WAL mode, creating sidecars during read-only inspection | Fixed: checkpointed synthetic seeds and switched to DELETE journal mode; integrity, clean sidecar state and launcher isolation rechecked |
| D11 | Minor | Existing service source is densely formatted and some failure-startup cleanup paths are not covered | Non-blocking for local prototype; improve readability and startup/port-conflict cleanup before broader release |

## 4. Requirements traceability

| User intent | Implementation | Verification / status |
| --- | --- | --- |
| Distribute skill + service together | SKILL.md, assets/studio, scripts/launch.cjs | Clean install, skill validator, extracted archive smoke |
| Single-file portable workspace | assets/templates; schema/migrations; export/open | File suite, seed integrity and privacy checks |
| Stable IDs, interactive SVG, richer holders | cards-buckets.cjs, workflow.cjs/js/css | Lab/depth suites, Edge/Chrome render |
| Human + agent scoped work | brainstorm.cjs, llm.cjs, SVG APIs and skill | Mocked brainstorming/scoped-edit tests, human gate checks |
| Proposal review and reversible document edits | proposal-review.js, server history | Scoped proposal/apply/undo/redo test |
| Carry ideas and retain provenance | workflow.cjs | Story handoff, merged source pins, originals retained |
| Browser options | launcher, HTTP renderer | Edge/Chrome pass; VS Code instruction only |
| Reusable template hierarchy / many sandboxes | schema/index foundation only | Partial; one instance enforced |
| Native artifacts, voice, executor/JEV, full wiki | Planned concepts | Deferred; no implementation claim |

## 5. Verdict and follow-ups

**PASS WITH FINDINGS for distributing COP Visualizer Lite 0.6.1 as a local prototype.** No open Critical/Major distribution findings remain. Publishing the separate folder and ZIP is within this verdict.

Before calling it production-ready: qualify startup failure cleanup, crowded layouts, multi-user security and lifecycle ownership; perform live provider integration checks; finish the selected workflow/template scope. Keep machine-local workspaces out of the release.
