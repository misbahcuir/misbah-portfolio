-- Editable words, lists, links and pictures: one JSON document per page, plus "site" for shared details.
CREATE TABLE IF NOT EXISTS content (
  key        TEXT PRIMARY KEY,
  data       JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
