const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar, permitirRoles } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const productoController = require('../controllers/producto.controller');

const router = express.Router();

const reglas = {
  id_categoria: { requerido: true, tipo: 'numero', entero: true, min: 1 },
  nombre: { requerido: true, maxLength: 120 },
  descripcion: { maxLength: 500 },
  precio: {
    requerido: true,
    tipo: 'numero',
    min: 0.01,
    mensajeMin: 'El precio debe ser mayor que 0'
  },
  imagen: { maxLength: 32 },
  disponible: { tipo: 'booleano' }
};

router.use(autenticar);
router.get('/', asyncHandler(productoController.listar));
router.get('/:id', asyncHandler(productoController.obtener));
router.post('/', permitirRoles('admin'), validarCuerpo(reglas), asyncHandler(productoController.crear));
router.put('/:id', permitirRoles('admin'), validarCuerpo(reglas), asyncHandler(productoController.actualizar));
router.delete('/:id', permitirRoles('admin'), asyncHandler(productoController.eliminar));

module.exports = router;
