const db = require('../config/db');

async function listar() {
  return db.query(
    `SELECT pg.id_pago, pg.id_pedido, pg.metodo, pg.monto, pg.fecha, p.numero_mesa, p.total
     FROM pagos pg
     JOIN pedidos p ON p.id_pedido = pg.id_pedido
     ORDER BY pg.fecha DESC, pg.id_pago DESC`
  );
}

/** @param {number} idPedido */
async function buscarPorPedido(idPedido) {
  const filas = await db.query(
    'SELECT id_pago, id_pedido, metodo, monto, fecha FROM pagos WHERE id_pedido = ? LIMIT 1',
    [idPedido]
  );
  return filas[0] || null;
}

/**
 * @param {{ idPedido: number, metodo: string, monto: number }} datos
 * @param {Function} queryFn
 */
async function insertar(datos, queryFn) {
  const resultado = await queryFn(
    'INSERT INTO pagos (id_pedido, metodo, monto) VALUES (?, ?, ?)',
    [datos.idPedido, datos.metodo, datos.monto]
  );
  return resultado.insertId;
}

module.exports = { listar, buscarPorPedido, insertar };
