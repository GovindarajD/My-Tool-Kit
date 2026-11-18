# Studio agent contract v1

All calls use the user-provided loopback studio URL. GET `/api/state` yields `workspace.session`; GET `/api/brainstorm` yields sessions and work. POST bodies include `session` (the workspace runtime token). Reopening a file invalidates old runtime context. All planning data and evidence travel in the SQLite file.

1. POST `/api/brainstorm/claim` `{session,workID}` returns `{token,context,version}`. Token leases last 120 seconds; a new claim is required after expiry.
2. POST `/api/brainstorm/submit` `{session,workID,token,baseVersion,actions:[...]}`. A version conflict requires rereading/claiming, not blind overwrite. Each accepted action is logged. Submit in small batches and inspect the returned context.
3. POST `/api/brainstorm/release` `{session,workID,token}` releases a claim. POST `/api/brainstorm/cancel` is the human cancellation path.

Actions:

```json
{"type":"add-idea","title":"…","description":"…","assumptions":"…","method":"brainwriting","theme":"…"}
{"type":"research-query","question":"…"}
{"type":"record-finding","question":"…","answer":"…","citations":[{"url":"https://…","title":"…"}],"limitations":"…","status":"partial"}
{"type":"score-idea","ideaID":"exact-id","scores":[3,4,2,3],"rationale":"evidence and uncertainty"}
{"type":"recommend-idea","ideaID":"exact-id","rationale":"…"}
{"type":"add-task","ideaID":"exact-selected-id","action":"…","owner":"…","criterion":"…"}
{"type":"request-human","question":"…","choices":["…","…"]}
{"type":"propose-svg","ideaID":"exact-selected-id","name":"concept.svg","svg":"<svg …>…</svg>"}
{"type":"finish-turn","summary":"…"}
```

Direct selection, arbitrary code, SQL and accepted-artwork mutation are not agent actions. The agent can manage phase, framing and supporting notes. Selection is a proposed human decision, confirmed in conversation. The human may update phase, select an idea with rationale, answer questions and Apply a qualified proposal. An agent can then continue from recorded state. Creation proposals use the existing Before/After review; their Before is an empty document. `work.status=awaiting-review` is not a committed SVG.

External research may use g-query/deep-research skills independently, but must record actual findings, citations and limitations. `record-finding` is labeled agent-supplied evidence, not a fabricated g-query tool result. `research-query` invokes the actual serialized headed g-query worker and records its own provenance and quality flags.

Conversation-board actions:

```json
{"type":"frame","title":"optional updated title","problem":"need extracted from conversation","constraints":"known boundaries","success":"desired outcome"}
{"type":"phase","phase":"ideas"}
{"type":"add-note","kind":"watchout","body":"An explicit concern or assumption"}
{"type":"disposition","ideaID":"exact-id","status":"rejected","rationale":"why parked; preserved on board"}
{"type":"request-human","question":"Choose this concept despite the noted evidence gaps?","choices":["Choose this concept","Keep exploring"],"decision":{"type":"select-idea","ideaID":"exact-id","rationale":"reason","ackUnverified":true},"nextPhase":"implement"}
```

frame fields may be omitted to preserve existing content. add-note kinds: question, watchout, insight. disposition statuses: rejected (park) or idea (restore); selected ideas require human reconsideration. Decisions are version-bound. The normal conversation composer answers the pending question. `yes`, `approve`, `go ahead`, `use it`, `choose it`, or the first explicit approval choice approve a proposed decision. Other text is retained as an answer for agent interpretation, without selecting an idea.

The session snapshot includes persisted boardSVG/boardHash. It is passive SVG materialized from planning records at each version; visual inspection and context selection use this SVG, with no alternate HTML card canvas. GET context omits the large SVG string but includes records/hash. Boards and revisions travel in SQLite schema 4. POST draft stores the conversation draft separately, without changing the planning version.

Use update-idea {ideaID,title?,description?,assumptions?} and update-note {noteID,body} to correct the board from conversation; IDs must belong to the session. task {taskID,owner?,done,evidence} records human-reported checklist completion, requiring evidence when an agent marks done. This remains a report, not independent validation. No separate user form is required.
