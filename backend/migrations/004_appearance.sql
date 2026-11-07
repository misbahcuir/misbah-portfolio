-- Single-row site settings (colors + font choices) and uploaded custom fonts.
CREATE TABLE IF NOT EXISTS site_settings (
  id         INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  data       JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fonts (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  format     TEXT NOT NULL CHECK (format IN ('woff2', 'woff', 'truetype', 'opentype')),
  mime       TEXT NOT NULL,
  data       BYTEA NOT NULL,
  size       INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
