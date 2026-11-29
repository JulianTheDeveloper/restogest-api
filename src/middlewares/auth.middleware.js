const jwt = require('jsonwebtoken');
const AppError = require('../utils/app-error');

/**
 * Exige `Authorization: Bearer <token>` y deja el payload en `req.usuario`.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function autenticar(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.startsWith('Bearer ') ? encabezado.slice(7).trim() : '';
  if (!token) return next(new AppError('No autenticado', 401));

  const secreto = process.env.JWT_SECRET;
  if (!secreto) return next(new AppError('Falta la configuración JWT_SECRET', 500));

  try {
    req.usuario = jwt.verify(token, secreto);
    return next();
  } catch (error) {
    return next(new AppError('Token inválido o expirado', 401));
  }
}

/**
 * Debe ir después de `autenticar`. Deja pasar solo los roles indicados.
 * @param {...string} roles Códigos: admin, mesero, cocina, cajero.
 */
function permitirRoles(...roles) {
  return function verificarRol(req, res, next) {
    if (!req.usuario) return next(new AppError('No autenticado', 401));
    if (!roles.includes(req.usuario.rol)) {
      return next(new AppError('No tienes permiso para esta acción', 403));
    }
    return next();
  };
}

module.exports = { autenticar, permitirRoles };
