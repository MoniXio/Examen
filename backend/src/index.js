// src/index.js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { validatePayload } from './validate.js';
import { knapsack } from './knapsack.js';

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'tiny'));

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'portafolio-optimizar', version: '1.0.0' });
});

app.post('/optimizar', (req, res) => {
  const v = validatePayload(req.body);
  if (!v.ok) return res.status(400).json({ error: v.error });
  const { capacidad, items } = v;
  const result = knapsack(capacidad, items);
  return res.json(result);
});

// Manejo centralizado de errores
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend escuchando en http://localhost:${PORT}`));