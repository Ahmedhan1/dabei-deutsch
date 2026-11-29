-- Dabei Deutsch platform, phase 1 (D1 / SQLite)
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY, sort INTEGER DEFAULT 0, name TEXT NOT NULL, tagline TEXT DEFAULT '',
  price_old INTEGER DEFAULT 0, price_new INTEGER DEFAULT 0, duration TEXT DEFAULT '',
  features TEXT DEFAULT '[]', highlight INTEGER DEFAULT 0, active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, name TEXT, phone TEXT, email TEXT,
  goal TEXT, level TEXT, scores TEXT, detail TEXT, writing TEXT, speaking_key TEXT,
  package TEXT, status TEXT DEFAULT 'new', note TEXT DEFAULT ''
);
CREATE INDEX IF NOT EXISTS leads_created ON leads(created);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, name TEXT, phone TEXT, topic TEXT,
  message TEXT, status TEXT DEFAULT 'new', answer TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT, starts_at TEXT NOT NULL, minutes INTEGER DEFAULT 20,
  kind TEXT DEFAULT 'consult', capacity INTEGER DEFAULT 1, booked INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS slots_start ON slots(starts_at);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slot_id INTEGER NOT NULL, created TEXT NOT NULL,
  name TEXT, phone TEXT, note TEXT, status TEXT DEFAULT 'booked'
);

CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL);
