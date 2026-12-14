const express = require('express');
const { asyncHandler } = require('../utils/async-handler');
const { autenticar } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.post(
  '/login',
  validarCuerpo({
    correo: { requerido: true, tipo: 'email' },
    clave: { requerido: true, crudo: true, maxLength: 100 },
    // Opcional. El servicio no lo usa: el rol sale de la cuenta.
    rol: { maxLength: 40 }
  }),
  asyncHandler(authController.login)
);

router.get('/perfil', autenticar, authController.perfil);

module.exports = router;
