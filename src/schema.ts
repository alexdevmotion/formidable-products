// Applied idempotently on first request per isolate — no migration step to run.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS members (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  headline TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '',
  contact_url TEXT NOT NULL DEFAULT '',
  approved INTEGER NOT NULL DEFAULT 0,
  is_admin INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_email TEXT NOT NULL REFERENCES members(email),
  title TEXT NOT NULL,
  pitch TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  progress_pct INTEGER NOT NULL DEFAULT 80,
  stack TEXT NOT NULL DEFAULT '',
  demo_url TEXT NOT NULL DEFAULT '',
  missing_roles TEXT NOT NULL DEFAULT '',
  compensation TEXT NOT NULL DEFAULT '',
  timeline TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS interests (
  project_id INTEGER NOT NULL REFERENCES projects(id),
  member_email TEXT NOT NULL REFERENCES members(email),
  role TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (project_id, member_email)
);
INSERT OR IGNORE INTO members (email, name, approved, is_admin)
  VALUES ('upb.alexander@gmail.com', 'Alex Constantin', 1, 1);
`;
