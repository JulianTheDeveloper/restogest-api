const db = require('../config/db');

const SELECT = `SELECT p.id_pedido, p.id_usuario, p.numero_mesa, p.fecha, p.estado, p.total,
  TRIM(CONCAT(u.nombres, ' ', IFNULL(u.apellidos, ''))) AS mesero_nombre
  FROM pedidos p
  JOIN usuarios u ON u.id_usuario = p.id_usuario`;

/**
 * @param {number|null} idUsuario Si viene, solo los pedidos de ese mesero.
 */
async function listar(idUsuario = null) {
  return db.query(
    `${SELECT} WHERE (? IS NULL OR p.id_usuario = ?) ORDER BY p.fecha DESC, p.id_pedido DESC`,
    [idUsuario, idUsuario]
  );
}

/** @param {number} id */
async function buscarPorId(id) {
  const filas = await db.query(`${SELECT} WHERE p.id_pedido = ?`, [id]);
  return filas[0] || null;
}

/** @param {number[]} ids */
async function detallesDe(ids) {
  if (!ids.length) return [];
  return db.query(
    `SELECT d.id_detalle, d.id_pedido, d.id_producto, d.cantidad, d.precio_unitario,
            (d.cantidad * d.precio_unitario) AS subtotal, pr.nombre, pr.imagen
     FROM detalle_pedido d
     JOIN productos pr ON pr.id_producto = d.id_producto
     WHERE d.id_pedido IN (?)
     ORDER BY d.id_detalle`,
    [ids]
  );
}

/**
 * @param {{ idUsuario: number, numeroMesa: number, total: number }} datos
 * @param {Function} queryFn
 */
async function insertar(datos, queryFn) {
  const resultado = await queryFn(
    `INSERT INTO pedidos (id_usuario, numero_mesa, estado, total) VALUES (?, ?, 'pendiente', ?)`,
    [datos.idUsuario, datos.numeroMesa, datos.total]
  );
  return resultado.insertId;
}

/**
 * @param {number} idPedido
 * @param {{ id_producto: number, cantidad: number, precio: number }[]} lineas
 * @param {Function} queryFn
 */
async function insertarDetalles(idPedido, lineas, queryFn) {
  for (const linea of lineas) {
    await queryFn(
      `INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario)
       VALUES (?, ?, ?, ?)`,
      [idPedido, linea.id_producto, linea.cantidad, linea.precio]
    );
  }
}

/**
 * @param {number} id
 * @param {string} estado
 * @param {Function} [queryFn]
 */
async function actualizarEstado(id, estado, queryFn = db.query) {
  const resultado = await queryFn('UPDATE pedidos SET estado = ? WHERE id_pedido = ?', [estado, id]);
  return resultado.affectedRows;
}

/**
 * @param {number} id
 * @param {Function} queryFn
 */
async function eliminarDetalles(id, queryFn) {
  await queryFn('DELETE FROM detalle_pedido WHERE id_pedido = ?', [id]);
}

/**
 * @param {number} id
 * @param {Function} queryFn
 */
async function eliminar(id, queryFn) {
  const resultado = await queryFn('DELETE FROM pedidos WHERE id_pedido = ?', [id]);
  return resultado.affectedRows;
}

/** @param {number} id */
async function contarPagos(id) {
  const filas = await db.query('SELECT COUNT(*) AS total FROM pagos WHERE id_pedido = ?', [id]);
  return Number(filas[0].total);
}

module.exports = {
  listar,
  buscarPorId,
  detallesDe,
  insertar,
  insertarDetalles,
  actualizarEstado,
  eliminarDetalles,
  eliminar,
  contarPagos
};
