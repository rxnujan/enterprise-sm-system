-- ============================================================
-- ESMS — Enterprise Service Management System
-- Schema: Users, Tickets, Leave Requests, Audit Log
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  email      TEXT    NOT NULL UNIQUE,
  password   TEXT    NOT NULL,
  role       TEXT    NOT NULL DEFAULT 'employee'
               CHECK(role IN ('admin','manager','employee')),
  department TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tickets (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  status      TEXT    NOT NULL DEFAULT 'open'
                CHECK(status IN ('open','in_progress','resolved','closed')),
  priority    TEXT    NOT NULL DEFAULT 'medium'
                CHECK(priority IN ('low','medium','high','critical')),
  created_by  INTEGER NOT NULL REFERENCES users(id),
  assigned_to INTEGER REFERENCES users(id),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id),
  leave_type   TEXT    NOT NULL
                 CHECK(leave_type IN ('sick','casual','earned','unpaid')),
  start_date   TEXT    NOT NULL,
  end_date     TEXT    NOT NULL,
  reason       TEXT,
  status       TEXT    NOT NULL DEFAULT 'pending'
                 CHECK(status IN ('pending','approved','rejected')),
  reviewed_by  INTEGER REFERENCES users(id),
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id),
  action     TEXT    NOT NULL,
  entity     TEXT,
  entity_id  INTEGER,
  details    TEXT,
  timestamp  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Seed: default admin user (password: Admin@123)
INSERT OR IGNORE INTO users (name, email, password, role, department)
VALUES (
  'System Admin',
  'admin@esms.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin',
  'IT'
);
