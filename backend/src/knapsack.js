// src/knapsack.js
/**
 * 0/1 knapsack con reconstrucción de solución.
 * items: [{ nombre: string, peso: number, ganancia: number }]
 * capacidad: number (entero >= 0)
 * Retorna: { seleccionados: string[], ganancia_total: number, peso_total: number }
 */
export function knapsack(capacidad, items) {
  const n = items.length;
  const W = Math.max(0, Math.floor(capacidad));

  // DP[i][w] = mejor ganancia usando primeros i items con capacidad w
  const DP = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const { peso, ganancia } = items[i - 1];
    const wi = Math.max(0, Math.floor(peso));
    const vi = Math.floor(ganancia);

    for (let w = 0; w <= W; w++) {
      // Opción: no tomar el item i-1
      DP[i][w] = DP[i - 1][w];
      // Opción: tomarlo si cabe
      if (wi <= w) {
        const cand = DP[i - 1][w - wi] + vi;
        if (cand > DP[i][w]) DP[i][w] = cand;
      }
    }
  }

  // Reconstrucción de elegidos
  let w = W;
  const elegidos = [];
  for (let i = n; i >= 1; i--) {
    if (DP[i][w] !== DP[i - 1][w]) {
      // Se tomó el item i-1
      elegidos.push(items[i - 1]);
      w -= Math.max(0, Math.floor(items[i - 1].peso));
    }
  }
  elegidos.reverse();

  const seleccionados = elegidos.map((it) => it.nombre);
  const ganancia_total = elegidos.reduce((acc, it) => acc + Math.floor(it.ganancia), 0);
  const peso_total = elegidos.reduce((acc, it) => acc + Math.max(0, Math.floor(it.peso)), 0);

  return { seleccionados, ganancia_total, peso_total };
}