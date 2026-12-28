# Macro Materiales: panel de gestión

Pedidos, despachos, costos, utilidad y publicidad en una sola página. HTML, CSS y JavaScript sin compilación.

- `calculos.js`: reglas de negocio (peso, IVA, costo, utilidad, estados). Se prueban con `node --test`.
- `piezas.js`: imágenes para redes, lista de precios y remisión, dibujadas en canvas.
- `app.js`: pantallas y guardado. En Claude usa la base de datos del artefacto; abierta por fuera guarda solo en el navegador (modo de prueba).

Para verla: `python3 -m http.server` y abre `http://localhost:8000`.

Este repositorio es público: no subas precios, costos ni datos de clientes o conductores.
