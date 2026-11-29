const express = require('express');
const authRoutes = require('./auth.routes');
const rolRoutes = require('./rol.routes');
const productoRoutes = require('./producto.routes');
const categoriaRoutes = require('./categoria.routes');
const inventarioRoutes = require('./inventario.routes');
const usuarioRoutes = require('./usuario.routes');
const pedidoRoutes = require('./pedido.routes');
const pagoRoutes = require('./pago.routes');
const turnoRoutes = require('./turno.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/roles', rolRoutes);
router.use('/productos', productoRoutes);
router.use('/categorias', categoriaRoutes);
router.use('/inventario', inventarioRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/pedidos', pedidoRoutes);
router.use('/pagos', pagoRoutes);
router.use('/turnos', turnoRoutes);

module.exports = router;
