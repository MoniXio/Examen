# Optimizador de Portafolio 

Microservicio que recibe una capacidad (presupuesto) y una lista de proyectos (peso=costo, ganancia=beneficio) y retorna la combinación óptima.

## Requisitos
- Node.js 18+ y npm
- (Opcional) Docker 24+

## Estructura del proyecto 
portafolio-optimizador/
├─ backend/
│ ├─ src/
│ │ ├─ index.js # servidor Express + rutas /health, /optimizar, /optimize
│ │ ├─ knapsack.js # algoritmo 0/1 Knapsack + reconstrucción
│ │ └─ validate.js # validaciones (Joi) ES/EN
│ ├─ test/
│ │ └─ knapsack.test.js
│ ├─ openapi.yaml # especificación OpenAPI 3.0
│ ├─ package.json
│ ├─ .dockerignore
│ └─ Dockerfile
├─ frontend/
│ └─ index.html # UI con Tailwind + Chart.js (consume /optimizar)
└─ README.md
## Cómo ejecutar local

```bash
# 1) Backend
cd backend
npm install
npm test   # opcional, ejecuta pruebas
npm start  # levanta en http://localhost:3000
##Pruebas
cd backend
npm test
Éxito: selección óptima para capacidad > 0.

Capacidad = 0: ganancia_total = 0, sin seleccionados.

Pesos/ganancias = 0: válidos; si mejora el beneficio y cabe, se elige.

Validación: rechaza tipos no válidos, negativos y arrays vacíos (HTTP 400).
const { optimizeKnapsack } = require("../src/knapsack");

test("elige combinación óptima", () => {
  const capacity = 50;
  const projects = [
    { id: 1, cost: 10, benefit: 60 },
    { id: 2, cost: 20, benefit: 100 },
    { id: 3, cost: 30, benefit: 120 }
  ];
  const r = optimizeKnapsack(capacity, projects);
  expect(r.totalBenefit).toBe(220);
  expect(r.totalCost).toBe(50);
  expect(r.selected.map(p => p.id).sort()).toEqual([2, 3]);
});

## API (OpenAPI)
Archivo: backend/openapi.yaml (OpenAPI 3.0)
Describe GET /health, POST /optimizar, POST /optimize, esquemas de request/response y validaciones.
##Docker 
Probar salud: http://localhost:3000/health
Si el puerto 3000 está ocupado:
Liberar: netstat -ano | findstr :3000 → taskkill /PID <PID> /F
O publicar otro puerto: docker run -p 4000:3000 ... y usar http://localhost:4000


# fronent 
Frontend

Abrir frontend/index.html con doble clic (no requiere servidor estático).
Campo “URL del Backend”: usa http://localhost:3000.
Ingresar Capacidad y proyectos (ID, Costo, Ganancia).
Clic Calcular → se muestran resultados en una card, tabla y un gráfico (Chart.js).