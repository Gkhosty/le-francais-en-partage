-- Lot 3 : publications de PDF faites depuis l'administration (un commit GitHub chacune).
CREATE TABLE IF NOT EXISTS publications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  user_login TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('added', 'replaced', 'removed', 'pages')),
  summary TEXT NOT NULL,
  commit_sha TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failure', 'superseded', 'unknown')),
  checked_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_publications_at ON publications (at);
