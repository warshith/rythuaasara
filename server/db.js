// SQLite storage (built into Node 22 - no native modules to install).
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true });

const db = new DatabaseSync(path.join(dataDir, 'rythuaasara.db'));

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS scans (
    id          TEXT PRIMARY KEY,
    device_id   TEXT NOT NULL,
    crop        TEXT NOT NULL,
    status      TEXT NOT NULL,          -- detected | uncertain | healthy | not_plant | wrong_crop
    problem_key TEXT,
    confidence  REAL,
    image       TEXT,
    result      TEXT,                   -- full JSON of what the model said
    created_at  INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_scans_device ON scans(device_id, created_at);

  CREATE TABLE IF NOT EXISTS outbreaks (
    id          TEXT PRIMARY KEY,
    device_id   TEXT NOT NULL,
    crop        TEXT NOT NULL,
    problem_key TEXT NOT NULL,
    lat         REAL NOT NULL,          -- already rounded to ~1 km, never the exact spot
    lng         REAL NOT NULL,
    source      TEXT NOT NULL,          -- scan | manual
    note        TEXT,
    scan_id     TEXT,
    status      TEXT NOT NULL DEFAULT 'active',   -- active | resolved
    created_at  INTEGER NOT NULL,
    resolved_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_outbreaks_time ON outbreaks(created_at);

  CREATE TABLE IF NOT EXISTS diary (
    id            TEXT PRIMARY KEY,
    device_id     TEXT NOT NULL,
    plot          TEXT NOT NULL,
    crop          TEXT NOT NULL,
    kind          TEXT NOT NULL,        -- scan | spray | note
    problem_key   TEXT,
    product       TEXT,
    note          TEXT,
    entry_date    TEXT NOT NULL,        -- YYYY-MM-DD
    followup_date TEXT,
    followup_done INTEGER NOT NULL DEFAULT 0,
    scan_id       TEXT,
    created_at    INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_diary_device ON diary(device_id, entry_date);
`);

module.exports = db;
