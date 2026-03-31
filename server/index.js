const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const requireAuth = require('./middleware/auth');

const usersRouter = require('./routes/users');
const classesRouter = require('./routes/classes');
const statsRouter = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'] }));
app.use(express.json());

// Public API
app.use('/api/users', usersRouter);

// Protected API
app.use('/api/classes', requireAuth, classesRouter);
app.use('/api/stats', requireAuth, statsRouter);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Serve the built React app (production mode)
const distPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  // Send index.html for any non-API route (SPA fallback)
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  const distExists = fs.existsSync(distPath);
  console.log(`Schedule Helper running on http://localhost:${PORT}`);
  if (distExists) {
    console.log(`  Website: http://localhost:${PORT}`);
  } else {
    console.log(`  API only (run 'npm run build' in client/ to serve the website too)`);
  }
});
