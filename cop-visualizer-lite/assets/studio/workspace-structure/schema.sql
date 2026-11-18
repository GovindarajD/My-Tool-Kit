-- Workspace structure sketch v1. SVG/profile/CAS/closure validation belongs to the service.
-- Apply only to a NEW file. Never execute against the experiment-001 workspace.
PRAGMA application_id=1448301653; -- ASCII VSTU
PRAGMA user_version=1;
PRAGMA foreign_keys=ON;
PRAGMA journal_mode=WAL;
PRAGMA synchronous=FULL;
PRAGMA busy_timeout=3000;

CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY, name TEXT NOT NULL, checksum TEXT NOT NULL, applied_at TEXT NOT NULL
) STRICT;
CREATE TABLE svg_documents (
  document_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK(kind IN ('drawing','assembly')),
  created_at TEXT NOT NULL
) STRICT;
CREATE TABLE svg_revisions (
  document_id TEXT NOT NULL REFERENCES svg_documents(document_id),
  revision INTEGER NOT NULL CHECK(revision>0),
  parent_revision INTEGER,
  svg_xml TEXT NOT NULL CHECK(length(svg_xml)>0),
  sha256 TEXT NOT NULL CHECK(length(sha256)=64 AND sha256 NOT GLOB '*[^0-9a-f]*'),
  svg_profile TEXT NOT NULL,
  author_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(document_id,revision),
  FOREIGN KEY(document_id,parent_revision) REFERENCES svg_revisions(document_id,revision),
  CHECK((revision=1 AND parent_revision IS NULL) OR (revision>1 AND parent_revision=revision-1))
) STRICT;
CREATE TABLE workspace_commits (
  commit_id INTEGER PRIMARY KEY CHECK(commit_id>0),
  parent_commit INTEGER REFERENCES workspace_commits(commit_id),
  root_document_id TEXT NOT NULL,
  root_revision INTEGER NOT NULL,
  author_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(root_document_id,root_revision) REFERENCES svg_revisions(document_id,revision),
  CHECK((commit_id=1 AND parent_commit IS NULL) OR (commit_id>1 AND parent_commit=commit_id-1))
) STRICT;
CREATE TABLE commit_documents (
  commit_id INTEGER NOT NULL REFERENCES workspace_commits(commit_id),
  document_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  PRIMARY KEY(commit_id,document_id),
  FOREIGN KEY(document_id,revision) REFERENCES svg_revisions(document_id,revision)
) STRICT;
CREATE TABLE workspace (
  singleton INTEGER PRIMARY KEY CHECK(singleton=1),
  workspace_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  format_version TEXT NOT NULL,
  head_commit INTEGER NOT NULL REFERENCES workspace_commits(commit_id)
) STRICT;

CREATE TABLE assets (
  sha256 TEXT PRIMARY KEY CHECK(length(sha256)=64 AND sha256 NOT GLOB '*[^0-9a-f]*'),
  mime TEXT NOT NULL, bytes BLOB NOT NULL, original_name TEXT, created_at TEXT NOT NULL
) STRICT;
CREATE TABLE revision_assets (
  document_id TEXT NOT NULL, revision INTEGER NOT NULL,
  asset_sha256 TEXT NOT NULL REFERENCES assets(sha256),
  role TEXT NOT NULL CHECK(role IN ('required-image','source-evidence','generator-recipe')),
  PRIMARY KEY(document_id,revision,asset_sha256,role),
  FOREIGN KEY(document_id,revision) REFERENCES svg_revisions(document_id,revision)
) STRICT;
CREATE TABLE sources (
  source_id TEXT PRIMARY KEY, uri TEXT, title TEXT NOT NULL,
  asset_sha256 TEXT REFERENCES assets(sha256),
  reviewed_summary TEXT NOT NULL, provenance_json TEXT NOT NULL CHECK(json_valid(provenance_json)),
  created_at TEXT NOT NULL
) STRICT;
CREATE TABLE conversations (
  conversation_id TEXT PRIMARY KEY,
  document_id TEXT REFERENCES svg_documents(document_id), -- NULL means explicit workspace scope
  title TEXT NOT NULL, created_at TEXT NOT NULL
) STRICT;
CREATE TABLE messages (
  message_id TEXT PRIMARY KEY, conversation_id TEXT NOT NULL REFERENCES conversations(conversation_id),
  role TEXT NOT NULL CHECK(role IN ('user','assistant','system-note')),
  body TEXT NOT NULL, scope_json TEXT NOT NULL CHECK(json_valid(scope_json)),
  base_commit INTEGER NOT NULL REFERENCES workspace_commits(commit_id), created_at TEXT NOT NULL
) STRICT;
CREATE TABLE proposals (
  proposal_id TEXT PRIMARY KEY, conversation_id TEXT REFERENCES conversations(conversation_id),
  command_id TEXT NOT NULL UNIQUE, base_commit INTEGER NOT NULL REFERENCES workspace_commits(commit_id),
  target_document_id TEXT, target_revision INTEGER,
  scope_json TEXT NOT NULL CHECK(json_valid(scope_json)),
  candidate_json TEXT NOT NULL CHECK(json_valid(candidate_json)), -- SVG patches/candidates, never accepted scene truth
  digest TEXT NOT NULL CHECK(length(digest)=64), created_at TEXT NOT NULL,
  FOREIGN KEY(target_document_id,target_revision) REFERENCES svg_revisions(document_id,revision),
  CHECK((target_document_id IS NULL)=(target_revision IS NULL))
) STRICT;
CREATE TABLE proposal_events (
  event_id INTEGER PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES proposals(proposal_id),
  event TEXT NOT NULL CHECK(event IN ('created','validated','needs-repair','stale','rejected','accepted','displayed','render-failed')),
  actor_id TEXT NOT NULL, detail_json TEXT NOT NULL CHECK(json_valid(detail_json)), created_at TEXT NOT NULL
) STRICT;
CREATE TABLE accepted_commands (
  command_id TEXT PRIMARY KEY, proposal_id TEXT UNIQUE REFERENCES proposals(proposal_id),
  payload_digest TEXT NOT NULL CHECK(length(payload_digest)=64),
  commit_id INTEGER NOT NULL UNIQUE REFERENCES workspace_commits(commit_id),
  result_json TEXT NOT NULL CHECK(json_valid(result_json))
) STRICT;

-- Rebuildable indexes: do not restore visual state from these rows.
CREATE TABLE element_index (
  document_id TEXT NOT NULL, revision INTEGER NOT NULL,
  element_id TEXT NOT NULL, parent_element_id TEXT, tag TEXT NOT NULL,
  role TEXT, title TEXT, element_sha256 TEXT NOT NULL CHECK(length(element_sha256)=64),
  PRIMARY KEY(document_id,revision,element_id),
  FOREIGN KEY(document_id,revision) REFERENCES svg_revisions(document_id,revision)
) STRICT;
CREATE TABLE session_state (
  session_id TEXT PRIMARY KEY,
  viewed_commit INTEGER REFERENCES workspace_commits(commit_id),
  scope_json TEXT NOT NULL CHECK(json_valid(scope_json)), camera_json TEXT NOT NULL CHECK(json_valid(camera_json)),
  selection_json TEXT NOT NULL CHECK(json_valid(selection_json)), updated_at TEXT NOT NULL
) STRICT;

CREATE TRIGGER svg_revision_no_update BEFORE UPDATE ON svg_revisions BEGIN SELECT RAISE(ABORT,'SVG revisions are immutable'); END;
CREATE TRIGGER svg_revision_no_delete BEFORE DELETE ON svg_revisions BEGIN SELECT RAISE(ABORT,'SVG revisions are immutable'); END;
CREATE TRIGGER commit_no_update BEFORE UPDATE ON workspace_commits BEGIN SELECT RAISE(ABORT,'Commits are immutable'); END;
CREATE TRIGGER commit_no_delete BEFORE DELETE ON workspace_commits BEGIN SELECT RAISE(ABORT,'Commits are immutable'); END;
CREATE TRIGGER manifest_no_update BEFORE UPDATE ON commit_documents BEGIN SELECT RAISE(ABORT,'Commit manifests are immutable'); END;
CREATE TRIGGER manifest_no_delete BEFORE DELETE ON commit_documents BEGIN SELECT RAISE(ABORT,'Commit manifests are immutable'); END;
CREATE TRIGGER manifest_no_late_insert BEFORE INSERT ON commit_documents
WHEN EXISTS(SELECT 1 FROM workspace WHERE head_commit>=NEW.commit_id)
BEGIN SELECT RAISE(ABORT,'Published commit manifests are sealed'); END;
CREATE TRIGGER command_no_update BEFORE UPDATE ON accepted_commands BEGIN SELECT RAISE(ABORT,'Accepted commands are immutable'); END;
CREATE TRIGGER command_no_delete BEFORE DELETE ON accepted_commands BEGIN SELECT RAISE(ABORT,'Accepted commands are immutable'); END;
CREATE TRIGGER proposal_no_update BEFORE UPDATE ON proposals BEGIN SELECT RAISE(ABORT,'Create a new proposal revision'); END;
CREATE TRIGGER proposal_no_delete BEFORE DELETE ON proposals BEGIN SELECT RAISE(ABORT,'Proposal history is immutable'); END;
CREATE TRIGGER proposal_event_no_update BEFORE UPDATE ON proposal_events BEGIN SELECT RAISE(ABORT,'Proposal events are immutable'); END;
CREATE TRIGGER proposal_event_no_delete BEFORE DELETE ON proposal_events BEGIN SELECT RAISE(ABORT,'Proposal events are immutable'); END;
CREATE TRIGGER asset_no_update BEFORE UPDATE ON assets BEGIN SELECT RAISE(ABORT,'Asset bytes are immutable'); END;
CREATE TRIGGER asset_no_delete BEFORE DELETE ON assets BEGIN SELECT RAISE(ABORT,'Referenced workspace evidence is retained'); END;
