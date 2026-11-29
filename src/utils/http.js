const AppError = require('./app-error');

/**
 * Lee un id numérico de la ruta.
 * @param {import('express').Request} req
 * @returns {number}
 */
function idDe(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError('Identificador no válido', 400);
  }
  return id;
}

module.exports = { idDe };
