"use strict";
/**
 * tickets.js — /api/tickets routes
 * GET    /api/tickets          (all — manager/admin see all, employee sees own)
 * POST   /api/tickets          (create — any authenticated user)
 * GET    /api/tickets/:id
 * PATCH  /api/tickets/:id      (update status/assign — manager/admin only)
 * DELETE /api/tickets/:id      (admin only)
 */

const router = require("express").Router();
const { getDb, query, run }           = require("../db/database");
const { authenticate, requireRole }   = require("../middleware/auth");
const { ok, err }                     = require("../utils/response");

// All routes require authentication
router.use(authenticate);

// GET /api/tickets
router.get("/", async (req, res) => {
  const db   = await getDb();
  const { role, id } = req.user;

  const sql = role === "employee"
    ? "SELECT t.*, u.name as creator_name FROM tickets t JOIN users u ON t.created_by=u.id WHERE t.created_by=? ORDER BY t.created_at DESC"
    : "SELECT t.*, u.name as creator_name FROM tickets t JOIN users u ON t.created_by=u.id ORDER BY t.created_at DESC";

  const params = role === "employee" ? [id] : [];
  return ok(res, query(db, sql, params));
});

// POST /api/tickets
router.post("/", async (req, res) => {
  const { title, description, priority = "medium" } = req.body;
  if (!title) return err(res, "title is required");

  const db  = await getDb();
  const tid = run(db,
    "INSERT INTO tickets (title, description, priority, created_by) VALUES (?,?,?,?)",
    [title, description || null, priority, req.user.id]
  );

  run(db,
    "INSERT INTO audit_log (user_id,action,entity,entity_id,details) VALUES (?,?,?,?,?)",
    [req.user.id, "CREATE_TICKET", "tickets", tid, title]
  );

  return ok(res, { id: tid }, "Ticket created", 201);
});

// GET /api/tickets/:id
router.get("/:id", async (req, res) => {
  const db   = await getDb();
  const rows = query(db,
    "SELECT t.*, u.name as creator_name FROM tickets t JOIN users u ON t.created_by=u.id WHERE t.id=?",
    [req.params.id]
  );
  if (!rows.length) return err(res, "Ticket not found", 404);
  return ok(res, rows[0]);
});

// PATCH /api/tickets/:id — manager or admin
router.patch("/:id", requireRole("admin","manager"), async (req, res) => {
  const { status, priority, assigned_to } = req.body;
  const db   = await getDb();
  const rows = query(db, "SELECT * FROM tickets WHERE id=?", [req.params.id]);
  if (!rows.length) return err(res, "Ticket not found", 404);

  run(db,
    `UPDATE tickets SET
       status      = COALESCE(?, status),
       priority    = COALESCE(?, priority),
       assigned_to = COALESCE(?, assigned_to),
       updated_at  = datetime('now')
     WHERE id = ?`,
    [status || null, priority || null, assigned_to || null, req.params.id]
  );

  run(db,
    "INSERT INTO audit_log (user_id,action,entity,entity_id) VALUES (?,?,?,?)",
    [req.user.id, "UPDATE_TICKET", "tickets", req.params.id]
  );

  return ok(res, null, "Ticket updated");
});

// DELETE /api/tickets/:id — admin only
router.delete("/:id", requireRole("admin"), async (req, res) => {
  const db   = await getDb();
  const rows = query(db, "SELECT id FROM tickets WHERE id=?", [req.params.id]);
  if (!rows.length) return err(res, "Ticket not found", 404);

  run(db, "DELETE FROM tickets WHERE id=?", [req.params.id]);
  return ok(res, null, "Ticket deleted");
});

module.exports = router;
