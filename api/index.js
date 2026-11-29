/**
 * Entrada en Vercel. Exporta Express sin abrir un puerto:
 * la plataforma invoca esta función en cada petición a /api.
 * En local se usa server.js.
 */
require('dotenv').config();
const app = require('../src/app');

module.exports = app;
