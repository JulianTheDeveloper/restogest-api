const db = require('../config/db');

async function listar() {
  return db.query(
    `SELECT i.id_inventario, i.id_producto, i.stock, i.stock_minimo,
            p.nombre, p.imagen, p.precio
     FROM inventario i
     JOIN productos p ON p.id_producto = i.id_producto
     ORDER BY p.nombre`
  );
}

/** @param {number} id */
async function buscarPorId(id) {
  const filas = await db.query(
    `SELECT i.id_inventario, i.id_producto, i.stock, i.stock_minimo,
            p.nombre, p.imagen, p.precio
     FROM inventario i
     JOIN productos p ON p.id_producto = i.id_producto
     WHERE i.id_inventario = ?`,
    [id]
  );
  return filas[0] || null;
}

/**
 * @param {{ idProducto: number, stock: number, stockMinimo: number }} datos
 * @param {Function} [queryFn]
 */
async function insertar(datos, queryFn = db.query) {
  const resultado = await queryFn(
    'INSERT INTO inventario (id_producto, stock, stock_minimo) VALUES (?, ?, ?)',
    [datos.idProducto, datos.stock, datos.stockMinimo]
  );
  return resultado.insertId;
}

/** @param {number} id @param {{ stock: number, stockMinimo: number }} datos */
async function actualizar(id, datos) {
  const resultado = await db.query(
    'UPDATE inventario SET stock = ?, stock_minimo = ? WHERE id_inventario = ?',
    [datos.stock, datos.stockMinimo, id]
  );
  return resultado.affectedRows;
}

/**
 * @param {number} idProducto
 * @param {Function} [queryFn]
 */
async function eliminarPorProducto(idProducto, queryFn = db.query) {
  const resultado = await queryFn('DELETE FROM inventario WHERE id_producto = ?', [idProducto]);
  return resultado.affectedRows;
}

module.exports = { listar, buscarPorId, insertar, actualizar, eliminarPorProducto };
