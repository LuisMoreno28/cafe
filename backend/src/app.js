const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta de prueba (health check)
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

module.exports = app;
