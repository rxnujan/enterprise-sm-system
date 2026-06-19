"use strict";
/**
 * database.js — SQLite connection via sql.js (pure JS)
 * Persists DB to disk as esms.db
 */

const initSqlJs = require("sql.js");
const fs        = require("fs");
const path      = require("path");

const DB_PATH     = path.resolve(__dirname, "../..", "esms.db");
const SCHEMA_PATH = path.resolve(__dirname, "schema.sql");

let _db = null;

function saveDb() {
  const data = _db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function getDb() {
  if (_db) return _db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    _db = new SQL.Database(buf);
  } else {
    _db = new SQL.Database();
    const schema = fs.readFileSync(SCHEMA_PATH, "utf8");
    _db.run(schema);
    saveDb();
  }
  return _db;
}

// Run a SELECT query → returns array of row objects
function query(db, sql, params = []) {
  const stmt   = db.prepare(sql);
  const rows   = [];
  stmt.bind(params);
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Run INSERT/UPDATE/DELETE → saves DB after mutation
function run(db, sql, params = []) {
  db.run(sql, params);
  saveDb();
  // Get last inserted id
  const res = query(db, "SELECT last_insert_rowid() as id");
  return res[0]?.id ?? null;
}

module.exports = { getDb, query, run, saveDb };
