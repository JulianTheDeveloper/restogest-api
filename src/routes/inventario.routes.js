const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar, permitirRoles } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const inventarioController = require('../controllers/inventario.controller');

const router = express.Router();

router.use(autenticar);
router.get('/', asyncHandler(inventarioController.listar));
router.put(
  '/:id',
  permitirRoles('admin'),
  validarCuerpo({
    stock: {
      requerido: true,
      tipo: 'numero',
      entero: true,
      min: 0,
      mensajeMin: 'El stock no puede ser negativo'
    },
    stock_minimo: {
      requerido: true,
      tipo: 'numero',
      entero: true,
      min: 0,
      mensajeMin: 'El stock mínimo no puede ser negativo'
    }
  }),
  asyncHandler(inventarioController.ajustar)
);

module.exports = router;
