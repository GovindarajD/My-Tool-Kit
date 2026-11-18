CREATE TABLE template_catalog(id TEXT PRIMARY KEY, version INTEGER NOT NULL, definition TEXT NOT NULL CHECK(json_valid(definition))) STRICT;
CREATE TABLE sandbox_instances(id TEXT PRIMARY KEY, template_id TEXT NOT NULL REFERENCES template_catalog(id), template_version INTEGER NOT NULL, title TEXT NOT NULL, version INTEGER NOT NULL, room TEXT NOT NULL) STRICT;
CREATE TABLE sandbox_cards(id TEXT PRIMARY KEY, sandbox_id TEXT NOT NULL REFERENCES sandbox_instances(id), label TEXT NOT NULL, title TEXT NOT NULL, status TEXT NOT NULL, category TEXT NOT NULL, document_id TEXT, detail TEXT NOT NULL, evidence TEXT NOT NULL, sources TEXT NOT NULL CHECK(json_valid(sources))) STRICT;
CREATE TABLE sandbox_events(command_id TEXT PRIMARY KEY, sandbox_id TEXT NOT NULL, version INTEGER NOT NULL, action TEXT NOT NULL, payload TEXT NOT NULL, created TEXT NOT NULL) STRICT;
CREATE TABLE package_index(id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, target TEXT NOT NULL, revision INTEGER NOT NULL) STRICT;
PRAGMA user_version=6;
