require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const { connect } = require('./db');

const authRoutes     = require('./routes/auth');
const progressRoutes = require('./routes/progress');

const app = express();

// ── Middleware ──
app.use(cors());
app.use(express.json());

// ── API Routes ──
app.use('/api', authRoutes);
app.use('/api/progress', progressRoutes);
app.get('/api/health', (_, res) => res.json({ status: 'ok', app: 'Vision Way' }));

// ── Static frontend (local dev only — Vercel handles this via vercel.json) ──
if (process.env.NODE_ENV !== 'production') {
  const frontendPath = path.join(__dirname, '..', 'vision-way');
  app.use(express.static(frontendPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendPath, 'index.html'));
    }
  });
}

// ── DB connection (lazy — reused across serverless invocations) ──
let dbConnected = false;
async function ensureDb() {
  if (!dbConnected) {
    await connect();
    dbConnected = true;
  }
}

// Wrap app to ensure DB before handling requests
const handler = async (req, res) => {
  try {
    await ensureDb();
  } catch (err) {
    console.warn('DB unavailable:', err.message);
  }
  app(req, res);
};

// ── Local dev server ──
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  const startServer = () => {
    app.listen(PORT, () => {
      console.log(`Vision Way running at http://localhost:${PORT}`);
    });
  };
  connect().then(startServer).catch(err => {
    console.warn('DB failed — running without database:', err.message);
    startServer();
  });
}

// ── Vercel serverless export ──
module.exports = handler;
