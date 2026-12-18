CREATE TABLE chat_opens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  opened_at TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  source TEXT NOT NULL
);

CREATE INDEX idx_chat_opens_opened_at ON chat_opens(opened_at);
