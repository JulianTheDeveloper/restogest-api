const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar, permitirRoles } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const pedidoController = require('../controllers/pedido.controller');
const { ESTADOS_PEDIDO } = require('../constants/estados');

const router = express.Router();

router.use(autenticar);
router.get('/', asyncHandler(pedidoController.listar));
router.get('/:id', asyncHandler(pedidoController.obtener));
router.post(
  '/',
  permitirRoles('admin', 'mesero'),
  validarCuerpo({
    numero_mesa: {
      requerido: true,
      tipo: 'numero',
      entero: true,
      min: 1,
      mensajeMin: 'La mesa no es válida'
    }
  }),
  asyncHandler(pedidoController.crear)
);
router.patch(
  '/:id/estado',
  validarCuerpo({ estado: { requerido: true, en: ESTADOS_PEDIDO } }),
  asyncHandler(pedidoController.cambiarEstado)
);
router.delete('/:id', permitirRoles('admin'), asyncHandler(pedidoController.eliminar));

module.exports = router;
