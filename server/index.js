const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Rota de exemplo
app.get('/api/exams', (req, res) => {
  res.json({ message: "API funcionando!" });
});

module.exports = app;
