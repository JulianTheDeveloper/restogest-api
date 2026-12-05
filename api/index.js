/**
 * Entrada en Vercel. Exporta Express sin abrir un puerto:
 * la plataforma invoca esta función en cada petición a /api.
 * En local se usa server.js.
 */
require('dotenv').config();
const app = require('../src/app');
const { precalentar } = require('../src/config/db');

// Abre la conexión a la base mientras la función arranca, no cuando llega el primer login.
// Si falla, no se tumba la función: la primera consulta real lo intentará de nuevo.
if (process.env.DB_HOST) {
  precalentar().catch(() => {});
}

module.exports = app;
