-- dabei Deutsch platform (D1 / SQLite)
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- data = JSON: {name, tagline, duration, features, badge: text or {ar,en,de}; price_old, price_new, highlight, category, coming_soon}
CREATE TABLE IF NOT EXISTS packages2 (id TEXT PRIMARY KEY, sort INTEGER DEFAULT 0, data TEXT NOT NULL, active INTEGER DEFAULT 1);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, name TEXT, phone TEXT, email TEXT,
  goal TEXT, level TEXT, scores TEXT, detail TEXT, writing TEXT, speaking_key TEXT,
  package TEXT, status TEXT DEFAULT 'new', note TEXT DEFAULT '', ai TEXT, trial_until TEXT, lang TEXT,
  user_id INTEGER, review TEXT DEFAULT 'pending', final TEXT, cert_id TEXT, reviewed_at TEXT, country TEXT, city TEXT
);
CREATE INDEX IF NOT EXISTS leads_created ON leads(created);
CREATE INDEX IF NOT EXISTS leads_phone ON leads(phone);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, name TEXT, phone TEXT, topic TEXT,
  message TEXT, status TEXT DEFAULT 'new', answer TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT, starts_at TEXT NOT NULL, minutes INTEGER DEFAULT 20,
  kind TEXT DEFAULT 'consult', capacity INTEGER DEFAULT 1, booked INTEGER DEFAULT 0, level TEXT, title TEXT, link TEXT
);
CREATE INDEX IF NOT EXISTS slots_start ON slots(starts_at);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slot_id INTEGER NOT NULL, created TEXT NOT NULL,
  name TEXT, phone TEXT, note TEXT, status TEXT DEFAULT 'booked', user_id INTEGER, attended INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'student',
  name TEXT NOT NULL, phone TEXT, email TEXT, pass TEXT, google_sub TEXT, lang TEXT DEFAULT 'ar',
  status TEXT DEFAULT 'pending', trainer_id INTEGER, lic_key TEXT, note TEXT DEFAULT '', last_seen TEXT, email_verified INTEGER DEFAULT 0, pw_changed TEXT,
  first_name TEXT, last_name TEXT, birth_date TEXT, birth_place TEXT, country TEXT, city TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email ON users(email) WHERE email IS NOT NULL AND email <> '';
CREATE UNIQUE INDEX IF NOT EXISTS users_phone ON users(phone) WHERE phone IS NOT NULL AND phone <> '';
CREATE INDEX IF NOT EXISTS users_trainer ON users(trainer_id);
CREATE TABLE IF NOT EXISTS enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, created TEXT NOT NULL, package TEXT,
  levels TEXT NOT NULL, current_level TEXT, start TEXT NOT NULL, end TEXT, sessions_total INTEGER DEFAULT 12, status TEXT DEFAULT 'active'
);
CREATE INDEX IF NOT EXISTS enr_user ON enrollments(user_id);
CREATE TABLE IF NOT EXISTS assignments (id INTEGER PRIMARY KEY AUTOINCREMENT, level TEXT NOT NULL, sort INTEGER DEFAULT 0, title TEXT NOT NULL, task TEXT NOT NULL, kind TEXT DEFAULT 'both', due_days INTEGER DEFAULT 7, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, assignment_id INTEGER NOT NULL, created TEXT NOT NULL,
  text TEXT, audio_key TEXT, ai TEXT, late INTEGER DEFAULT 0, grade INTEGER, feedback TEXT, status TEXT DEFAULT 'submitted', reviewed TEXT
);
CREATE INDEX IF NOT EXISTS sub_user ON submissions(user_id);
CREATE INDEX IF NOT EXISTS sub_status ON submissions(status);
CREATE TABLE IF NOT EXISTS exams (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, level TEXT NOT NULL, created TEXT NOT NULL, score INTEGER, detail TEXT, passed INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS exams_user ON exams(user_id);
CREATE TABLE IF NOT EXISTS certificates (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, level TEXT NOT NULL, name TEXT NOT NULL, score INTEGER, issued TEXT NOT NULL, type TEXT DEFAULT 'exam', detail TEXT, first_name TEXT, last_name TEXT, birth_date TEXT, birth_place TEXT);
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, created TEXT NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, seen INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS msg_user ON messages(user_id);
CREATE TABLE IF NOT EXISTS points (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, created TEXT NOT NULL, pts INTEGER NOT NULL, reason TEXT);
CREATE INDEX IF NOT EXISTS pts_user ON points(user_id);
CREATE INDEX IF NOT EXISTS pts_created ON points(created);
CREATE TABLE IF NOT EXISTS files (id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, level TEXT NOT NULL, title TEXT NOT NULL, r2_key TEXT NOT NULL, size INTEGER);
CREATE TABLE IF NOT EXISTS downloads (user_id INTEGER NOT NULL, file_id INTEGER NOT NULL, n INTEGER DEFAULT 0, last TEXT, PRIMARY KEY (user_id, file_id));
CREATE INDEX IF NOT EXISTS leads_user ON leads(user_id);

-- Progress of the books (Easy German / dabei apps), one row per licence key and book; written by the books Worker.
CREATE TABLE IF NOT EXISTS book_progress (
  lic_key TEXT NOT NULL, band INTEGER NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL,
  PRIMARY KEY (lic_key, band)
);

CREATE TABLE IF NOT EXISTS email_tokens (
  hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, kind TEXT NOT NULL, email TEXT, created TEXT NOT NULL, expires TEXT NOT NULL, used TEXT
);
CREATE INDEX IF NOT EXISTS email_tokens_user ON email_tokens(user_id, kind);
CREATE TABLE IF NOT EXISTS mail_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, to_addr TEXT, kind TEXT, provider TEXT, status TEXT, error TEXT, body TEXT
);
-- Learning-area progress of the student app (reading, periodic tests, writing, videos, saved words, streak).
-- The Worker also creates it on first use, so a deploy without migrations still works.
CREATE TABLE IF NOT EXISTS learn_progress (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, summary TEXT, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS shop_orders (id TEXT PRIMARY KEY, created TEXT NOT NULL, user_id INTEGER NOT NULL, name TEXT, phone TEXT, email TEXT, items TEXT NOT NULL, bands TEXT NOT NULL, total INTEGER NOT NULL, currency TEXT, method TEXT, status TEXT NOT NULL DEFAULT 'awaiting_payment', receipt_key TEXT, payer_ref TEXT, paid_at TEXT, note TEXT, admin_note TEXT, decided_at TEXT, decided_by TEXT);
CREATE INDEX IF NOT EXISTS shop_orders_user ON shop_orders(user_id);
CREATE INDEX IF NOT EXISTS shop_orders_status ON shop_orders(status);
CREATE TABLE IF NOT EXISTS pdf_grants (user_id INTEGER NOT NULL, band INTEGER NOT NULL, order_id TEXT, created TEXT NOT NULL, downloads INTEGER DEFAULT 0, last_dl TEXT, PRIMARY KEY (user_id, band));
