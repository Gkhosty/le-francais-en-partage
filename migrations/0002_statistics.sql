-- Statistiques : PDF servis (mesure serveur) et clics du site public (signal navigateur).
-- Aucune adresse IP, aucun cookie : « visitor » est une empreinte renouvelée chaque jour, impossible à relier d'un jour à l'autre.
-- Appliquer : npx wrangler@4 d1 execute <nom-de-la-base> --remote --file migrations/0002_statistics.sql

CREATE TABLE pdf_events (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  at           INTEGER NOT NULL,
  day          TEXT    NOT NULL,
  file         TEXT    NOT NULL,
  action       TEXT    NOT NULL CHECK (action IN ('print', 'download', 'tab', 'embedded', 'other')),
  revalidated  INTEGER NOT NULL DEFAULT 0 CHECK (revalidated IN (0, 1)),
  device       TEXT    NOT NULL CHECK (device IN ('mobile', 'tablet', 'desktop')),
  source       TEXT,
  country      TEXT,
  visitor      TEXT,
  is_bot       INTEGER NOT NULL DEFAULT 0 CHECK (is_bot IN (0, 1))
);
CREATE INDEX pdf_events_day ON pdf_events (day);
CREATE INDEX pdf_events_file_day ON pdf_events (file, day);
CREATE INDEX pdf_events_at ON pdf_events (at);

-- Clics sur les boutons du site public et pages du livret vues (signal envoyé par le navigateur).
-- Ce sont des actions DEMANDÉES par le visiteur : un clic sur « Imprimer » ne prouve pas l'impression.
CREATE TABLE click_events (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  at       INTEGER NOT NULL,
  day      TEXT    NOT NULL,
  kind     TEXT    NOT NULL CHECK (kind IN ('click', 'page')),
  action   TEXT    CHECK (action IN ('consult', 'open', 'print', 'download')),
  target   TEXT    NOT NULL,
  device   TEXT    NOT NULL CHECK (device IN ('mobile', 'tablet', 'desktop')),
  visitor  TEXT,
  is_bot   INTEGER NOT NULL DEFAULT 0 CHECK (is_bot IN (0, 1))
);
CREATE INDEX click_events_day ON click_events (day, kind);
CREATE INDEX click_events_visitor ON click_events (visitor, day);
