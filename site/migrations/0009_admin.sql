-- Admin: audit log of sensitive actions (archive, delete, export, permissions) and a «test account» mark on users.
-- The worker also creates both on first use (adminTables), so this file is for a fresh database.
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, actor TEXT, action TEXT NOT NULL, target TEXT, detail TEXT);
ALTER TABLE users ADD COLUMN is_test INTEGER DEFAULT 0;
