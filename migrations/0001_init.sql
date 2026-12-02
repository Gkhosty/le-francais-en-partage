-- Espace administrateur : schéma initial (Cloudflare D1 / SQLite).
-- Appliquer : npx wrangler@4 d1 migrations apply <nom-de-la-base> --remote

CREATE TABLE users (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  login                 TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  display_name          TEXT    NOT NULL,
  role                  TEXT    NOT NULL CHECK (role IN ('admin', 'editeur', 'lecteur')),
  active                INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  password_hash         TEXT    NOT NULL,
  must_change_password  INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0, 1)),
  totp_secret           TEXT,
  totp_pending_secret   TEXT,
  totp_last_counter     INTEGER NOT NULL DEFAULT 0,
  created_at            INTEGER NOT NULL,
  updated_at            INTEGER NOT NULL,
  last_login_at         INTEGER
);

-- Seule l'empreinte SHA-256 du jeton de session est stockée.
CREATE TABLE sessions (
  id            TEXT    PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at    INTEGER NOT NULL,
  last_seen_at  INTEGER NOT NULL,
  expires_at    INTEGER NOT NULL,
  mfa_verified  INTEGER NOT NULL DEFAULT 0 CHECK (mfa_verified IN (0, 1)),
  user_agent    TEXT
);
CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX sessions_expires ON sessions (expires_at);

CREATE TABLE recovery_codes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  code_hash  TEXT    NOT NULL,
  used_at    INTEGER
);
CREATE INDEX recovery_codes_user ON recovery_codes (user_id);

-- Compteurs anti-force brute. key = « login:<identifiant> » ou « ip:<empreinte> ».
CREATE TABLE login_attempts (
  key           TEXT    PRIMARY KEY,
  failures      INTEGER NOT NULL DEFAULT 0,
  locked_until  INTEGER NOT NULL DEFAULT 0,
  updated_at    INTEGER NOT NULL
);

-- Historique des actions de l'administration. user_login est copié pour rester lisible après suppression du compte.
CREATE TABLE activity (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  at          INTEGER NOT NULL,
  user_id     INTEGER REFERENCES users (id) ON DELETE SET NULL,
  user_login  TEXT,
  action      TEXT    NOT NULL,
  target      TEXT,
  details     TEXT
);
CREATE INDEX activity_at ON activity (at);
CREATE INDEX activity_action ON activity (action, at);

CREATE TABLE settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
INSERT INTO settings (key, value) VALUES ('activity_retention_months', '13');
