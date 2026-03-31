const express = require('express');
const cors = require('cors');
const requireAuth = require('./middleware/auth');

const usersRouter = require('./routes/users');
const classesRouter = require('./routes/classes');
const statsRouter = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'] }));
app.use(express.json());

// Public
app.use('/api/users', usersRouter);

// Protected
app.use('/api/classes', requireAuth, classesRouter);
app.use('/api/stats', requireAuth, statsRouter);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Schedule Helper API running on http://localhost:${PORT}`);
});
