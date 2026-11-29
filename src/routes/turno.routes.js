const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar, permitirRoles } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const turnoController = require('../controllers/turno.controller');

const router = express.Router();

const reglas = {
  id_usuario: { requerido: true, tipo: 'numero', entero: true, min: 1 },
  fecha: { requerido: true, maxLength: 10 },
  hora_inicio: { requerido: true, maxLength: 5 },
  hora_fin: { requerido: true, maxLength: 5 }
};

router.use(autenticar, permitirRoles('admin'));
router.get('/', asyncHandler(turnoController.listar));
router.post('/', validarCuerpo(reglas), asyncHandler(turnoController.crear));
router.put('/:id', validarCuerpo(reglas), asyncHandler(turnoController.actualizar));
router.delete('/:id', asyncHandler(turnoController.eliminar));

module.exports = router;
