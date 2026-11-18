CREATE TABLE brainstorm_notes(id TEXT PRIMARY KEY,session_id TEXT NOT NULL REFERENCES brainstorm_sessions(id),kind TEXT NOT NULL CHECK(kind IN ('question','watchout','insight')),body TEXT NOT NULL,created TEXT NOT NULL) STRICT;
CREATE TABLE brainstorm_boards(session_id TEXT NOT NULL REFERENCES brainstorm_sessions(id),version INTEGER NOT NULL,svg_xml TEXT NOT NULL,sha256 TEXT NOT NULL,created TEXT NOT NULL,PRIMARY KEY(session_id,version)) STRICT;
PRAGMA user_version=4;
