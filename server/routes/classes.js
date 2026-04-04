const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/classes?month=YYYY-MM
// Returns all classes for the authenticated user in the given month
router.get('/', (req, res) => {
  const { month } = req.query; // expected format: YYYY-MM
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'month query param required (YYYY-MM)' });
  }

  const rows = db
    .prepare(
      `SELECT * FROM classes
       WHERE user_id = ? AND class_date LIKE ?
       ORDER BY class_date, start_time`
    )
    .all(req.user.id, `${month}%`);

  // Group by date for convenient calendar rendering
  const grouped = {};
  for (const row of rows) {
    if (!grouped[row.class_date]) grouped[row.class_date] = [];
    grouped[row.class_date].push(row);
  }

  res.json({ classes: rows, grouped });
});

// GET /api/classes/:id
router.get('/:id', (req, res) => {
  const cls = db
    .prepare('SELECT * FROM classes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!cls) return res.status(404).json({ error: 'Class not found' });
  res.json(cls);
});

// POST /api/classes - log a class (must be today or in the past)
router.post('/', (req, res) => {
  const { subject, class_date, start_time, duration_minutes, notes } = req.body;

  if (!subject?.trim()) return res.status(400).json({ error: 'subject is required' });
  if (!class_date || !/^\d{4}-\d{2}-\d{2}$/.test(class_date)) {
    return res.status(400).json({ error: 'class_date is required (YYYY-MM-DD)' });
  }

  // Server-side check: date must not be in the future
  const today = new Date().toISOString().split('T')[0];
  if (class_date > today) {
    return res.status(400).json({ error: 'Cannot log a class for a future date' });
  }

  const result = db
    .prepare(
      `INSERT INTO classes (user_id, subject, class_date, start_time, duration_minutes, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user.id,
      subject.trim(),
      class_date,
      start_time || null,
      duration_minutes ? parseInt(duration_minutes, 10) : null,
      notes?.trim() || null
    );

  const created = db.prepare('SELECT * FROM classes WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json(created);
});

// PUT /api/classes/:id
router.put('/:id', (req, res) => {
  const cls = db
    .prepare('SELECT * FROM classes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!cls) return res.status(404).json({ error: 'Class not found' });

  const { subject, class_date, start_time, duration_minutes, notes } = req.body;

  if (class_date) {
    const today = new Date().toISOString().split('T')[0];
    if (class_date > today) {
      return res.status(400).json({ error: 'Cannot set a future date' });
    }
  }

  db.prepare(
    `UPDATE classes
     SET subject = ?, class_date = ?, start_time = ?, duration_minutes = ?, notes = ?,
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    subject?.trim() ?? cls.subject,
    class_date ?? cls.class_date,
    start_time !== undefined ? start_time || null : cls.start_time,
    duration_minutes !== undefined
      ? duration_minutes ? parseInt(duration_minutes, 10) : null
      : cls.duration_minutes,
    notes !== undefined ? notes?.trim() || null : cls.notes,
    cls.id
  );

  const updated = db.prepare('SELECT * FROM classes WHERE id = ?').get(cls.id);
  res.json(updated);
});

// DELETE /api/classes/:id
router.delete('/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM classes WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);

  if (result.changes === 0) return res.status(404).json({ error: 'Class not found' });
  res.json({ success: true });
});

module.exports = router;
