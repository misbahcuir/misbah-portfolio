-- One table for every CV section. Publications map: org = venue, place = authors, period = date, note = type.
CREATE TABLE IF NOT EXISTS entries (
  id         SERIAL PRIMARY KEY,
  section    TEXT NOT NULL CHECK (section IN ('education', 'experience', 'leadership', 'publication')),
  title      TEXT NOT NULL,
  org        TEXT NOT NULL DEFAULT '',
  place      TEXT NOT NULL DEFAULT '',
  period     TEXT NOT NULL DEFAULT '',
  note       TEXT NOT NULL DEFAULT '',
  bullets    TEXT[] NOT NULL DEFAULT '{}',
  tags       TEXT[] NOT NULL DEFAULT '{}',
  link       TEXT,
  image_key  TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS entries_section_sort_idx ON entries (section, sort_order, id);
