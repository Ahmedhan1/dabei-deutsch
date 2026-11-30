-- Email verification and password reset.
ALTER TABLE users ADD COLUMN email_verified INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN pw_changed TEXT;
CREATE TABLE IF NOT EXISTS email_tokens (
  hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, kind TEXT NOT NULL, email TEXT, created TEXT NOT NULL, expires TEXT NOT NULL, used TEXT
);
CREATE INDEX IF NOT EXISTS email_tokens_user ON email_tokens(user_id, kind);
CREATE TABLE IF NOT EXISTS mail_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, to_addr TEXT, kind TEXT, provider TEXT, status TEXT, error TEXT, body TEXT
);
