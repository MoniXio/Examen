const express = require('express');
const app = express();

app.use(express.json());

app.post('/optimize', (req, res) => {
  const { capacity, projects } = req.body;

  // Ejemplo: devolver lo mismo (lógica de knapsack se puede agregar luego)
  res.json({
    capacity,
    projects,
    message: 'Optimización pendiente de implementar'
  });
});

app.listen(3000, () => {
  console.log('Servidor escuchando en http://localhost:3000');
});
