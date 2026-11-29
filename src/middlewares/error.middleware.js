const AppError = require('../utils/app-error');

/**
 * Último middleware: toda falla sale como JSON y con el código HTTP que corresponde.
 * No reenvía el mensaje crudo de MySQL cuando el error es interno.
 * @param {Error & { status?: number, campo?: string, detalles?: object, code?: string, type?: string }} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
function errorMiddleware(err, req, res, _next) {
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Ya existe un registro con esos datos' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(400).json({ error: 'La referencia indicada no existe' });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ error: 'No se puede eliminar porque otros registros lo usan' });
  }
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);

  const cuerpo = {
    error: status >= 500 && !(err instanceof AppError) ? 'Error interno del servidor' : err.message
  };
  if (err.campo) cuerpo.campo = err.campo;
  if (err.detalles) cuerpo.detalles = err.detalles;
  return res.status(status).json(cuerpo);
}

module.exports = { errorMiddleware };
