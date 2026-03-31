const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/stats/monthly?year=YYYY
// Returns one row per month: class_count, total_minutes, unique_subjects
router.get('/monthly', (req, res) => {
  const year = req.query.year || new Date().getFullYear().toString();

  const rows = db
    .prepare(
      `SELECT
         strftime('%Y-%m', class_date)  AS month,
         COUNT(*)                       AS class_count,
         COALESCE(SUM(duration_minutes), 0) AS total_minutes,
         COUNT(DISTINCT subject)        AS unique_subjects
       FROM classes
       WHERE user_id = ? AND strftime('%Y', class_date) = ?
       GROUP BY month
       ORDER BY month`
    )
    .all(req.user.id, year);

  res.json(rows);
});

// GET /api/stats/summary?month=YYYY-MM
// Per-subject breakdown for one month
router.get('/summary', (req, res) => {
  const { month } = req.query;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'month query param required (YYYY-MM)' });
  }

  const rows = db
    .prepare(
      `SELECT
         subject,
         COUNT(*)                        AS class_count,
         COALESCE(SUM(duration_minutes), 0) AS total_minutes
       FROM classes
       WHERE user_id = ? AND class_date LIKE ?
       GROUP BY subject
       ORDER BY class_count DESC`
    )
    .all(req.user.id, `${month}%`);

  res.json(rows);
});

// GET /api/stats/profile - full profile summary (total classes, total minutes, member since)
router.get('/profile', (req, res) => {
  const totals = db
    .prepare(
      `SELECT
         COUNT(*)                        AS total_classes,
         COALESCE(SUM(duration_minutes), 0) AS total_minutes,
         COUNT(DISTINCT subject)         AS total_subjects,
         MIN(class_date)                 AS first_class,
         MAX(class_date)                 AS last_class
       FROM classes
       WHERE user_id = ?`
    )
    .get(req.user.id);

  res.json({ user: req.user, totals });
});

module.exports = router;
