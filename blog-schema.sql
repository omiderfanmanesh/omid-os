CREATE TABLE IF NOT EXISTS blog_posts (slug TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT NOT NULL, excerpt TEXT NOT NULL, language TEXT NOT NULL CHECK(language IN ('en','fa')), source_url TEXT, published_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS blog_posts_language_date ON blog_posts(language,published_at DESC);
