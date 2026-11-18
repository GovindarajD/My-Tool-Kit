CREATE TABLE interaction_screens(id TEXT PRIMARY KEY, revision INTEGER NOT NULL, svg_xml TEXT NOT NULL) STRICT;
CREATE TABLE interaction_bindings(screen_id TEXT NOT NULL REFERENCES interaction_screens(id),object_id TEXT NOT NULL,event_type TEXT NOT NULL,operation TEXT NOT NULL,properties TEXT NOT NULL CHECK(json_valid(properties)),PRIMARY KEY(screen_id,object_id,event_type)) STRICT;
CREATE TABLE interaction_events(id TEXT PRIMARY KEY,screen_id TEXT NOT NULL,object_id TEXT NOT NULL,event_type TEXT NOT NULL,base_revision INTEGER NOT NULL,revision INTEGER NOT NULL,payload TEXT NOT NULL,before_svg TEXT NOT NULL,after_svg TEXT NOT NULL,created TEXT NOT NULL) STRICT;
PRAGMA user_version=5;
