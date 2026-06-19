"use strict";
/**
 * auth.js — /api/auth routes
 * POST /api/auth/register
 * POST /api/auth/login
 * GET  /api/auth/me
 */

const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const { getDb, query, run } = require("../db/database");
const { ok, err }           = require("../utils/response");

const SECRET  = process.env.JWT_SECRET || "esms_dev_secret_change_in_prod";
const EXPIRES = "24h";

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password, department, role = "employee" } = req.body;

  if (!name || !email || !password)
    return err(res, "name, email and password are required");

  const db     = await getDb();
  const exists = query(db, "SELECT id FROM users WHERE email = ?", [email]);
  if (exists.length) return err(res, "Email already registered", 409);

  const hash   = await bcrypt.hash(password, 10);
  const userId = run(db,
    "INSERT INTO users (name, email, password, role, department) VALUES (?,?,?,?,?)",
    [name, email, hash, role, department || null]
  );

  run(db,
    "INSERT INTO audit_log (user_id, action, entity, entity_id) VALUES (?,?,?,?)",
    [userId, "REGISTER", "users", userId]
  );

  return ok(res, { id: userId, name, email, role }, "User registered", 201);
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return err(res, "email and password required");

  const db   = await getDb();
  const rows = query(db, "SELECT * FROM users WHERE email = ?", [email]);
  if (!rows.length) return err(res, "Invalid credentials", 401);

  const user  = rows[0];
  const match = await bcrypt.compare(password, user.password);
  if (!match) return err(res, "Invalid credentials", 401);

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    SECRET, { expiresIn: EXPIRES }
  );

  run(db,
    "INSERT INTO audit_log (user_id, action) VALUES (?,?)",
    [user.id, "LOGIN"]
  );

  return ok(res, {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  }, "Login successful");
});

// GET /api/auth/me  (protected)
const { authenticate } = require("../middleware/auth");
router.get("/me", authenticate, async (req, res) => {
  const db   = await getDb();
  const rows = query(db, "SELECT id,name,email,role,department,created_at FROM users WHERE id=?", [req.user.id]);
  if (!rows.length) return err(res, "User not found", 404);
  return ok(res, rows[0]);
});

module.exports = router;
