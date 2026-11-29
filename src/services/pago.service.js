const db = require('../config/db');
const pagoRepo = require('../repositories/pago.repository');
const pedidoRepo = require('../repositories/pedido.repository');
const AppError = require('../utils/app-error');
const { fechaIso } = require('../utils/presentar');
const { transicionPermitida, montoCoincideConTotal } = require('./reglas-pedido.service');

/**
 * @param {object} fila
 */
function presentar(fila) {
  return {
    id_pago: fila.id_pago,
    id_pedido: fila.id_pedido,
    numero_mesa: fila.numero_mesa,
    metodo: fila.metodo,
    monto: Number(fila.monto),
    total: fila.total === undefined ? undefined : Number(fila.total),
    fecha: fechaIso(fila.fecha)
  };
}

async function listar() {
  const filas = await pagoRepo.listar();
  return filas.map(presentar);
}

/**
 * Cobra un pedido servido y lo deja en pagado dentro de la misma transacción.
 * @param {{ rol: string }} usuario
 * @param {{ id_pedido: number, metodo: string, monto: number }} datos
 */
async function registrar(usuario, datos) {
  const pedido = await pedidoRepo.buscarPorId(datos.id_pedido);
  if (!pedido) throw new AppError('Pedido no encontrado', 404, { campo: 'pedido' });
  if (pedido.estado !== 'servido') {
    throw new AppError('El pedido ya no está disponible para cobrar', 400, { campo: 'pedido' });
  }
  const existente = await pagoRepo.buscarPorPedido(pedido.id_pedido);
  if (existente) {
    throw new AppError('El pedido ya tiene un pago', 409, { campo: 'pedido' });
  }
  montoCoincideConTotal(pedido.total, datos.monto);
  transicionPermitida(pedido.estado, 'pagado', usuario.rol);

  const idPago = await db.withTransaction(async ({ query }) => {
    const id = await pagoRepo.insertar(
      { idPedido: pedido.id_pedido, metodo: datos.metodo, monto: Number(datos.monto) },
      query
    );
    await pedidoRepo.actualizarEstado(pedido.id_pedido, 'pagado', query);
    return id;
  });

  return { mensaje: 'Pago registrado', id_pago: idPago, id_pedido: pedido.id_pedido };
}

module.exports = { listar, registrar };
