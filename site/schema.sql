-- dabei Deutsch platform (D1 / SQLite)
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- data = JSON: {name, tagline, duration, features, badge: text or {ar,en,de}; price_old, price_new, highlight, category, coming_soon}
CREATE TABLE IF NOT EXISTS packages2 (id TEXT PRIMARY KEY, sort INTEGER DEFAULT 0, data TEXT NOT NULL, active INTEGER DEFAULT 1);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, name TEXT, phone TEXT, email TEXT,
  goal TEXT, level TEXT, scores TEXT, detail TEXT, writing TEXT, speaking_key TEXT,
  package TEXT, status TEXT DEFAULT 'new', note TEXT DEFAULT '', ai TEXT, trial_until TEXT, lang TEXT
);
CREATE INDEX IF NOT EXISTS leads_created ON leads(created);
CREATE INDEX IF NOT EXISTS leads_phone ON leads(phone);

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
