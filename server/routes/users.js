const express = require('express');
const db = require('../db');

const router = express.Router();

// Create or fetch user (acts as login)
router.post('/', (req, res) => {
  const { username, display_name } = req.body;
  if (!username || typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({ error: 'username is required' });
  }

  const clean = username.trim();
  let user = db.prepare('SELECT * FROM users WHERE username = ?').get(clean);

  if (!user) {
    const result = db
      .prepare('INSERT INTO users (username, display_name) VALUES (?, ?)')
      .run(clean, display_name?.trim() || null);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(result.lastInsertRowid));
  }

  res.json(user);
});

// Fetch a single profile by username
router.get('/:username', (req, res) => {
  const user = db
    .prepare('SELECT * FROM users WHERE username = ?')
    .get(req.params.username);

  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

module.exports = router;
