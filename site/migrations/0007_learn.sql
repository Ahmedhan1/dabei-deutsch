-- Learning-area progress of the student app (reading, periodic tests, writing, videos, saved words, streak).
-- The Worker also creates it on first use, so a deploy without migrations still works.
CREATE TABLE IF NOT EXISTS learn_progress (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, summary TEXT, updated INTEGER NOT NULL);
