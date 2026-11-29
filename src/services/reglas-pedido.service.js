const AppError = require('../utils/app-error');
const { ESTADOS_PEDIDO, TRANSICIONES, ROLES_PARA_ESTADO } = require('../constants/estados');

/**
 * Suma precio por cantidad de cada línea del pedido.
 * @param {{ precio: number, cantidad: number }[]} lineas
 * @returns {number}
 */
function calcularTotal(lineas) {
  if (!Array.isArray(lineas)) {
    throw new AppError('El detalle del pedido no es válido', 400);
  }

  const total = lineas.reduce((suma, linea) => {
    const precio = Number(linea.precio);
    const cantidad = Number(linea.cantidad);
    if (!Number.isFinite(precio) || precio < 0) {
      throw new AppError('El precio de un producto no es válido', 400);
    }
    if (!Number.isInteger(cantidad) || cantidad < 1) {
      throw new AppError('La cantidad debe ser un entero mayor que 0', 400);
    }
    return suma + precio * cantidad;
  }, 0);

  return Math.round(total * 100) / 100;
}

/**
 * Comprueba que el estado nuevo sea el siguiente paso y que el rol pueda aplicarlo.
 * @param {string} estadoActual
 * @param {string} estadoNuevo
 * @param {string} rol
 * @returns {true}
 */
function transicionPermitida(estadoActual, estadoNuevo, rol) {
  if (!ESTADOS_PEDIDO.includes(estadoNuevo)) {
    throw new AppError('Estado no válido', 400);
  }
  const siguientes = TRANSICIONES[estadoActual] || [];
  if (!siguientes.includes(estadoNuevo)) {
    throw new AppError('Transición de estado no permitida', 400);
  }
  const roles = ROLES_PARA_ESTADO[estadoNuevo] || [];
  if (!roles.includes(rol)) {
    throw new AppError('Tu rol no puede aplicar este estado', 403);
  }
  return true;
}

/**
 * El cobro queda por el total exacto del pedido.
 * @param {number} total
 * @param {number} monto
 * @returns {true}
 */
function montoCoincideConTotal(total, monto) {
  const esperado = Math.round(Number(total) * 100);
  const recibido = Math.round(Number(monto) * 100);
  if (!Number.isFinite(recibido) || recibido <= 0) {
    throw new AppError('El monto debe ser mayor que 0', 400, { campo: 'monto' });
  }
  if (esperado !== recibido) {
    throw new AppError('El monto debe ser igual al total del pedido', 400, { campo: 'monto' });
  }
  return true;
}

module.exports = { calcularTotal, transicionPermitida, montoCoincideConTotal };
