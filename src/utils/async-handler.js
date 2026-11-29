/**
 * Pasa los rechazos de una ruta async al middleware de errores.
 * @param {(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => Promise<unknown>} controlador
 */
function asyncHandler(controlador) {
  return function manejar(req, res, next) {
    Promise.resolve(controlador(req, res, next)).catch(next);
  };
}

module.exports = { asyncHandler };
