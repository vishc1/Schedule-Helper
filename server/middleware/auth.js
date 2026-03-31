const db = require('../db');

function requireAuth(req, res, next) {
  const username = req.headers['x-username'];
  if (!username) return res.status(401).json({ error: 'x-username header required' });

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) return res.status(401).json({ error: 'User not found' });

  req.user = user;
  next();
}

module.exports = requireAuth;
