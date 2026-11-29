const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar, permitirRoles } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const categoriaController = require('../controllers/categoria.controller');

const router = express.Router();

const reglas = {
  nombre: { requerido: true, maxLength: 80 },
  descripcion: { requerido: true, maxLength: 300 }
};

router.use(autenticar);
router.get('/', asyncHandler(categoriaController.listar));
router.get('/:id', asyncHandler(categoriaController.obtener));
router.post('/', permitirRoles('admin'), validarCuerpo(reglas), asyncHandler(categoriaController.crear));
router.put('/:id', permitirRoles('admin'), validarCuerpo(reglas), asyncHandler(categoriaController.actualizar));
router.delete('/:id', permitirRoles('admin'), asyncHandler(categoriaController.eliminar));

module.exports = router;
