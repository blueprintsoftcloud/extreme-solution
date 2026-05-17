require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

connectDB();

const app = express();

// CORS — allow same origin in prod, all origins in dev
const allowedOrigins = process.env.CLIENT_URL
  ? [process.env.CLIENT_URL]
  : true; // allow all in development
app.use(cors({ origin: allowedOrigins, credentials: true }));

app.use(express.json());

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/users',     require('./routes/users'));
app.use('/api/jobs',      require('./routes/jobs'));
app.use('/api/brands',    require('./routes/brands'));
app.use('/api/lookups',   require('./routes/lookups'));
app.use('/api/customers', require('./routes/customers'));
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// ── Serve React frontend (production) ────────────────────────────────────────
const clientPath = path.join(__dirname, 'client');
app.use(express.static(clientPath));

// All non-API routes → hand off to React Router
app.get('*', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
