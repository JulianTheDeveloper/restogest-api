const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const routes = require('./routes');
const { precalentar } = require('./config/db');
const { asyncHandler } = require('./utils/async-handler');
const { errorMiddleware } = require('./middlewares/error.middleware');

const app = express();

app.use(
  helmet({
    strictTransportSecurity: false,
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"]
      }
    }
  })
);
app.use(cors());
app.use(express.json());

app.get('/api/salud', (req, res) => {
  res.json({ ok: true, servicio: 'restogest' });
});

/**
 * Salud con la base: abre o reutiliza el pool y responde cuánto tardó.
 * La usa el flujo de mantenimiento en caliente para que la función no se enfríe.
 */
app.get(
  '/api/salud/base',
  asyncHandler(async (req, res) => {
    const ms = await precalentar();
    res.json({ ok: true, servicio: 'restogest', base: 'conectada', primera_consulta_ms: ms });
  })
);

app.use('/api', routes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use(errorMiddleware);

module.exports = app;
