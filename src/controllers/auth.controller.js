const authService = require('../services/auth.service');
const { nombreDeRol } = require('../constants/roles');

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function login(req, res) {
  const resultado = await authService.login(req.body);
  res.json(resultado);
}

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
function perfil(req, res) {
  const usuario = req.usuario;
  res.json({
    usuario: {
      id_usuario: usuario.id_usuario,
      correo: usuario.correo,
      nombre: usuario.nombre,
      rol: usuario.rol,
      rolNombre: nombreDeRol(usuario.rol)
    }
  });
}

module.exports = { login, perfil };
