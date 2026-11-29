const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar, permitirRoles } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const usuarioController = require('../controllers/usuario.controller');

const router = express.Router();

const reglas = {
  nombre: { requerido: true, maxLength: 120 },
  correo: { requerido: true, tipo: 'email' },
  telefono: { requerido: true, maxLength: 20 },
  id_rol: { requerido: true, tipo: 'numero', entero: true, min: 1 },
  estado: { requerido: true, en: ['activo', 'inactivo'] },
  documento: { maxLength: 20 }
};

router.use(autenticar, permitirRoles('admin'));
router.get('/', asyncHandler(usuarioController.listar));
router.get('/:id', asyncHandler(usuarioController.obtener));
router.post('/', validarCuerpo(reglas), asyncHandler(usuarioController.crear));
router.put('/:id', validarCuerpo(reglas), asyncHandler(usuarioController.actualizar));
router.delete('/:id', asyncHandler(usuarioController.eliminar));

module.exports = router;
