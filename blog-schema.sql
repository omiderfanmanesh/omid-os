CREATE TABLE IF NOT EXISTS posts (slug TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT NOT NULL, excerpt TEXT NOT NULL, language TEXT NOT NULL CHECK(language IN ('en','fa')), source_url TEXT, published_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS language_date ON posts(language,published_at DESC);
