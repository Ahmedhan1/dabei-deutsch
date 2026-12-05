-- PDF shop (the Worker also creates these on first use, so a deploy without migrations still works)
CREATE TABLE IF NOT EXISTS shop_orders (id TEXT PRIMARY KEY, created TEXT NOT NULL, user_id INTEGER NOT NULL, name TEXT, phone TEXT, email TEXT, items TEXT NOT NULL, bands TEXT NOT NULL, total INTEGER NOT NULL, currency TEXT, method TEXT, status TEXT NOT NULL DEFAULT 'awaiting_payment', receipt_key TEXT, payer_ref TEXT, paid_at TEXT, note TEXT, admin_note TEXT, decided_at TEXT, decided_by TEXT);
CREATE INDEX IF NOT EXISTS shop_orders_user ON shop_orders(user_id);
CREATE INDEX IF NOT EXISTS shop_orders_status ON shop_orders(status);
CREATE TABLE IF NOT EXISTS pdf_grants (user_id INTEGER NOT NULL, band INTEGER NOT NULL, order_id TEXT, created TEXT NOT NULL, downloads INTEGER DEFAULT 0, last_dl TEXT, PRIMARY KEY (user_id, band));
