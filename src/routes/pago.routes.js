const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar, permitirRoles } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const pagoController = require('../controllers/pago.controller');
const { METODOS_PAGO } = require('../constants/estados');

const router = express.Router();

router.use(autenticar);
router.get('/', permitirRoles('admin', 'cajero'), asyncHandler(pagoController.listar));
router.post(
  '/',
  permitirRoles('admin', 'cajero'),
  validarCuerpo({
    id_pedido: { requerido: true, tipo: 'numero', entero: true, min: 1 },
    metodo: { requerido: true, en: METODOS_PAGO },
    monto: {
      requerido: true,
      tipo: 'numero',
      min: 1,
      mensajeMin: 'El monto debe ser mayor que 0'
    }
  }),
  asyncHandler(pagoController.registrar)
);

module.exports = router;
