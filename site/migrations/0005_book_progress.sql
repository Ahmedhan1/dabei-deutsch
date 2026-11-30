-- Progress of the books (Easy German / dabei apps), one row per licence key and book; written by the books Worker.
CREATE TABLE IF NOT EXISTS book_progress (
  lic_key TEXT NOT NULL, band INTEGER NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL,
  PRIMARY KEY (lic_key, band)
);
