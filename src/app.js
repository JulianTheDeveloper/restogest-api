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

/**
 * Pantallas en frontend/<seccion>.html. Se abren como /seccion, sin .html
 * y sin /pages/, igual que cleanUrls en Vercel. El refresco cae en la misma
 * dirección en local y en el despliegue.
 */
const SECCIONES = [
  'login',
  'dashboard',
  'nuevo-pedido',
  'pedidos',
  'cocina',
  'pagos',
  'productos',
  'categorias',
  'inventario',
  'usuarios',
  'turnos'
];

function destinoDeSeccion(nombre) {
  const limpio = String(nombre || '')
    .replace(/\.html$/i, '')
    .toLowerCase();
  return SECCIONES.includes(limpio) ? `/${limpio}` : '/login';
}

app.get('/', (req, res) => {
  res.redirect(302, '/login');
});

app.get(['/index', '/index.html'], (req, res) => {
  res.redirect(302, '/login');
});

app.get(['/pages', '/pages/'], (req, res) => {
  res.redirect(302, '/login');
});

app.get('/pages/:nombre', (req, res) => {
  res.redirect(302, destinoDeSeccion(req.params.nombre));
});

app.get('/:seccion', (req, res, next) => {
  const crudo = String(req.params.seccion || '');
  const nombre = crudo.replace(/\.html$/i, '').toLowerCase();
  if (!SECCIONES.includes(nombre)) return next();
  if (crudo !== nombre) {
    res.redirect(302, `/${nombre}`);
    return;
  }
  res.sendFile(path.join(__dirname, '..', 'frontend', `${nombre}.html`));
});

app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use(errorMiddleware);

module.exports = app;
