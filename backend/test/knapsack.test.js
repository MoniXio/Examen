// test/knapsack.test.js
import request from 'supertest';
import express from 'express';
import { knapsack } from '../src/knapsack.js';
import { validatePayload } from '../src/validate.js';

// Mini app para testear endpoint sin levantar servidor aparte
function makeApp() {
  const app = express();
  app.use(express.json());
  app.post('/optimizar', (req, res) => {
    const v = validatePayload(req.body);
    if (!v.ok) return res.status(400).json({ error: v.error });
    return res.json(knapsack(v.capacidad, v.items));
  });
  return app;
}

describe('knapsack core', () => {
  test('Ejemplo base (A-D, capacidad 10000) => A+C+D', () => {
    const capacidad = 10000;
    const items = [
      { nombre: 'A', peso: 2000, ganancia: 1500 },
      { nombre: 'B', peso: 4000, ganancia: 3500 },
      { nombre: 'C', peso: 5000, ganancia: 4000 },
      { nombre: 'D', peso: 3000, ganancia: 2500 },
    ];
    const r = knapsack(capacidad, items);
    expect(r.ganancia_total).toBe(8000);
    expect(r.peso_total).toBe(10000);
    expect(r.seleccionados.sort()).toEqual(['A', 'C', 'D'].sort());
  });

  test('Capacidad 0 => nada', () => {
    const r = knapsack(0, [
      { nombre: 'X', peso: 1, ganancia: 100 },
    ]);
    expect(r.ganancia_total).toBe(0);
    expect(r.peso_total).toBe(0);
    expect(r.seleccionados).toEqual([]);
  });

  test('Peso 0 con ganancia > 0 (0/1, tomar una vez)', () => {
    const r = knapsack(5, [
      { nombre: 'Z', peso: 0, ganancia: 10 },
      { nombre: 'Y', peso: 5, ganancia: 5 },
    ]);
    expect(r.ganancia_total).toBe(15);
    expect(r.peso_total).toBe(5);
    expect(r.seleccionados.sort()).toEqual(['Z', 'Y'].sort());
  });
});

describe('endpoint /optimizar', () => {
  const app = makeApp();

  test('Caso de éxito 2 (claves saneadas nombre:)', async () => {
    const payload = {
      capacidad: 8000,
      objetos: [
        { 'nombre:': 'Acción_X', peso: 1000, ganancia: 800 },
        { 'nombre:': 'Acción_Y', peso: 2500, ganancia: 2200 },
        { 'nombre:': 'Acción_Z', peso: 3000, ganancia: 2800 },
        { 'nombre:': 'Bono_P', peso: 4000, ganancia: 3000 },
        { 'nombre:': 'Bono_Q', peso: 1500, ganancia: 1200 },
      ],
    };
    const res = await request(app).post('/optimizar').send(payload);
    expect(res.status).toBe(200);
    const { ganancia_total, peso_total, seleccionados } = res.body;
    expect(ganancia_total).toBe(6200);
    expect(peso_total).toBe(7000);
    expect(seleccionados.sort()).toEqual(['Acción_Y', 'Acción_Z', 'Bono_Q'].sort());
  });

  test('Caso de éxito 3 (bajo costo / alta rentabilidad)', async () => {
    const payload = {
      capacidad: 5000,
      objetos: [
        { 'nombre:': 'Cripto_1', peso: 500, ganancia: 700 },
        { 'nombre:': 'Cripto_2', peso: 800, ganancia: 1000 },
        { 'nombre:': 'ETF_1', peso: 1500, ganancia: 1300 },
        { 'nombre:': 'ETF_2', peso: 2000, ganancia: 1800 },
        { 'nombre:': 'NFT_Alpha', peso: 3000, ganancia: 2500 },
      ],
    };
    const res = await request(app).post('/optimizar').send(payload);
    expect(res.status).toBe(200);
    const { ganancia_total, peso_total, seleccionados } = res.body;
    expect(ganancia_total).toBe(4800);
    expect(peso_total).toBe(4800);
    expect(seleccionados.sort()).toEqual(['Cripto_1', 'Cripto_2', 'ETF_2', 'ETF_1'].sort());
  });

  test('Validación: capacidad negativa', async () => {
    const res = await request(app).post('/optimizar').send({ capacidad: -1, objetos: [] });
    expect(res.status).toBe(400);
  });

  test('Validación: objeto sin nombre', async () => {
    const res = await request(app).post('/optimizar').send({
      capacidad: 10,
      objetos: [{ peso: 1, ganancia: 1 }],
    });
    expect(res.status).toBe(400);
  });
});