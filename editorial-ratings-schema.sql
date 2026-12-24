-- Execute against the private D1 database, not as browser SQL.
CREATE TABLE IF NOT EXISTS editorial_members (
  email TEXT NOT NULL CHECK(email=lower(email)),
  market TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin','agent')),
  CHECK(market <> '*' OR role='admin'),
  PRIMARY KEY(email,market)
);
CREATE TABLE IF NOT EXISTS editorial_ratings (
  market TEXT NOT NULL, listing_id TEXT NOT NULL,
  stars INTEGER CHECK(stars IS NULL OR stars BETWEEN 1 AND 5),
  active INTEGER NOT NULL DEFAULT 0 CHECK(active IN (0,1)),
  edited_by TEXT NOT NULL, edited_at TEXT NOT NULL,
  CHECK(active=0 OR stars IS NOT NULL),
  PRIMARY KEY(market,listing_id)
);
CREATE TABLE IF NOT EXISTS editorial_rating_audit (
  audit_id INTEGER PRIMARY KEY AUTOINCREMENT,
  market TEXT NOT NULL, listing_id TEXT NOT NULL,
  stars INTEGER, active INTEGER NOT NULL,
  edited_by TEXT NOT NULL, edited_at TEXT NOT NULL
);
