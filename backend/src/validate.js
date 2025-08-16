// src/validate.js

/** Sanea claves como "nombre:", "ganancia:", "peso:" -> sin ":" */
function normalizeKeys(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = k.replace(/:\s*$/g, '').trim();
    out[key] = v;
  }
  return out;
}

export function validatePayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Cuerpo inválido: se espera JSON.' };
  }

  // Aceptamos clave capacidad incluso si viene como string convertible a número
  const capacidad = Number(body.capacidad);
  if (!Number.isFinite(capacidad) || capacidad < 0 || !Number.isInteger(capacidad)) {
    return { ok: false, error: 'capacidad debe ser un entero >= 0.' };
  }

  if (!Array.isArray(body.objetos)) {
    return { ok: false, error: 'objetos debe ser un arreglo de proyectos.' };
  }
  if (body.objetos.length === 0) {
    return { ok: false, error: 'objetos no debe estar vacío.' };
  }

  const items = [];
  for (let i = 0; i < body.objetos.length; i++) {
    const raw = normalizeKeys(body.objetos[i]);
    const { nombre, peso, ganancia } = raw;

    if (typeof nombre !== 'string' || nombre.trim() === '') {
      return { ok: false, error: `Item ${i}: nombre debe ser string no vacío.` };
    }
    if (!Number.isFinite(Number(peso)) || Number(peso) < 0 || !Number.isInteger(Number(peso))) {
      return { ok: false, error: `Item ${i} (${nombre}): peso debe ser entero >= 0.` };
    }
    if (!Number.isFinite(Number(ganancia)) || !Number.isInteger(Number(ganancia))) {
      return { ok: false, error: `Item ${i} (${nombre}): ganancia debe ser entero.` };
    }

    items.push({ nombre: nombre.trim(), peso: Number(peso), ganancia: Number(ganancia) });
  }

  // Opcional: quitar duplicados por nombre manteniendo el de mayor ganancia
  const seen = new Map();
  for (const it of items) {
    if (!seen.has(it.nombre)) seen.set(it.nombre, it);
    else {
      const prev = seen.get(it.nombre);
      if (it.ganancia > prev.ganancia) seen.set(it.nombre, it);
    }
  }

  return { ok: true, capacidad: Number(capacidad), items: Array.from(seen.values()) };
}