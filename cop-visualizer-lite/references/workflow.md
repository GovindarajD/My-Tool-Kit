# Room API and source-of-truth contract

GET /api/state returns the current workspace session.
GET /api/workflow returns templates, instances, cards, saved room SVG, index and recent events.
POST /api/workflow/action takes session, commandID (unique string), sandbox (instance ID), version (current instance version), action and action-specific fields.

Actions:
- restyle: regenerate the room presentation from current records, preserving card content and logging a new room revision.
- scaffold: template canvas or reminder; only on a file with no sandbox instance.
- room: room Explore or Consolidate.
- move: card exact ID and target new/considering/parked in Explore, Electrical/Mechanical/Control in Consolidate.
- handoff: carries Considering ideas without deleting their origins.
- open: card ID; resolves/creates its independent SVG document and returns documentID. Open /?document=ID for explorer and scoped chat.
- preview: returns SVG, source pins and digest for a consolidation proposal.
- accept: digest from preview; explicit human review or user authorization required. Creates a new concept card/document while preserving sources.

All actions need current context. Refresh after a stale error; do not blindly replay a new decision. Repeated mutation command IDs are checked against their original payload. The first scaffold is protected by the one-instance rule; preview is read-only. Native source correctness is not implied by a visual merge.

SQLite schema 6 adds template_catalog, sandbox_instances, sandbox_cards, sandbox_events and package_index. Saved room SVGs use interaction_screens. Definitions and working records are separated. Operational statuses and their SVG projections update transactionally; linked document creation and lineage updates share the existing SVG import transaction.

Discovery: start at index, filter by kind/id, then fetch specific card/document details. Current index covers rooms/cards and saved status; this prototype has no full-text wiki authoring or dynamic external plugin installation.
