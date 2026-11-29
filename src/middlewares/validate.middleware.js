const AppError = require('../utils/app-error');

/**
 * Valida y normaliza `req.body`. Los números quedan como number.
 * @param {Record<string, {
 *   requerido?: boolean,
 *   tipo?: 'email'|'numero'|'booleano',
 *   min?: number,
 *   entero?: boolean,
 *   en?: any[],
 *   maxLength?: number,
 *   mensajeMin?: string,
 *   crudo?: boolean
 * }>} reglas
 */
function validarCuerpo(reglas) {
  return function validar(req, res, next) {
    const cuerpo = req.body && typeof req.body === 'object' ? req.body : {};
    const errores = {};

    Object.entries(reglas).forEach(([campo, regla]) => {
      let valor = cuerpo[campo];
      if (typeof valor === 'string' && !regla.crudo) valor = valor.trim();
      const vacio = valor === undefined || valor === null || valor === '';

      if (regla.requerido && vacio) {
        errores[campo] = 'Este campo es obligatorio';
        return;
      }
      if (vacio) return;

      if (regla.tipo === 'email') {
        const correo = String(valor).toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
          errores[campo] = 'Ingresa un correo válido';
          return;
        }
        cuerpo[campo] = correo;
        return;
      }

      if (regla.tipo === 'numero') {
        const numero = Number(valor);
        if (!Number.isFinite(numero)) {
          errores[campo] = 'Ingresa un número válido';
          return;
        }
        if (regla.entero && !Number.isInteger(numero)) {
          errores[campo] = 'Ingresa un número entero';
          return;
        }
        if (regla.min !== undefined && numero < regla.min) {
          errores[campo] = regla.mensajeMin || 'El valor no es válido';
          return;
        }
        cuerpo[campo] = numero;
        return;
      }

      if (regla.tipo === 'booleano') {
        cuerpo[campo] = valor === true || valor === 1 || valor === '1' || valor === 'true';
        return;
      }

      if (regla.en && !regla.en.includes(valor)) {
        errores[campo] = 'Valor no permitido';
        return;
      }

      if (regla.maxLength && String(valor).length > regla.maxLength) {
        errores[campo] = `Máximo ${regla.maxLength} caracteres`;
        return;
      }

      if (typeof valor === 'string') cuerpo[campo] = valor;
    });

    if (Object.keys(errores).length) {
      const campo = Object.keys(errores)[0];
      return next(new AppError(errores[campo], 400, { campo, detalles: errores }));
    }

    req.body = cuerpo;
    return next();
  };
}

module.exports = { validarCuerpo };
