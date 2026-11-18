-- Run inside the studio's migration transaction, after a SQLite backup.
-- Preference values are workspace data, not authoritative SVG geometry.
CREATE TABLE workspace_preferences (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL CHECK(json_valid(value_json))
) STRICT;
PRAGMA user_version=2;
